# 微信小游戏前后端通用开发与自动建表规范 (`API_SPEC.md`)

> **文档用途**：本规范作为项目前后端开发的唯一契约。无论是人工开发还是调用 AI（OhMyGame / Cursor / Copilot）生成代码，均需严格遵守本规范，以确保前期可快速接入【微信云开发】，后期起量时可零摩擦切换至【自建 Java SpringBoot + MySQL 后端】。

---

## 1. 核心架构铁律

1. **单向依赖（前端隔离）**：游戏业务层（UI、关卡逻辑、管理器）**严禁**直接调用 `wx.cloud` 或 `wx.request`，必须统一通过 `NetManager.ins` 调用异步方法。
2. **协议同构**：微信云函数的入参和出参 JSON 结构，必须与未来 Java SpringBoot HTTP 接口的 JSON 结构 **100% 一致**。
3. **存储扁平化**：数据库表/集合设计不依赖文档型数据库特性（如嵌套数组查询），采用“核心索引字段 + `xxxJson` 序列化大字段”结构，确保零成本从云数据库迁移至 MySQL。
4. **身份解耦**：业务层只认全局唯一的 `userId`（String），底层 `wxOpenId` 仅作为登录凭证映射，不暴露给业务逻辑。

---

## 2. 通信协议规范

### 2.1 统一响应格式 (`ApiResponse<T>`)
无论是云函数 `res.result` 还是 Java HTTP Response Body，必须返回以下标准 JSON：

```json
{
  "code": 200,
  "message": "success",
  "data": {}
}
```
* `code` (number): 状态码。`200` = 业务成功；`401` = Token 失效需重新登录；`400` = 参数错误；`409` = 数据版本冲突（乐观锁拦截）；`500` = 服务端异常。
* `message` (string): 提示信息（成功时固定为 `"success"`）。
* `data` (T): 实际业务载荷，失败时为 `null`。

### 2.2 路由映射规则
前后端通过 `action`（云开发）与 `URL Path`（Java HTTP）建立一一映射：

| 业务功能 | 云函数 `action` 标识 | Java HTTP 路由 | 请求方式 | 是否需要鉴权 |
| :--- | :--- | :--- | :--- | :--- |
| **微信静默登录** | `auth.login` | `/api/v1/auth/login` | `POST` | 否 |
| **读取玩家存档** | `archive.load` | `/api/v1/archive/load` | `GET` | 是 |
| **保存玩家存档** | `archive.save` | `/api/v1/archive/save` | `POST` | 是 |

* **云开发请求结构**：统一调用名为 `gameRouter` 的入口云函数，传参 `{ "action": "模块.方法", "token": "xxx", "payload": { ... } }`。
* **Java HTTP 鉴权**：Header 必须携带 `Authorization: Bearer <token>`。

---

## 3. 前端接口适配层代码架构 (Cocos Creator 3.x TypeScript)

前端网络层固定存放于 `assets/scripts/network/` 目录下，由以下 4 个核心文件组成：

### 3.1 `INetworkProvider.ts` (标准契约接口)
```typescript
export interface ApiResponse<T = any> {
    code: number;
    message: string;
    data: T;
}

export interface LoginResult {
    userId: string;
    token: string;
    isNewUser: boolean;
    serverTime: number;
}

export interface PlayerArchive {
    userId: string;
    gold: number;
    level: number;
    version: number;       // 乐观锁版本号，每次保存自增1
    archiveJson: string;   // 复杂业务数据（背包、关卡等）序列化为 JSON 字符串
    updateTime: number;
}

export interface INetworkProvider {
    init(): void;
    login(): Promise<ApiResponse<LoginResult>>;
    loadArchive(): Promise<ApiResponse<PlayerArchive>>;
    saveArchive(archive: Partial<PlayerArchive>): Promise<ApiResponse<{ saved: boolean; version: number; updateTime: number }>>;
}
```

### 3.2 `WxCloudProvider.ts` (阶段一：微信云开发适配器)
```typescript
import { INetworkProvider, ApiResponse, LoginResult, PlayerArchive } from './INetworkProvider';

declare const wx: any;

export class WxCloudProvider implements INetworkProvider {
    private token: string = '';

    public init(): void {
        if (typeof wx !== 'undefined' && wx.cloud) {
            wx.cloud.init({
                env: 'YOUR_ENV_ID', // 替换为实际云开发环境ID
                traceUser: true,
            });
            this.token = wx.getStorageSync('auth_token') || '';
        }
    }

    public async login(): Promise<ApiResponse<LoginResult>> {
        const res = await this.callCloud<LoginResult>('auth.login', { code: '' });
        if (res.code === 200 && res.data?.token) {
            this.token = res.data.token;
            if (typeof wx !== 'undefined') wx.setStorageSync('auth_token', this.token);
        }
        return res;
    }

    public async loadArchive(): Promise<ApiResponse<PlayerArchive>> {
        return await this.callCloud<PlayerArchive>('archive.load', {});
    }

    public async saveArchive(archive: Partial<PlayerArchive>): Promise<ApiResponse<{ saved: boolean; version: number; updateTime: number }>> {
        return await this.callCloud('archive.save', archive);
    }

    private callCloud<T>(action: string, payload: any): Promise<ApiResponse<T>> {
        return new Promise((resolve) => {
            if (typeof wx === 'undefined' || !wx.cloud) {
                resolve({ code: -1, message: '非微信环境', data: null as any });
                return;
            }
            wx.cloud.callFunction({
                name: 'gameRouter',
                data: { action, token: this.token, payload },
                success: (res: any) => resolve(res.result as ApiResponse<T>),
                fail: (err: any) => resolve({ code: 500, message: err.errMsg || '云函数调用异常', data: null as any })
            });
        });
    }
}
```

### 3.3 `JavaHttpProvider.ts` (阶段二：Java HTTP 后端适配器)
```typescript
import { INetworkProvider, ApiResponse, LoginResult, PlayerArchive } from './INetworkProvider';

declare const wx: any;

export class JavaHttpProvider implements INetworkProvider {
    private baseUrl: string = 'https://yourdomain.com'; // 替换为实际Java后端域名
    private token: string = '';

    public init(): void {
        if (typeof wx !== 'undefined') {
            this.token = wx.getStorageSync('auth_token') || '';
        }
    }

    public async login(): Promise<ApiResponse<LoginResult>> {
        const code = await this.getWxLoginCode();
        if (!code) return { code: -1, message: '获取微信 code 失败', data: null as any };

        const res = await this.request<LoginResult>('/api/v1/auth/login', 'POST', { code });
        if (res.code === 200 && res.data?.token) {
            this.token = res.data.token;
            if (typeof wx !== 'undefined') wx.setStorageSync('auth_token', this.token);
        }
        return res;
    }

    public async loadArchive(): Promise<ApiResponse<PlayerArchive>> {
        return await this.request<PlayerArchive>('/api/v1/archive/load', 'GET');
    }

    public async saveArchive(archive: Partial<PlayerArchive>): Promise<ApiResponse<{ saved: boolean; version: number; updateTime: number }>> {
        return await this.request('/api/v1/archive/save', 'POST', archive);
    }

    private getWxLoginCode(): Promise<string> {
        return new Promise((resolve) => {
            if (typeof wx === 'undefined') return resolve('mock_dev_code');
            wx.login({
                success: (res: any) => resolve(res.code),
                fail: () => resolve('')
            });
        });
    }

    private request<T>(path: string, method: 'GET' | 'POST', data?: any): Promise<ApiResponse<T>> {
        return new Promise((resolve) => {
            if (typeof wx === 'undefined') {
                resolve({ code: -1, message: '请在微信环境测试', data: null as any });
                return;
            }
            wx.request({
                url: `${this.baseUrl}${path}`,
                method,
                data,
                header: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${this.token}`
                },
                success: (res: any) => {
                    if (res.statusCode === 200) {
                        resolve(res.data as ApiResponse<T>);
                    } else {
                        resolve({ code: res.statusCode, message: 'HTTP 请求错误', data: null as any });
                    }
                },
                fail: (err: any) => resolve({ code: 500, message: err.errMsg || '网络连接失败', data: null as any })
            });
        });
    }
}
```

### 3.4 `NetManager.ts` (业务层唯一调用入口)
```typescript
import { INetworkProvider, LoginResult, PlayerArchive } from './INetworkProvider';
import { WxCloudProvider } from './WxCloudProvider';
import { JavaHttpProvider } from './JavaHttpProvider';

export class NetManager {
    private static _instance: NetManager;
    private provider: INetworkProvider;

    // 【全局后端切换开关】true = 微信云开发；false = 自建 Java 后端
    private static readonly USE_WX_CLOUD: boolean = true;

    private constructor() {
        this.provider = NetManager.USE_WX_CLOUD ? new WxCloudProvider() : new JavaHttpProvider();
        this.provider.init();
    }

    public static get ins(): NetManager {
        if (!this._instance) this._instance = new NetManager();
        return this._instance;
    }

    public async doLogin(): Promise<LoginResult | null> {
        const res = await this.provider.login();
        return res.code === 200 ? res.data : null;
    }

    public async getPlayerArchive(): Promise<PlayerArchive | null> {
        const res = await this.provider.loadArchive();
        return res.code === 200 ? res.data : null;
    }

    public async savePlayerArchive(gold: number, level: number, version: number, detailObj: any): Promise<boolean> {
        const res = await this.provider.saveArchive({
            gold,
            level,
            version,
            archiveJson: JSON.stringify(detailObj)
        });
        return res.code === 200 && res.data?.saved === true;
    }
}
```

---

## 4. 数据库表设计规范（AI 自动建表必须遵守的铁律）

当新增游戏功能并由 AI 自动设计数据表时，AI **必须**严格遵守以下规则，以确保微信云数据库（NoSQL）与未来 MySQL 100% 兼容：

### 4.1 跨库兼容硬性约束
1. **禁止使用云开发特有字段类型**：严禁使用 `db.Geo`、`db.ServerDate()`、`FileID` 等云开发专属类型。所有时间统一存为 **13 位毫秒级时间戳 (`Number` / `BIGINT`)**；所有 ID 统一存为 **字符串 (`String` / `VARCHAR(64)`)**。
2. **禁止深层嵌套对象与数组**：表字段必须保持**单层扁平化**（与 MySQL 二维表一致）。复杂列表（如背包物品、关卡进度）**禁止**存为 JSON Array，必须序列化为 **JSON 字符串 (`String` / `TEXT`)** 存入单个字段（命名以 `Json` 结尾，如 `archiveJson`）。
3. **命名统一规范**：所有集合/表名统一以 `t_` 开头（如 `t_user`、`t_player_archive`）；所有字段名统一使用**小驼峰 (`camelCase`)**。
4. **显式主键与逻辑外键**：不使用云数据库默认的 `_id` 作为业务主键。每张表必须显式定义业务主键（如 `userId`），关联表通过 `userId` 逻辑关联，**不建数据库物理外键**。
5. **必须包含审计字段**：每张业务表默认必须包含 `createTime` 和 `updateTime`。

### 4.2 AI 输出表设计的标准交付物
每当要求 AI 设计新表时，AI 必须一次性输出以下三样东西：
1. **Markdown 表结构字典**（字段名、JS类型、MySQL类型、是否索引、说明）。
2. **微信云开发初始化 JSON / 脚本**（可直接用于微信云控制台建集合及索引）。
3. **标准 MySQL `CREATE TABLE` DDL 语句**（作为未来迁移的基准契约）。

### 4.3 基础核心表结构（基准示例）

#### 表 1：`t_user` (用户账号表)
* **主键**：`userId` (String / VARCHAR(64))
* **唯一索引**：`wxOpenId` (String / VARCHAR(64))
* **普通字段**：`createTime` (Number / BIGINT)、`lastLoginTime` (Number / BIGINT)

#### 表 2：`t_player_archive` (玩家存档表)
* **主键**：`userId` (String / VARCHAR(64))
* **普通字段**：`gold` (Number / INT)、`level` (Number / INT)、`version` (Number / INT)、`archiveJson` (String / TEXT)、`createTime` (Number / BIGINT)、`updateTime` (Number / BIGINT)

---


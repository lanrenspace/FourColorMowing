# 云数据库表结构（阶段一：微信云开发）

环境：`cloud1-d4gm9rbqo16502fa0`。集合由云函数 `gameRouter` 首次调用时自动创建，索引需在云开发控制台手动添加（见各表“索引”）。

## t_user（用户账号表）

| 字段 | JS 类型 | MySQL 类型 | 索引 | 说明 |
| :--- | :--- | :--- | :--- | :--- |
| userId | String | VARCHAR(64) | 主键 / 唯一 | 业务用户 ID，`u_` + 24 位 hex |
| wxOpenId | String | VARCHAR(64) | 唯一 | 微信 openid，仅服务端使用，不下发前端 |
| createTime | Number | BIGINT | - | 13 位毫秒时间戳 |
| lastLoginTime | Number | BIGINT | - | 最近登录时间 |
| updateTime | Number | BIGINT | - | 更新时间 |

## t_player_archive（玩家存档表）

| 字段 | JS 类型 | MySQL 类型 | 索引 | 说明 |
| :--- | :--- | :--- | :--- | :--- |
| userId | String | VARCHAR(64) | 主键 / 唯一 | 逻辑关联 t_user.userId；云库中同时作为 `_id` |
| gold | Number | INT | - | 金币 |
| level | Number | INT | - | 等级 |
| version | Number | INT | - | 乐观锁版本号，每次保存 +1 |
| archiveJson | String | TEXT | - | 业务数据 JSON 字符串，上限 512KB |
| createTime | Number | BIGINT | - | 创建时间 |
| updateTime | Number | BIGINT | - | 更新时间 |

## 云开发索引配置（控制台 → 数据库 → 集合 → 索引管理）

```json
[
  { "collection": "t_user", "name": "uniq_userId", "unique": true, "keys": [{ "name": "userId", "direction": "1" }] },
  { "collection": "t_user", "name": "uniq_wxOpenId", "unique": true, "keys": [{ "name": "wxOpenId", "direction": "1" }] },
  { "collection": "t_player_archive", "name": "uniq_userId", "unique": true, "keys": [{ "name": "userId", "direction": "1" }] }
]
```

集合权限建议设为“所有用户不可读写”（仅云函数访问）。

## MySQL DDL（阶段二迁移基准）

```sql
CREATE TABLE t_user (
  user_id         VARCHAR(64) NOT NULL COMMENT 'userId',
  wx_open_id      VARCHAR(64) NOT NULL COMMENT 'wxOpenId',
  create_time     BIGINT      NOT NULL,
  last_login_time BIGINT      NOT NULL,
  update_time     BIGINT      NOT NULL,
  PRIMARY KEY (user_id),
  UNIQUE KEY uk_wx_open_id (wx_open_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE t_player_archive (
  user_id      VARCHAR(64) NOT NULL COMMENT 'userId',
  gold         INT         NOT NULL DEFAULT 0,
  level        INT         NOT NULL DEFAULT 1,
  version      INT         NOT NULL DEFAULT 0,
  archive_json MEDIUMTEXT  NOT NULL COMMENT 'archiveJson',
  create_time  BIGINT      NOT NULL,
  update_time  BIGINT      NOT NULL,
  PRIMARY KEY (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
```

> 如 Java 端采用 MyBatis 驼峰映射，列名 snake_case 与 JSON 字段 camelCase 自动对应；若希望列名与 JSON 完全一致，可直接改用 camelCase 列名。

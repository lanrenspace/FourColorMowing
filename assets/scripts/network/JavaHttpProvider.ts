import { INetworkProvider, ApiResponse, LoginResult, PlayerArchive, SaveArchiveResult } from './INetworkProvider';

declare const wx: any;
const TOKEN_KEY = 'auth_token';

/** 阶段二：自建 Java 后端适配器（暂未启用） */
export class JavaHttpProvider implements INetworkProvider {
    private baseUrl = 'https://yourdomain.com'; // TODO: 替换为实际 Java 后端域名
    private token = '';

    public init(): void {
        if (typeof wx === 'undefined') return;
        try { this.token = wx.getStorageSync(TOKEN_KEY) || ''; } catch { this.token = ''; }
    }

    public async login(): Promise<ApiResponse<LoginResult>> {
        const code = await this.getWxLoginCode();
        if (!code) return { code: -1, message: '获取微信 code 失败', data: null as any };
        const res = await this.request<LoginResult>('/api/v1/auth/login', 'POST', { code });
        if (res.code === 200 && res.data?.token) {
            this.token = res.data.token;
            try { wx.setStorageSync(TOKEN_KEY, this.token); } catch { /* 忽略 */ }
        }
        return res;
    }

    public loadArchive(): Promise<ApiResponse<PlayerArchive>> {
        return this.request<PlayerArchive>('/api/v1/archive/load', 'GET');
    }

    public saveArchive(archive: Partial<PlayerArchive>): Promise<ApiResponse<SaveArchiveResult>> {
        return this.request<SaveArchiveResult>('/api/v1/archive/save', 'POST', archive);
    }

    private getWxLoginCode(): Promise<string> {
        return new Promise(resolve => {
            if (typeof wx === 'undefined') return resolve('mock_dev_code');
            wx.login({ success: (res: any) => resolve(res.code), fail: () => resolve('') });
        });
    }

    private request<T>(path: string, method: 'GET' | 'POST', data?: unknown): Promise<ApiResponse<T>> {
        return new Promise(resolve => {
            if (typeof wx === 'undefined') {
                resolve({ code: -1, message: '请在微信环境测试', data: null as any });
                return;
            }
            wx.request({
                url: `${this.baseUrl}${path}`,
                method,
                data,
                header: { 'Content-Type': 'application/json', Authorization: `Bearer ${this.token}` },
                success: (res: any) => resolve(res.statusCode === 200
                    ? res.data as ApiResponse<T>
                    : { code: res.statusCode, message: 'HTTP 请求错误', data: null as any }),
                fail: (err: any) => resolve({ code: 500, message: err?.errMsg || '网络连接失败', data: null as any }),
            });
        });
    }
}

import { INetworkProvider, ApiResponse, LoginResult, PlayerArchive, SaveArchiveResult } from './INetworkProvider';

declare const wx: any;

/** 微信云开发环境 ID */
export const WX_CLOUD_ENV_ID = 'cloud1-d4gm9rbqo16502fa0';
const TOKEN_KEY = 'auth_token';

export class WxCloudProvider implements INetworkProvider {
    private token = '';
    private ready = false;

    public init(): void {
        if (typeof wx === 'undefined' || !wx.cloud) return;
        wx.cloud.init({ env: WX_CLOUD_ENV_ID, traceUser: true });
        this.ready = true;
        try { this.token = wx.getStorageSync(TOKEN_KEY) || ''; } catch { this.token = ''; }
    }

    public async login(): Promise<ApiResponse<LoginResult>> {
        // 云函数通过 cloud.getWXContext() 获取 openid，无需传 code
        const res = await this.callCloud<LoginResult>('auth.login', {});
        if (res.code === 200 && res.data?.token) {
            this.token = res.data.token;
            try { wx.setStorageSync(TOKEN_KEY, this.token); } catch { /* 忽略存储失败 */ }
        }
        return res;
    }

    public loadArchive(): Promise<ApiResponse<PlayerArchive>> {
        return this.callCloud<PlayerArchive>('archive.load', {});
    }

    public saveArchive(archive: Partial<PlayerArchive>): Promise<ApiResponse<SaveArchiveResult>> {
        return this.callCloud<SaveArchiveResult>('archive.save', archive);
    }

    private callCloud<T>(action: string, payload: unknown): Promise<ApiResponse<T>> {
        return new Promise(resolve => {
            if (!this.ready) {
                resolve({ code: -1, message: '非微信环境或云开发未初始化', data: null as any });
                return;
            }
            wx.cloud.callFunction({
                name: 'gameRouter',
                data: { action, token: this.token, payload },
                success: (res: any) => {
                    const result = res?.result;
                    if (result && typeof result.code === 'number') resolve(result as ApiResponse<T>);
                    else resolve({ code: 500, message: '云函数返回格式异常', data: null as any });
                },
                fail: (err: any) => resolve({ code: 500, message: err?.errMsg || '云函数调用异常', data: null as any }),
            });
        });
    }
}

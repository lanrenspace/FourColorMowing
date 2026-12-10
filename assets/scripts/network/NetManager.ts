import { INetworkProvider, LoginResult, PlayerArchive, SaveArchiveResult, ApiResponse } from './INetworkProvider';
import { WxCloudProvider } from './WxCloudProvider';
import { JavaHttpProvider } from './JavaHttpProvider';

/** 业务层唯一网络入口，禁止业务代码直接调用 wx.cloud / wx.request */
export class NetManager {
    private static _instance: NetManager | null = null;
    /** 全局后端切换开关：true = 微信云开发；false = 自建 Java 后端 */
    private static readonly USE_WX_CLOUD = true;
    private readonly provider: INetworkProvider;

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
        if (res.code !== 200) console.warn('[CloudSave] login失败', res.code, res.message);
        return res.code === 200 ? res.data : null;
    }

    public async getPlayerArchive(): Promise<PlayerArchive | null> {
        let res = await this.provider.loadArchive();
        if (res.code === 401 && await this.doLogin()) res = await this.provider.loadArchive();
        return res.code === 200 ? res.data : null;
    }

    /** 返回完整响应，调用方可据 code=409 处理版本冲突 */
    public async savePlayerArchive(gold: number, level: number, version: number, detailObj: unknown): Promise<ApiResponse<SaveArchiveResult>> {
        const body = { gold, level, version, archiveJson: JSON.stringify(detailObj ?? {}) };
        let res = await this.provider.saveArchive(body);
        if (res.code === 401 && await this.doLogin()) res = await this.provider.saveArchive(body);
        return res;
    }
}

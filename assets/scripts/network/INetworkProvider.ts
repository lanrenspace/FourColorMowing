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
    /** 乐观锁版本号，每次保存自增1 */
    version: number;
    /** 复杂业务数据序列化后的 JSON 字符串 */
    archiveJson: string;
    updateTime: number;
}

export interface SaveArchiveResult {
    saved: boolean;
    version: number;
    updateTime: number;
}

export interface INetworkProvider {
    init(): void;
    login(): Promise<ApiResponse<LoginResult>>;
    loadArchive(): Promise<ApiResponse<PlayerArchive>>;
    saveArchive(archive: Partial<PlayerArchive>): Promise<ApiResponse<SaveArchiveResult>>;
}

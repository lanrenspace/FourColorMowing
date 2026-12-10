import { SaveData, migrateSave, validateSave, clone } from '../core/progression';
import { StoragePort } from '../core/save';
import { ApiResponse, PlayerArchive, SaveArchiveResult } from './INetworkProvider';

export const CLOUD_META_KEY = 'four-color-mowing.cloudMeta.v1';
export interface CloudMeta { userId: string; version: number; syncedHash: string }
export type MergeDecision = 'none' | 'upload' | 'useCloud' | 'accountMismatch';

/** 同步所需的最小网络能力，便于测试时注入假实现 */
export interface CloudArchivePort {
  doLogin(): Promise<{ userId: string } | null>;
  getPlayerArchive(): Promise<PlayerArchive | null>;
  savePlayerArchive(gold: number, level: number, version: number, detail: unknown): Promise<ApiResponse<SaveArchiveResult>>;
}
export interface SyncHost {
  getSave(): SaveData;
  /** 返回 false 表示当前不能替换存档（只读/预览等） */
  applyCloudSave(data: SaveData): boolean;
  canSync(): boolean;
}

export function hashSave(data: SaveData): string {
  const s = JSON.stringify(data);
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h >>> 0).toString(16) + ':' + s.length;
}

/** 进度比较：>0 表示 a 进度更多。依次比较通关、最高波次、各章节、转生、点数 */
export function compareProgress(a: SaveData, b: SaveData): number {
  const pa = a.profile, pb = b.profile;
  const chapterSum = (d: SaveData) => Object.values(d.profile.chapters)
    .reduce((n, c) => n + c.clears * 1000 + c.trialClears * 100 + c.highestWave, 0);
  const order: Array<[number, number]> = [
    [pa.clears, pb.clears],
    [pa.highestWave, pb.highestWave],
    [chapterSum(a), chapterSum(b)],
    [pa.rebirths, pb.rebirths],
    [pa.points, pb.points],
  ];
  for (const [x, y] of order) if (x !== y) return x - y;
  return 0;
}

export function parseCloudSave(archive: PlayerArchive): SaveData | null {
  if (!archive || archive.version === 0) return null;
  try { return migrateSave(JSON.parse(archive.archiveJson)); } catch { return null; }
}

export function decideMerge(local: SaveData, archive: PlayerArchive, meta: CloudMeta | null): MergeDecision {
  if (meta && meta.userId && meta.userId !== archive.userId) return 'accountMismatch';
  if (archive.version === 0) return 'upload';
  const cloud = parseCloudSave(archive);
  if (!cloud) return 'none'; // 云端数据无法解析：两边都不覆盖
  const localChanged = !meta || hashSave(local) !== meta.syncedHash;
  const cloudChanged = !meta || archive.version !== meta.version;
  if (!cloudChanged) return localChanged ? 'upload' : 'none';
  if (!localChanged) return 'useCloud';
  return compareProgress(cloud, local) > 0 ? 'useCloud' : 'upload';
}

export class CloudSaveSync {
  static readonly DEBOUNCE_MS = 30_000;
  private meta: CloudMeta | null;
  private cloudVersion = 0;
  private ready = false;
  private busy = false;
  private pending = false;
  private timer: ReturnType<typeof setTimeout> | null = null;
  private blocked = false;

  constructor(private readonly storage: StoragePort, private readonly net: CloudArchivePort, private readonly host: SyncHost) {
    this.meta = CloudSaveSync.readMeta(storage);
  }

  static readMeta(storage: StoragePort): CloudMeta | null {
    try {
      const m = JSON.parse(storage.get(CLOUD_META_KEY) || 'null');
      return m && typeof m.userId === 'string' && Number.isInteger(m.version) && typeof m.syncedHash === 'string' ? m : null;
    } catch { return null; }
  }

  /** 启动时调用：登录、拉取、合并 */
  async start(): Promise<MergeDecision | 'offline'> {
    if (!this.host.canSync()) return 'none';
    const user = await this.net.doLogin();
    if (!user) return 'offline';
    return this.pullAndMerge();
  }

  /** 本地保存成功后调用，防抖上传 */
  schedule(): void {
    if (!this.ready || this.blocked) return;
    if (this.timer) return;
    this.timer = setTimeout(() => { this.timer = null; void this.upload(); }, CloudSaveSync.DEBOUNCE_MS);
  }

  /** 切后台时立即上传 */
  flush(): void {
    if (this.timer) { clearTimeout(this.timer); this.timer = null; }
    if (this.ready && !this.blocked) void this.upload();
  }

  dispose(): void { if (this.timer) clearTimeout(this.timer); this.timer = null; }

  private async pullAndMerge(): Promise<MergeDecision | 'offline'> {
    const archive = await this.net.getPlayerArchive();
    if (!archive) return 'offline';
    const decision = decideMerge(this.host.getSave(), archive, this.meta);
    this.cloudVersion = archive.version;
    if (decision === 'accountMismatch') { this.blocked = true; console.warn('[CloudSave] 账号已切换，暂停云同步以免覆盖'); return decision; }
    this.ready = true;
    if (decision === 'useCloud') {
      const cloud = parseCloudSave(archive)!;
      if (this.host.applyCloudSave(clone(cloud))) this.writeMeta(archive.userId, archive.version, hashSave(cloud));
      else { this.blocked = true; this.ready = false; console.warn('[CloudSave] 当前无法替换存档（非大厅或只读），本次暂停同步，下次启动重新合并'); }
    } else if (decision === 'upload') {
      if (!this.meta) this.meta = { userId: archive.userId, version: archive.version, syncedHash: '' };
      await this.upload();
    } else if (!this.meta) {
      const cloud = parseCloudSave(archive);
      if (cloud) this.writeMeta(archive.userId, archive.version, hashSave(cloud));
    }
    return decision;
  }

  private async upload(retried = false): Promise<void> {
    if (this.busy) { this.pending = true; return; }
    if (!this.host.canSync() || !this.meta) return;
    const data = this.host.getSave();
    if (!validateSave(data)) return;
    const hash = hashSave(data);
    if (hash === this.meta.syncedHash && this.cloudVersion === this.meta.version) return;
    this.busy = true;
    try {
      const res = await this.net.savePlayerArchive(data.profile.points, data.profile.highestWave, this.cloudVersion, data);
      if (res.code === 200 && res.data?.saved) {
        this.cloudVersion = res.data.version;
        this.writeMeta(this.meta.userId, res.data.version, hash);
      } else if (res.code === 409 && !retried) {
        this.busy = false;
        await this.pullAndMerge();
        return;
      } else console.warn('[CloudSave] 上传失败', res.code, res.message);
    } catch (e) { console.warn('[CloudSave] 上传异常', e); }
    finally { this.busy = false; }
    if (this.pending) { this.pending = false; this.schedule(); }
  }

  private writeMeta(userId: string, version: number, syncedHash: string): void {
    this.meta = { userId, version, syncedHash };
    try { this.storage.set(CLOUD_META_KEY, JSON.stringify(this.meta)); } catch { /* 元数据写失败只影响下次合并判断 */ }
  }
}

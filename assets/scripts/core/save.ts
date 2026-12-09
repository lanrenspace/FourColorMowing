import { SAVE_VERSION, SaveData, clone, freshSave, migrateSave, validateSave } from './progression';

export interface StoragePort { get(key: string): string | null; set(key: string, value: string): void }
export const SAVE_KEY = 'four-color-mowing.save.v1';
export const BACKUP_KEY = `${SAVE_KEY}.backup`;
export interface LoadResult { data: SaveData; writable: boolean; message: string; backupAvailable: boolean }

/** Unknown/corrupt data must never be silently replaced by a new game. */
export class SaveRepository {
  writable = false;
  private lastValid: string | null = null;
  private backup: SaveData | null = null;
  constructor(private readonly storage: StoragePort) {}
  load(): LoadResult {
    this.writable = false; this.lastValid = null; this.backup = null;
    try {
      const raw = this.storage.get(SAVE_KEY);
      if (raw === null || raw === '') {
        this.writable = true;
        return { data: freshSave(), writable: true, message: '', backupAvailable: false };
      }
      const data = this.parse(raw);
      if (data) {
        const migrated = JSON.stringify(data);
        const legacy = (JSON.parse(raw) as { version: number }).version !== SAVE_VERSION;
        if (legacy) {
          try {
            // Backup must succeed before replacing the old primary, even on first launch.
            this.storage.set(BACKUP_KEY, raw);
            this.storage.set(SAVE_KEY, migrated);
          } catch {
            return { data: clone(data), writable: false, backupAvailable: false,
              message: '旧档迁移写入失败，原进度保留；当前只读。请释放空间后重启重试。' };
          }
        }
        this.lastValid = legacy ? migrated : raw;
        this.writable = true;
        return { data: clone(data), writable: true, message: legacy ? '旧存档已升级：原试炼、永久成长和检查点已保留。' : '', backupAvailable: false };
      }
      this.backup = this.parse(this.storage.get(BACKUP_KEY));
      const parsedVersion = (() => { try { return (JSON.parse(raw) as { version?: unknown }).version; } catch { return null; } })();
      return {
        data: clone(this.backup ?? freshSave()), writable: false, backupAvailable: this.backup !== null,
        message: parsedVersion !== null && parsedVersion !== 1 && parsedVersion !== 2 && parsedVersion !== 3 && parsedVersion !== SAVE_VERSION ? '存档版本不兼容，原数据未覆盖。请使用对应版本。' : '存档损坏，原数据未覆盖。可恢复有效备份或只读试玩。',
      };
    } catch {
      return { data: freshSave(), writable: false, message: '无法读取本地存储，当前为只读试玩；进度不会保存。', backupAvailable: false };
    }
  }
  save(data: SaveData): void {
    if (!this.writable) throw new Error('当前存档只读，未覆盖原数据');
    if (!validateSave(data)) throw new Error('拒绝写入无效存档');
    const next = JSON.stringify(data);
    if (next === this.lastValid) return;
    if (this.lastValid !== null) this.storage.set(BACKUP_KEY, this.lastValid);
    this.storage.set(SAVE_KEY, next);
    this.lastValid = next;
  }
  recoverBackup(): SaveData {
    if (!this.backup) throw new Error('没有有效备份');
    const raw = JSON.stringify(this.backup);
    this.storage.set(SAVE_KEY, raw);
    this.lastValid = raw;
    this.writable = true;
    return clone(this.backup);
  }
  private parse(raw: string | null): SaveData | null {
    if (!raw) return null;
    try { const data: unknown = JSON.parse(raw); return migrateSave(data); } catch { return null; }
  }
}

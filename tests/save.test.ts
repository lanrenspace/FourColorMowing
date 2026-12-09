import test from 'node:test';
import assert from 'node:assert/strict';
import { BACKUP_KEY, SAVE_KEY, SaveRepository, StoragePort } from '../assets/scripts/core/save';
import { freshSave } from '../assets/scripts/core/progression';

class MemoryStorage implements StoragePort {
  values = new Map<string, string>(); writes = 0; fail = false;
  get(key: string): string | null { return this.values.get(key) ?? null; }
  set(key: string, value: string): void { if (this.fail) throw new Error('storage full'); this.values.set(key, value); this.writes++; }
}
test('新存档可写，已存在存档读写保留进度', () => {
  const storage = new MemoryStorage(), repo = new SaveRepository(storage); const loaded = repo.load();
  assert.equal(loaded.writable, true); loaded.data.profile.points = 12; repo.save(loaded.data);
  assert.equal(new SaveRepository(storage).load().data.profile.points, 12);
});
test('每次更新备份上一个有效状态，相同内容不重复写入', () => {
  const storage = new MemoryStorage(), repo = new SaveRepository(storage); const data = repo.load().data;
  data.profile.points = 5; repo.save(data); data.profile.points = 10; repo.save(data);
  assert.equal(JSON.parse(storage.values.get(BACKUP_KEY)!).profile.points, 5);
  const writes = storage.writes; repo.save(data); assert.equal(storage.writes, writes);
});
test('损坏和未知版本不能静默覆盖，支持显式备份恢复', () => {
  const storage = new MemoryStorage(); storage.values.set(SAVE_KEY, '{broken');
  const backup = freshSave(); backup.profile.points = 9; storage.values.set(BACKUP_KEY, JSON.stringify(backup));
  const repo = new SaveRepository(storage), loaded = repo.load();
  assert.equal(loaded.writable, false); assert.equal(loaded.backupAvailable, true); assert.equal(loaded.data.profile.points, 9);
  assert.throws(() => repo.save(freshSave())); assert.equal(storage.values.get(SAVE_KEY), '{broken');
  repo.recoverBackup(); assert.equal(repo.writable, true); assert.equal(new SaveRepository(storage).load().data.profile.points, 9);
  storage.values.set(SAVE_KEY, '{"version":5}'); const future = new SaveRepository(storage); assert.equal(future.load().writable, false);
  assert.throws(() => future.save(freshSave())); assert.equal(storage.values.get(SAVE_KEY), '{"version":5}');
});
test('写入失败保留原有效存档，失败可重试', () => {
  const storage = new MemoryStorage(), repo = new SaveRepository(storage), data = repo.load().data;
  data.profile.points = 5; repo.save(data); storage.fail = true; data.profile.points = 10;
  assert.throws(() => repo.save(data)); assert.equal(JSON.parse(storage.values.get(SAVE_KEY)!).profile.points, 5);
  storage.fail = false; repo.save(data); assert.equal(JSON.parse(storage.values.get(SAVE_KEY)!).profile.points, 10);
});

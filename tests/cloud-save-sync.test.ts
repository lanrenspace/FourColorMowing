import { test } from 'node:test';
import assert from 'node:assert/strict';
import { freshSave, SaveData } from '../assets/scripts/core/progression';
import { decideMerge, hashSave, compareProgress, CloudMeta } from '../assets/scripts/network/CloudSaveSync';
import { PlayerArchive } from '../assets/scripts/network/INetworkProvider';

const withWave = (w: number): SaveData => { const s = freshSave(); s.profile.highestWave = w; s.profile.chapters.corridor.highestWave = w; return s; };
const archive = (data: SaveData | null, version: number, userId = 'u_1'): PlayerArchive => ({
  userId, gold: 0, level: 0, version, archiveJson: data ? JSON.stringify(data) : '{}', updateTime: 0,
});
const meta = (data: SaveData, version: number, userId = 'u_1'): CloudMeta => ({ userId, version, syncedHash: hashSave(data) });

test('新玩家云端为空时上传', () => {
  assert.equal(decideMerge(withWave(3), archive(null, 0), null), 'upload');
});
test('两边都没变化时不操作', () => {
  const s = withWave(5);
  assert.equal(decideMerge(s, archive(s, 2), meta(s, 2)), 'none');
});
test('只有本地变化时上传', () => {
  const old = withWave(5);
  assert.equal(decideMerge(withWave(6), archive(old, 2), meta(old, 2)), 'upload');
});
test('只有云端变化时采用云端', () => {
  const old = withWave(5);
  assert.equal(decideMerge(old, archive(withWave(9), 3), meta(old, 2)), 'useCloud');
});
test('两边都变化时保留进度更多的一方', () => {
  const old = withWave(5);
  assert.equal(decideMerge(withWave(7), archive(withWave(9), 3), meta(old, 2)), 'useCloud');
  assert.equal(decideMerge(withWave(12), archive(withWave(9), 3), meta(old, 2)), 'upload');
});
test('账号切换时不覆盖任何一方', () => {
  const s = withWave(5);
  assert.equal(decideMerge(s, archive(withWave(9), 3, 'u_2'), meta(s, 2, 'u_1')), 'accountMismatch');
});
test('云端存档损坏时不覆盖', () => {
  const s = withWave(5);
  const bad: PlayerArchive = { ...archive(null, 4), archiveJson: '{"broken":true}' };
  assert.equal(decideMerge(s, bad, meta(s, 2)), 'none');
});
test('通关次数优先于波次', () => {
  const a = withWave(3); a.profile.clears = 1;
  assert.ok(compareProgress(a, withWave(60)) > 0);
});

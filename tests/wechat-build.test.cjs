const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { resolveWeChat, persistWeChat } = require('../tools/wechat-local.cjs');
function fixture(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'four-color-config-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const put = (file, data) => { const p = path.join(root, file); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, JSON.stringify(data)); };
  return { root, put };
}
const A = 'wx0123456789abcdef', B = 'wxfedcba9876543210';
test('imports a real exported AppID and keeps it after output removal', t => {
  const { root, put } = fixture(t);
  put('build/wechatgame/project.config.json', { appid: A });
  const value = resolveWeChat(root, { COCOS_CREATOR_PATH: 'creator.exe' });
  persistWeChat(value);
  fs.rmSync(path.join(root, 'build'), { recursive: true });
  assert.equal(resolveWeChat(root, {}).appid, A);
  assert.equal(resolveWeChat(root, {}).engine, 'creator.exe');
});
test('preview never replaces a saved real AppID with touristappid', t => {
  const { root, put } = fixture(t);
  put('config/wechat.local.json', { appid: A });
  assert.equal(resolveWeChat(root, {}, true).appid, A);
});
test('environment override is explicit and preserves unrelated local settings', t => {
  const { root, put } = fixture(t);
  put('config/wechat.local.json', { appid: A, creatorPath: 'old.exe', note: 'keep' });
  persistWeChat(resolveWeChat(root, { WECHAT_APPID: B }));
  const local = JSON.parse(fs.readFileSync(path.join(root, 'config/wechat.local.json')));
  assert.equal(local.appid, B); assert.equal(local.note, 'keep'); assert.equal(local.creatorPath, 'old.exe');
});
test('tourist fallback requires preview and is never persisted', t => {
  const { root, put } = fixture(t);
  put('build/wechatgame/project.config.json', { appid: 'touristappid' });
  assert.throws(() => resolveWeChat(root, {}));
  const value = resolveWeChat(root, {}, true);
  assert.equal(value.appid, 'touristappid'); persistWeChat(value);
  assert.equal(fs.existsSync(value.localPath), false);
});
test('explicit save imports an AppID changed in WeChat tools without changing normal precedence', t => {
  const { root, put } = fixture(t);
  put('config/wechat.local.json', { appid: A, creatorPath: 'creator.exe' });
  put('build/wechatgame/project.config.json', { appid: B });
  assert.equal(resolveWeChat(root, {}).appid, A);
  persistWeChat(resolveWeChat(root, {}, false, true));
  assert.equal(resolveWeChat(root, {}).appid, B);
});
test('invalid environment or corrupt local config stops rather than silently overwriting', t => {
  const { root, put } = fixture(t);
  put('config/wechat.local.json', { appid: A });
  assert.throws(() => resolveWeChat(root, { WECHAT_APPID: 'invalid' }, true));
  fs.writeFileSync(path.join(root, 'config/wechat.local.json'), '{');
  assert.throws(() => resolveWeChat(root, {}, true));
});

const fs = require('node:fs');
const path = require('node:path');

const isAppId = value => typeof value === 'string' && /^wx[a-zA-Z0-9]{16}$/.test(value);
function readJson(file) {
  if (!fs.existsSync(file)) return {};
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); }
  catch { throw new Error(`无法读取JSON配置：${file}。请修复后再打包，避免覆盖已有AppID。`); }
}
function resolveWeChat(root, env = process.env, preview = false, importExport = false) {
  const localPath = path.join(root, 'config/wechat.local.json');
  const local = readJson(localPath);
  let appid, source;
  if (env.WECHAT_APPID !== undefined) {
    if (!isAppId(env.WECHAT_APPID)) throw new Error('WECHAT_APPID格式无效，请填写自己的wx开头的16位小游戏AppID。');
    appid = env.WECHAT_APPID; source = 'WECHAT_APPID';
  } else if (importExport) {
    const exported = readJson(path.join(root, 'build/wechatgame/project.config.json'));
    if (!isAppId(exported.appid)) throw new Error('导出项目中没有有效的自有AppID，未修改本地配置。');
    appid = exported.appid; source = '已有微信导出项目（显式导入）';
  } else if (local.appid !== undefined) {
    if (!isAppId(local.appid)) throw new Error('config/wechat.local.json中的AppID无效，请修复后再打包。');
    appid = local.appid; source = 'config/wechat.local.json';
  } else {
    const exported = readJson(path.join(root, 'build/wechatgame/project.config.json'));
    if (isAppId(exported.appid)) { appid = exported.appid; source = '已有微信导出项目'; }
    else if (preview) { appid = 'touristappid'; source = '游客回退'; }
    else throw new Error('未找到小游戏AppID。请设置WECHAT_APPID，或先在微信工具中配置导出项目，再运行npm run wechat:save。');
  }
  return { appid, source, localPath, local, engine: env.COCOS_CREATOR_PATH || local.creatorPath };
}
function persistWeChat(resolved) {
  if (!isAppId(resolved.appid)) return;
  const next = { ...resolved.local, appid: resolved.appid };
  if (resolved.engine) next.creatorPath = resolved.engine;
  fs.mkdirSync(path.dirname(resolved.localPath), { recursive: true });
  const temporary = resolved.localPath + '.tmp';
  fs.writeFileSync(temporary, JSON.stringify(next, null, 2) + '\n', { mode: 0o600 });
  fs.renameSync(temporary, resolved.localPath);
}
module.exports = { isAppId, readJson, resolveWeChat, persistWeChat };

const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { resolveWeChat, persistWeChat } = require('./wechat-local.cjs');

const root = path.resolve(__dirname, '..');
function bytesInTree(directory, excludedRoots = []) {
  if (!fs.existsSync(directory)) return 0;
  let total = 0;
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const file = path.resolve(directory, entry.name);
    if (excludedRoots.some(excluded => file === excluded || file.startsWith(`${excluded}${path.sep}`))) continue;
    if (entry.isDirectory()) total += bytesInTree(file, excludedRoots);
    else if (entry.isFile()) total += fs.statSync(file).size;
  }
  return total;
}
const preview = process.argv.includes('--preview');
let resolved;
try { resolved = resolveWeChat(root, process.env, preview, process.argv.includes('--save-appid')); }
catch (error) { console.error(error.message); process.exit(1); }
const { engine, appid } = resolved;
if (process.argv.includes('--dry-run')) {
  console.log(`配置检查通过：AppID来源=${resolved.source}；模式=${appid === 'touristappid' ? '游客' : '自有小游戏'}；Creator=${engine || '未配置'}`);
  process.exit(0);
}
if (process.argv.includes('--save-appid')) {
  if (appid === 'touristappid') { console.error('没有可保存的正式AppID。'); process.exit(1); }
  persistWeChat(resolved);
  console.log('已保存到config/wechat.local.json；下次打包自动读取。');
  process.exit(0);
}
if (!engine || !fs.existsSync(engine)) {
  console.error('未找到 Cocos Creator。请设置COCOS_CREATOR_PATH，或在config/wechat.local.json保存creatorPath。');
  process.exit(1);
}
// Save the existing real AppID before Creator regenerates the output directory.
// --preview permits a tourist fallback only; it never replaces an existing real AppID.
persistWeChat(resolved);
const config = JSON.parse(fs.readFileSync(path.join(root, preview ? 'config/build-wechat-preview.json' : 'config/build-wechat.json'), 'utf8'));
config.packages.wechatgame.appid = appid;
const generated = path.join(root, 'temp', 'build-wechat.local.json');
fs.mkdirSync(path.dirname(generated), { recursive: true });
fs.writeFileSync(generated, JSON.stringify(config, null, 2));
const args = ['--project', root, '--build', `configPath=${generated}`];
console.log('调用已安装的 Creator 构建微信小游戏；以 Creator 构建日志为准。');
// The desktop agent may inherit this Electron switch. Creator must run as an editor, not Node.
const env = { ...process.env };
delete env.ELECTRON_RUN_AS_NODE;
if (appid === 'touristappid') console.log('本地预览构建：touristappid 不是正式AppID，不用于上传发布。');
else console.log(`使用自有小游戏AppID，来源：${resolved.source}（已保存本地配置）。`);
const result = spawnSync(engine, args, { cwd: root, stdio: 'inherit', windowsHide: false, env });
if (result.error) { console.error(result.error.message); process.exit(1); }
// Creator reports a successful build with exit code 36; some distributions return 0.
if (result.status !== 0 && result.status !== 36) process.exit(result.status || 1);
const output = path.join(root, 'build', 'wechatgame');
if (!fs.existsSync(output)) {
  console.error('Creator 未生成预期 build/wechatgame，请检查构建面板的任务名称与输出路径。');
  process.exit(1);
}
const gameConfigPath = path.join(output, 'game.json');
const gameEntry = path.join(output, 'game.js');
const projectConfigPath = path.join(output, 'project.config.json');
if (!fs.existsSync(gameConfigPath) || !fs.existsSync(gameEntry) || !fs.existsSync(projectConfigPath)) {
  console.error('缺少微信导出入口 game.js、game.json 或 project.config.json，不能视为成功导出。'); process.exit(1);
}
const projectConfig = JSON.parse(fs.readFileSync(projectConfigPath, 'utf8'));
if (projectConfig.compileType !== 'game' || projectConfig.appid !== appid) {
  console.error('导出项目类型或AppID与本次构建不一致。'); process.exit(1);
}
const gameConfig = JSON.parse(fs.readFileSync(gameConfigPath, 'utf8'));
const builtMain = path.join(output, 'subpackages', 'main', 'game.js');
if (!fs.existsSync(builtMain) || /\.concat\(new Set\(/.test(fs.readFileSync(builtMain, 'utf8'))) {
  console.error('微信主分包缺失或音频文件列表被编译为 concat(Set)，请修正并重建。'); process.exit(1);
}
if (gameConfig.deviceOrientation !== 'landscape') {
  console.error('导出包不是 landscape 横屏，请在 Creator 微信构建面板确认方向。'); process.exit(1);
}
const subpackages = Array.isArray(gameConfig.subpackages) ? gameConfig.subpackages : [];
const resourcePackage = subpackages.find(pkg => pkg.name === 'resources');
if (!resourcePackage) {
  console.error('缺少 resources 微信分包；请在 Creator 项目设置 → Bundle 配置 → Default Config → Mini Game 中把 WeChat Mini Game 压缩类型设为 Mini Game Subpackage，然后重建。'); process.exit(1);
}
const packageRoots = [];
for (const pkg of subpackages) {
  if (!pkg.root || typeof pkg.root !== 'string') { console.error(`微信分包 ${pkg.name || '(unknown)'} 缺少有效 root。`); process.exit(1); }
  const packagePath = path.resolve(output, pkg.root);
  if (!packagePath.startsWith(`${output}${path.sep}`) || !fs.existsSync(packagePath)) {
    console.error(`微信分包 ${pkg.name || '(unknown)'} 未生成：${pkg.root}`); process.exit(1);
  }
  packageRoots.push(packagePath);
  const packageBytes = bytesInTree(packagePath);
  console.log(`微信分包 ${pkg.name}: ${(packageBytes / 1048576).toFixed(2)} MiB`);
}
const mainBytes = bytesInTree(output, packageRoots);
const subpackageBytes = packageRoots.reduce((total, packagePath) => total + bytesInTree(packagePath), 0);
if (mainBytes > 4 * 1024 * 1024) {
  console.error(`微信主包 ${(mainBytes / 1048576).toFixed(2)} MiB，超过 4 MiB 限制。`); process.exit(1);
}
if (subpackageBytes > 30 * 1024 * 1024) {
  console.error(`微信分包合计 ${(subpackageBytes / 1048576).toFixed(2)} MiB，超过 30 MiB 限制。`); process.exit(1);
}
console.log(`微信包体静态检查通过：主包 ${(mainBytes / 1048576).toFixed(2)} MiB / 4 MiB；分包合计 ${(subpackageBytes / 1048576).toFixed(2)} MiB / 30 MiB。Creator 导出成功不替代微信开发者工具测量和真机验收。`);
console.log(`已找到微信入口：${path.relative(root, output)}。下一步用微信开发者工具导入并真机预览。`);

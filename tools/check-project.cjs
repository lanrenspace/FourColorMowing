const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
const load = file => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
const files = dir => fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => entry.isDirectory() ? files(path.join(dir, entry.name)) : [path.join(dir, entry.name)]);
const base64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
function compress(uuid) {
  // Creator script class IDs keep the first FIVE hex digits (23 chars).
  // The 22-char asset UUID format keeps only two and is not a script class ID.
  const hex = uuid.replaceAll('-', ''); let result = hex.slice(0, 5);
  for (let i = 5; i < 32; i += 3) {
    const value = parseInt(hex.slice(i, i + 3), 16);
    result += base64[value >> 6] + base64[value & 63];
  }
  return result;
}
assert.equal(compress('4f96240f-c954-60b9-679b-9c4918522c01'), '4f962QPyVRguWebnEkYUiwB', '匹配Creator实际编译生成的_RF脚本ID');
const scenePath = 'assets/scenes/Main.scene';
const scene = load(scenePath);
const sceneMeta = load(`${scenePath}.meta`);
const scriptMeta = load('assets/scripts/FourColorGame.ts.meta');
assert.equal(sceneMeta.importer, 'scene');
assert.equal(scriptMeta.importer, 'typescript');
assert.ok(scene.some(entry => entry.__type__ === compress(scriptMeta.uuid)), '场景组件UUID必须对应主脚本');
function checkReference(value) {
  if (!value || typeof value !== 'object') return;
  if ('__id__' in value) assert.ok(Number.isInteger(value.__id__) && value.__id__ >= 0 && value.__id__ < scene.length, '无效场景引用');
  Object.values(value).forEach(checkReference);
}
checkReference(scene);
const uuids = new Set();
const assets = files(path.join(root, 'assets'));
for (const file of assets.filter(f => f.endsWith('.meta'))) {
  const meta = JSON.parse(fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, ''));
  assert.ok(Array.isArray(meta.files), `资源元数据 files 必须是数组 ${file}`);
  assert.ok(!uuids.has(meta.uuid), `UUID重复 ${file}`); uuids.add(meta.uuid);
}
for (const file of assets.filter(f => /\.(ts|scene)$/.test(f))) assert.ok(fs.existsSync(`${file}.meta`), `缺少资源元数据 ${file}`);
const config = load('config/build-wechat.json');
assert.equal(config.startScene, sceneMeta.uuid);
assert.equal(config.scenes[0].uuid, sceneMeta.uuid);
assert.equal(config.packages.wechatgame.orientation, 'landscape');
assert.ok(config.includeModules.includes('tween'), '微信构建必须包含 tween 引擎模块');
assert.equal(load('package.json').creator.version, '3.8.8');
for (const file of files(path.join(root, 'assets/scripts/core')).filter(f => f.endsWith('.ts'))) {
  const source = fs.readFileSync(file, 'utf8');
  assert.ok(!/from ['"]cc['"]|\bwindow\.|\bdocument\.|\bwx\./.test(source), `核心不允许依赖引擎或平台 ${file}`);
}
console.log(`工程静态检查通过：${assets.filter(f => f.endsWith('.ts')).length} 个脚本，场景引用、资源UUID、微信横屏配置、纯逻辑边界。`);
console.log('这是工程结构检查，不代表 Creator 导入、微信导出或真机运行已成功。');

const fs=require('fs'),crypto=require('crypto'),assert=require('assert/strict'),vm=require('vm');
const before=JSON.parse(fs.readFileSync('temp/hud-protected-baseline.json'));
for(const p of ['assets/scripts/core/simulation.ts','assets/scripts/presentation/WorldView3D.ts','assets/scenes/Main.scene'])assert.equal(crypto.createHash('sha256').update(fs.readFileSync(p,'utf8')).digest('hex'),before[p],p);
function files(d){return fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?files(d+'/'+e.name):[d+'/'+e.name]);}
const all=files('build/wechatgame');for(const f of all.filter(f=>f.endsWith('.json')))JSON.parse(fs.readFileSync(f));for(const f of all.filter(f=>f.endsWith('.js')))new vm.Script(fs.readFileSync(f,'utf8'),{filename:f});
const main=fs.readFileSync('build/wechatgame/subpackages/main/game.js','utf8');assert.ok(main.includes('BattleWaveProgress'));assert.ok(main.includes('combatScreen'));assert.ok(main.includes('pixelsPerUnit'));assert.ok(!main.includes('qaWave'));assert.ok(!/\.concat\(new Set\(/.test(main));
console.log('PASS unchanged simulation/world/main scene; new camera-edge/pixel layout in release; no preview fixture/bad audio Set; package JSON/JS parse.');console.log({files:all.length,bytes:all.reduce((n,f)=>n+fs.statSync(f).size,0),json:all.filter(f=>f.endsWith('.json')).length,js:all.filter(f=>f.endsWith('.js')).length});

const fs=require('fs'),crypto=require('crypto'),assert=require('assert/strict');
const hash=s=>crypto.createHash('sha256').update(s).digest('hex');
const v=fs.readFileSync('assets/scripts/ui/GameView.ts','utf8');
const ranges={left:v.slice(v.indexOf('    this.bevel(34,588'),v.indexOf('    const w=layout.wave;')),currency:v.slice(v.indexOf('    this.chip(34,523'),v.indexOf('    const wave=waveConfig(game.run.wave')),joystick:v.slice(v.indexOf('    const origin = joystick.active'),v.indexOf('    if (game.run.wave === 1'))};
for(const p of ['assets/scripts/FourColorGame.ts','assets/scripts/presentation/WorldView3D.ts','assets/scenes/Main.scene','assets/scripts/core/simulation.ts'])ranges[p]=fs.readFileSync(p,'utf8');
const before=JSON.parse(fs.readFileSync('temp/hud-protected-baseline.json'));
for(const [name,text]of Object.entries(ranges))assert.equal(hash(text),before[name],'Protected source changed: '+name);
console.log('PASS: left HP/RGB/currency rendering, joystick rendering, whole input coordinator, world presentation, Main.scene and simulation source hashes unchanged.');
function files(d){return fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?files(d+'/'+e.name):[d+'/'+e.name]);}
const all=files('build/wechatgame'),vm=require('vm');for(const f of all.filter(f=>f.endsWith('.json')))JSON.parse(fs.readFileSync(f));for(const f of all.filter(f=>f.endsWith('.js')))new vm.Script(fs.readFileSync(f,'utf8'),{filename:f});
const main=fs.readFileSync('build/wechatgame/subpackages/main/game.js','utf8');assert.ok(main.includes('BattleWaveProgress'));assert.ok(main.includes('KillFill'));assert.ok(!main.includes('qaWave'));assert.ok(!/\.concat\(new Set\(/.test(main));
console.log({files:all.length,bytes:all.reduce((n,f)=>n+fs.statSync(f).size,0),json:all.filter(f=>f.endsWith('.json')).length,js:all.filter(f=>f.endsWith('.js')).length});

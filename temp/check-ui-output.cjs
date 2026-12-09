const fs=require('fs'),p=require('path'),vm=require('vm');
function files(d){return fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?files(p.join(d,e.name)):[p.join(d,e.name)]);}
const all=files('build/wechatgame');
for(const f of all.filter(f=>f.endsWith('.json')))JSON.parse(fs.readFileSync(f));
for(const f of all.filter(f=>f.endsWith('.js')))new vm.Script(fs.readFileSync(f,'utf8'),{filename:f});
const config=fs.readdirSync('build/wechatgame/subpackages/resources').find(f=>f.startsWith('config.'));
const text=fs.readFileSync('build/wechatgame/subpackages/resources/'+config,'utf8');
for(const resource of ['art/prism-gate','art/icons/attack'])if(!text.includes(resource))throw Error('Missing '+resource);
const main=fs.readFileSync('build/wechatgame/subpackages/main/game.js','utf8');
if(main.includes('qaWave'))throw Error('QA leaked');
console.log({files:all.length,bytes:all.reduce((n,f)=>n+fs.statSync(f).size,0),json:all.filter(f=>f.endsWith('.json')).length,js:all.filter(f=>f.endsWith('.js')).length,art:'Both new resources registered',qa:'No qaWave in release script'});
fs.mkdirSync('docs/design/ui-implemented',{recursive:true});
for(const f of ['lobby','battle','battle-manual-touch','growth-core','build-equipment','build-talents','shop-sold','settings','victory','wide-safearea'])fs.copyFileSync('temp/ui-implemented/'+f+'.png','docs/design/ui-implemented/'+f+'.png');

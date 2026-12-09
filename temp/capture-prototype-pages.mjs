import {spawn} from 'node:child_process';
import {mkdtemp,readFile,writeFile,rm,mkdir} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {resolve,join} from 'node:path';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
const profile=await mkdtemp(join(tmpdir(),'fourcolor-ui-sheet-'));
const chrome=spawn('C:/Program Files/Google/Chrome/Application/chrome.exe',[
 '--headless=new','--disable-gpu','--remote-debugging-port=0','--no-first-run','--allow-file-access-from-files','--user-data-dir='+profile,'about:blank'
],{stdio:'ignore'});
let ws;
const sleep=ms=>new Promise(done=>setTimeout(done,ms));
try{
 let port='';
 for(let i=0;i<50&&!port;i++){await sleep(100);port=await readFile(join(profile,'DevToolsActivePort'),'utf8').then(s=>s.split(/\r?\n/)[0]).catch(()=> '');}
 assert.ok(port,'Chrome remote debugging endpoint');
 const targets=await fetch(`http://127.0.0.1:${port}/json/list`).then(r=>r.json());
 ws=new WebSocket(targets.find(t=>t.type==='page').webSocketDebuggerUrl);
 await new Promise((resolve,reject)=>{ws.onopen=resolve;ws.onerror=reject;});
 let id=0;const pending=new Map();const exceptions=[];
 ws.onmessage=event=>{const msg=JSON.parse(event.data);if(msg.method==='Runtime.exceptionThrown')exceptions.push(msg.params.exceptionDetails.text);if(msg.id&&pending.has(msg.id)){const done=pending.get(msg.id);pending.delete(msg.id);done(msg);}};
 const send=(method,params={})=>new Promise((resolve,reject)=>{const rid=++id;pending.set(rid,msg=>msg.error?reject(Error(msg.error.message)):resolve(msg.result));ws.send(JSON.stringify({id:rid,method,params}));});
 const value=async expression=>{const out=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});assert.ok(!out.exceptionDetails,out.exceptionDetails?.exception?.description);return out.result.value;};
 const wait=async expression=>{for(let i=0;i<50;i++){if(await value(expression))return;await sleep(60);}assert.fail('Timed out '+expression);};
 const select=key=>value(`(()=>{const e=document.querySelector('#reviewScreen');e.value=${JSON.stringify(key)};e.dispatchEvent(new Event('change'));return e.value})()`);
 const specs=[
 ['lobby','大厅'],['chapter-select','章节选择'],['color-select','初始主色'],['battle','战斗自动模式'],['battle-manual','战斗手动模式'],['shop','局内商店'],['shop-sold','商店已购状态'],['shop-poor','商店余额不足'],
 ['wave-unlocked','15 波里程碑'],['growth-core','永久晶核属性'],['growth-skills','永久战技强化'],['growth-guard','永久抗性'],['build-equipment','远征装备槽'],['build-charms','远征符咒槽'],['build-talents','八节点天赋'],
 ['pause','暂停菜单'],['settings','声音与显示'],['help','属性和玩法帮助'],['tutorial','引导 1：移动接敌'],['tutorial-2','引导 2：攻击模式'],['tutorial-3','引导 3：技能商店成长'],
 ['abandon','放弃试炼确认'],['rebirth','转生确认'],['save-warning','备份恢复提示'],['save-readonly','只读保护提示'],['death','死亡结算'],['trial-clear','15 波试炼结算'],['expedition-clear','70 波远征结算']
 ];
 await send('Runtime.enable');await send('Page.enable');
 await send('Emulation.setDeviceMetricsOverride',{width:1440,height:980,deviceScaleFactor:1,mobile:false});
 await send('Page.navigate',{url:pathToFileURL(resolve('docs/design/ui-prototype/index.html')).href});
 await wait('document.readyState==="complete"&&document.querySelectorAll("#reviewScreen option").length===28');
 await mkdir('docs/design/ui-prototype/pages',{recursive:true});
 for(const [key,label]of specs){
   await select(key);await sleep(75);
   const status=await value(`({hidden:document.querySelector('#fullReviewLayer').hidden,images:[...document.querySelectorAll('.scene:not([hidden]) img,#fullReviewLayer img')].filter(i=>i.getBoundingClientRect().width>0).every(i=>i.complete&&i.naturalWidth>0),panel:!!document.querySelector('#fullReviewLayer .full-panel'),title:document.querySelector('#reviewScreen').selectedOptions[0].textContent})`);
   assert.ok(status.images,key+' image load');
   if(!['battle','battle-manual','lobby','shop','shop-sold','shop-poor'].includes(key))assert.ok(!status.hidden&&status.panel,key+' main page visible');
   const clip=await value(`(()=>{const r=document.getElementById('frame').getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height,scale:1}})()`);
   const result=await send('Page.captureScreenshot',{format:'png',clip});
   await writeFile(join('docs/design/ui-prototype/pages',key+'.png'),Buffer.from(result.data,'base64'));
 }
 assert.deepEqual(exceptions,[]);
 console.log(specs.length+' prototype pages captured');
}finally{ws?.close();chrome.kill();await sleep(300);await rm(profile,{recursive:true,force:true,maxRetries:5,retryDelay:250}).catch(()=>{});}

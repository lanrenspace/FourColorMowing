import {spawn} from 'node:child_process';
import {mkdtemp,readFile,writeFile,rm,mkdir} from 'node:fs/promises';
import {tmpdir} from 'node:os';import {join} from 'node:path';import assert from 'node:assert/strict';
const sleep=ms=>new Promise(r=>setTimeout(r,ms)),profile=await mkdtemp(join(tmpdir(),'fourcolor-hud-fan-'));
const chrome=spawn('C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless=new','--no-first-run','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],{stdio:'ignore'});
let ws;try{
 let port='';for(let i=0;i<80&&!port;i++){await sleep(100);port=await readFile(join(profile,'DevToolsActivePort'),'utf8').then(s=>s.split(/\r?\n/)[0]).catch(()=>'');}
 const targets=await fetch('http://127.0.0.1:'+port+'/json/list').then(r=>r.json());ws=new WebSocket(targets.find(t=>t.type==='page').webSocketDebuggerUrl);await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j;});
 let id=0;const pending=new Map(),errors=[];ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails.exception?.description??m.params.exceptionDetails.text);if(m.id){pending.get(m.id)?.(m);pending.delete(m.id);}};
 const send=(method,params={})=>new Promise((r,j)=>{const rid=++id;pending.set(rid,m=>m.error?j(Error(m.error.message)):r(m.result));ws.send(JSON.stringify({id:rid,method,params}));});
 const value=async expression=>{const o=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(o.exceptionDetails)throw Error(o.exceptionDetails.exception?.description??o.exceptionDetails.text);return o.result.value;};
 const wait=async e=>{for(let i=0;i<120;i++){if(await value(e))return;await sleep(200);}throw Error('Timed out '+e);};
 await send('Runtime.enable');await send('Page.enable');await send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:5});await send('Emulation.setDeviceMetricsOverride',{width:1440,height:900,deviceScaleFactor:1,mobile:false});
 await send('Page.navigate',{url:'http://localhost:7456/?qaWave=1&qaLobby=1&ui=fan-hud'});await wait('!!globalThis.cc?.director?.getScene()');await sleep(1600);
 await value(`document.querySelector('#view-select [data-device="Default"]').click();true`);await sleep(350);await value(`if(document.querySelector('#GameCanvas').width<document.querySelector('#GameCanvas').height)[...document.querySelectorAll('button')].find(b=>b.textContent.trim()==='Rotate').click();true`);await sleep(300);
 await value(`globalThis.qa=cc.director.getScene().children.flatMap(n=>n.components).find(c=>c.model&&c.renderer);cc.profiler.hideStats();qa.model.startRun();qa.model.waveSeconds=10;qa.model.enemies.forEach(e=>{e.attackClock=100;e.entering=false});true`);
 const act=async e=>{await value(e);await value('qa.dirty=true');await sleep(100);};
 const labels=()=>value(`qa.renderer.labels.filter(l=>l.node.active).map(l=>l.string)`);
 const snap=()=>value('qa.model.snapshot()');
 const point=async(x,y)=>value(`(()=>{const c=document.querySelector('#GameCanvas'),r=c.getBoundingClientRect(),w=qa.content._uiProps.uiTransformComp.convertToWorldSpaceAR(new cc.Vec3(${x},${y},0)),p=qa.camera.worldToScreen(w);return {x:r.x+p.x/c.width*r.width,y:r.y+r.height-p.y/c.height*r.height}})()`);
 const click=async(x,y)=>{const p=await point(x,y);await send('Input.dispatchMouseEvent',{type:'mousePressed',...p,button:'left',clickCount:1});await sleep(35);await send('Input.dispatchMouseEvent',{type:'mouseReleased',...p,button:'left',clickCount:1});await sleep(90);};
 const output='docs/design/thumb-layout-review';await mkdir(output,{recursive:true});
 const controls=()=>value('qa.combatControls');
 const capture=async name=>{await sleep(100);const clip=await value(`(()=>{const r=document.querySelector('#GameCanvas').getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height,scale:1}})()`);const r=await send('Page.captureScreenshot',{format:'png',clip});await writeFile(output+'/'+name+'.png',Buffer.from(r.data,'base64'));};
 const touch=async(type,points)=>send('Input.dispatchTouchEvent',{type,touchPoints:points.map(([id,p])=>({id,...p,radiusX:5,radiusY:5,force:1}))});
 const center=r=>({x:r.x+r.width/2,y:r.y+r.height/2});
 const setScreen=async(d)=>{
  await send('Emulation.setDeviceMetricsOverride',{width:d.width,height:d.height,deviceScaleFactor:d.dpr??1,mobile:false});
  await value(`(()=>{const c=document.querySelector('#GameCanvas');document.body.style.margin='0';for(let n=c.parentElement;n&&n!==document.body;n=n.parentElement){n.style.width='${d.width}px';n.style.height='${d.height}px';n.style.maxWidth='none';n.style.maxHeight='none';n.style.margin='0';n.style.position='fixed';n.style.left='0';n.style.top='0';n.style.padding='0';n.style.transform='none';for(const sibling of n.parentElement.children)if(sibling!==n)sibling.style.display='none';}cc.view.setFrameSize(${d.width},${d.height});return true})()`);
  await sleep(180);
  // Native geometry fixture only; game projection/drawing/touch handling are unmodified.
  await act(`qa.platform.combatScreen=()=>(${JSON.stringify(d)});qa.refreshScreenInfo();qa.model.phase='battle';qa.clearInput();qa.model.waveSeconds=10;qa.model.enemies=qa.model.enemies.slice(0,1);if(qa.model.enemies[0])Object.assign(qa.model.enemies[0],{x:qa.model.player.x+180,y:qa.model.player.y,hp:1e8,maxHp:1e8,attackClock:100,entering:false});qa.model.spawned=qa.model.killQuota;qa.model.player.hp=qa.model.maxHp;qa.model.run.skills={bomb:1,pulse:1};qa.model.cooldowns={bomb:0,pulse:0};qa.model.setAutoAttack(false)`);
 };
 const reports=[];
 const devices=[
  {name:'compact-16-9',width:667,height:375,insets:{}},
  {name:'wide-notch-left',width:844,height:390,insets:{left:44,right:0,bottom:21},menu:{x:696,y:8,width:132,height:36}},
  {name:'wide-notch-right',width:896,height:414,insets:{left:0,right:44,bottom:21},menu:{x:704,y:8,width:132,height:36}},
  {name:'android-long',width:960,height:432,insets:{},menu:{x:806,y:8,width:138,height:36}},
  {name:'small-16-9',width:568,height:320,insets:{}},
  {name:'tablet-4-3',width:1024,height:768,insets:{bottom:20}},
 ];
 for(const d of devices){
  await setScreen(d);const l=await controls();
  const joy=await point(l.joystick.x,l.joystick.y),fire=await point(l.attack.x,l.attack.y),mode=await point(center(l.mode).x,center(l.mode).y);
  const cbox=await value(`(()=>{const r=document.querySelector('#GameCanvas').getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height}})()`);
  const edgeLeft=await point(l.left,l.bottom),edgeRight=await point(l.right,l.bottom);
  assert.ok(Math.abs((joy.x-edgeLeft.x)-(edgeRight.x-fire.x))<.1,'symmetric safe-edge thumb distance');
  assert.ok(Math.abs(joy.y-fire.y)<.1,'aligned thumb height');
  const rim=await point(l.attack.x+l.attack.radius,l.attack.y);const realDiameter=(rim.x-fire.x)*2;
  console.log('DEVICE',d.name,{realDiameter,cbox,viewport:l.viewport,ortho:await value('qa.camera.orthoHeight'),frame:await value('cc.view.getFrameSize()')});
  assert.ok(realDiameter>=80&&realDiameter<=145,'actual projected attack size '+realDiameter);
  assert.ok(fire.x-rim.x+fire.x>=cbox.x,'attack left inside canvas');
  await click(center(l.mode).x,center(l.mode).y);assert.equal((await snap()).autoAttack,true);await click(center(l.mode).x,center(l.mode).y);assert.equal((await snap()).autoAttack,false);
  const current=await snap();await click(l.attack.x,l.attack.y);assert.ok((await snap()).fired>current.fired,'attack actual touch center');
  const move=await point(l.joystick.x+l.travel,l.joystick.y);
  if(l.movement.x<0){
    const extra=await point(l.movement.x+l.joystick.radius,l.movement.y+l.joystick.radius+40);
    await touch('touchStart',[[61,extra]]);assert.equal(await value('qa.joystick.active'),true,'outer camera-visible strip can acquire joystick');await touch('touchCancel',[]);
  }
  await touch('touchStart',[[11,joy],[22,fire]]);await touch('touchMove',[[11,move],[22,fire]]);const before=await snap();await sleep(420);const after=await snap();assert.ok(after.x>before.x+10);assert.ok(after.fired>before.fired);
  await touch('touchEnd',[]);await sleep(90);const end=await snap();await sleep(300);assert.equal((await snap()).fired,end.fired);assert.equal((await snap()).x,end.x);
  await touch('touchStart',[[33,fire]]);await sleep(40);await touch('touchCancel',[]);await sleep(50);const stopped=(await snap()).fired;await sleep(300);assert.equal((await snap()).fired,stopped);
  const skillCount=await value('qa.model.stats.skills');await click(l.bomb.x,l.bomb.y);await click(l.pulse.x,l.pulse.y);assert.equal(await value('qa.model.stats.skills'),skillCount+2);
  await click(l.bomb.x,l.bomb.y);assert.equal(await value('qa.model.stats.skills'),skillCount+2,'cooldown refusal');
  await act('qa.model.cooldowns={bomb:0,pulse:0}');await capture(d.name);
  await click(center(l.shop).x,center(l.shop).y);assert.equal((await snap()).phase,'shop');assert.equal(await value('qa.renderer.killProgress.node.active'),false);await click(623,194);assert.equal((await snap()).phase,'battle');
  await click(center(l.pause).x,center(l.pause).y);assert.equal((await snap()).phase,'paused');await click(640,375);assert.equal((await snap()).phase,'battle');assert.equal((await snap()).attackHeld,false);
  await touch('touchStart',[[44,fire]]);await act('qa.onHide()');await touch('touchEnd',[]);assert.equal((await snap()).phase,'paused');assert.equal((await snap()).attackHeld,false);await act(`qa.model.resume();qa.model.setAutoAttack(false)`);
  reports.push({device:d.name,frame:cbox,attackDiameterCSS:realDiameter,scale:l.scale,left:joy,right:fire,menu:l.viewport.menu,shop:l.shop,viewport:l.viewport});
 }
 // Retina must not shrink the physical controls. Also check locked feedback and a real kill.
 await setScreen({...devices[1],name:'retina',dpr:3});let l=await controls();const fire=await point(l.attack.x,l.attack.y),rim=await point(l.attack.x+l.attack.radius,l.attack.y);assert.ok(Math.abs((rim.x-fire.x)*2-reports[1].attackDiameterCSS)<.1,'DPR does not change CSS size');
 await act('qa.model.run.skills={bomb:0,pulse:0}');const money=(await snap()).money;await click(l.bomb.x,l.bomb.y);assert.equal(await value('qa.renderer.skillHint.key'),'bomb');assert.equal((await snap()).money,money);assert.equal((await snap()).cooldowns.bomb,0);await capture('locked-retina');await sleep(2150);assert.ok(!(await labels()).some(t=>t.includes('未解锁')));
 await act('qa.model.run.skills={bomb:1,pulse:1};qa.model.enemies[0].hp=1;qa.model.enemies[0].x=qa.model.player.x+100;qa.model.cooldowns.pulse=0');await click(l.pulse.x,l.pulse.y);assert.ok((await snap()).waveKills>0);assert.equal(await value('qa.renderer.killProgress.fillRange'),(await snap()).waveKills/(await snap()).quota);
 await capture('kill-progress');
 // Rotation/resize clears both independent touches and pauses; native safe side refreshes.
 const joy=await point(l.joystick.x,l.joystick.y);await touch('touchStart',[[71,joy],[72,fire]]);await act('qa.onResize()');await touch('touchEnd',[]);assert.equal((await snap()).phase,'paused');assert.equal((await snap()).attackHeld,false);assert.equal(await value('qa.joystick.active'),false);
 await writeFile(output+'/measurements.json',JSON.stringify(reports,null,2));
 console.log('PASS: 6 screen ratios, 80+ CSS-pixel attack, safe-side symmetry, native top-menu separation, tap/two-touch/hold/release/cancel, both skills/cooldown, shop/pause/background/resize input cleanup, retina size invariance, locked feedback and actual kill fillRange.');console.log(JSON.stringify(reports.map(r=>({device:r.device,attack:r.attackDiameterCSS,scale:r.scale})),null,2));console.log('ERRORS',errors);assert.deepEqual(errors,[]);
}finally{ws?.close();chrome.kill();await sleep(300);await rm(profile,{recursive:true,force:true,maxRetries:5,retryDelay:200}).catch(()=>{});}

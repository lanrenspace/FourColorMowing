import {spawn} from 'node:child_process';
import {mkdtemp,readFile,writeFile,rm,mkdir} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import assert from 'node:assert/strict';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const profile=await mkdtemp(join(tmpdir(),'fourcolor-cocos-ui-'));
const chrome=spawn('C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless=new','--no-first-run','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],{stdio:'ignore'});
let ws;try{
 let port='';for(let i=0;i<80&&!port;i++){await sleep(100);port=await readFile(join(profile,'DevToolsActivePort'),'utf8').then(s=>s.split(/\r?\n/)[0]).catch(()=>'');}
 const targets=await fetch('http://127.0.0.1:'+port+'/json/list').then(r=>r.json());
 ws=new WebSocket(targets.find(t=>t.type==='page').webSocketDebuggerUrl);await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j;});
 let id=0;const pending=new Map(),errors=[];ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails.exception?.description??m.params.exceptionDetails.text);if(m.id){pending.get(m.id)?.(m);pending.delete(m.id);}};
 const send=(method,params={})=>new Promise((r,j)=>{const rid=++id;pending.set(rid,m=>m.error?j(Error(m.error.message)):r(m.result));ws.send(JSON.stringify({id:rid,method,params}));});
 const value=async expression=>{const o=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(o.exceptionDetails)throw Error(o.exceptionDetails.exception?.description??o.exceptionDetails.text);return o.result.value;};
 const wait=async e=>{for(let i=0;i<120;i++){if(await value(e))return;await sleep(200);}throw Error('Timed out '+e);};
 await send('Runtime.enable');await send('Page.enable');await send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:5});await send('Emulation.setDeviceMetricsOverride',{width:1440,height:900,deviceScaleFactor:1,mobile:false});
 await send('Page.navigate',{url:'http://localhost:7456/?qaWave=1&qaLobby=1&qaBuild=1&ui=implemented'});
 await wait('!!globalThis.cc?.director?.getScene()');await sleep(2000);
 await value(`document.querySelector('#view-select [data-device="Default"]').click();true`);await sleep(400);await value(`if(document.querySelector('#GameCanvas').width<document.querySelector('#GameCanvas').height)[...document.querySelectorAll('button')].find(b=>b.textContent.trim()==='Rotate').click();true`);await sleep(400);
 console.log('CONTEXT',await value(`JSON.stringify({globals:Object.keys(globalThis).filter(k=>/cc|game/i.test(k)),canvas:[...document.querySelectorAll('canvas')].map(c=>({id:c.id,rect:c.getBoundingClientRect().toJSON()})),scene:cc.director.getScene().children.map(n=>({name:n.name,components:n.components.map(c=>c.__classname__??c.constructor.name)}))})`));
 await value(`globalThis.qa=cc.director.getScene().children.flatMap(n=>n.components).find(c=>c.model&&c.renderer);cc.profiler.hideStats();true`);

 console.log('MODEL',await value('qa.model.snapshot()'));
 await mkdir('temp/ui-implemented',{recursive:true});
 const capture=async name=>{await sleep(140);   const clip=await value(`(()=>{const c=document.querySelector('#GameCanvas'),r=c.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height,scale:1}})()`);
   const r=await send('Page.captureScreenshot',{format:'png',clip});await writeFile('temp/ui-implemented/'+name+'.png',Buffer.from(r.data,'base64'));};
 const act=async expression=>{await value(expression);await value('qa.dirty=true');await sleep(100);};
 await capture('lobby');
 for(const [name,expr]of [['growth-core',`qa.renderer.growthOpen=true`],['growth-skills',`qa.renderer.upgradeTab='skill'`],['growth-guard',`qa.renderer.upgradeTab='resistance'`],['color-select',`qa.renderer.dismiss();qa.renderer.colorOpen=true`],['chapter-select',`qa.renderer.dismiss();qa.renderer.chapterOpen=true`],['build-equipment',`qa.renderer.dismiss();qa.renderer.buildOpen=true`],['build-charms',`qa.renderer.buildTab='charm'`],['build-talents',`qa.renderer.buildTab='talent'`],['settings',`qa.renderer.dismiss();qa.renderer.settingsOpen=true`],['help',`qa.renderer.dismiss();qa.renderer.help=true`]]){await act(expr);await capture(name);}
 await act(`qa.renderer.dismiss()`);
 await click(1056,446);assert.equal(await value('qa.renderer.growthOpen'),true,'lobby growth navigation');await click(600,538);
 const growthBefore=await value('({points:qa.model.profile.points,r:qa.model.profile.attributes.r})');await click(602,210);
 assert.equal(await value('qa.model.profile.points'),growthBefore.points-1);assert.equal(await value('qa.model.profile.attributes.r'),growthBefore.r+1);
 await click(220,124);await click(1056,382);assert.equal(await value('qa.renderer.buildOpen'),true);await click(296,570);
 await click(291,306);assert.equal(await value('qa.model.profile.build.equipment[0]'),'rubyLens');await capture('build-equipment-equipped');
 await click(897,509);await click(291,306);assert.equal(await value('qa.model.profile.build.equipment[1]'),null,'duplicate item blocked');
 await click(640,306);assert.equal(await value('qa.model.profile.build.equipment[1]'),'verdantRotor');
 await click(640,570);await click(383,509);await click(291,306);assert.equal(await value('qa.model.profile.build.charms[0]'),'wildfire');await capture('build-charms-equipped');
 await click(897,509);await click(815,160);assert.equal(await value('qa.model.profile.build.charms[1]'),null,'same charm group blocked');
 await click(465,160);assert.equal(await value('qa.model.profile.build.charms[1]'),'echoWard','cross-group charm allowed');
 await click(984,570);await click(296,405);assert.ok(await value('qa.model.profile.build.talents.includes("redFocus")'));
 const resetBefore=await value('qa.model.profile.points');await click(382,105);assert.equal(await value('qa.renderer.confirmReset'),true);await capture('reset-talents');
 await click(502,258);assert.equal(await value('qa.model.profile.points'),resetBefore);await click(382,105);await click(772,258);assert.equal(await value('qa.model.profile.points'),resetBefore-3);assert.deepEqual(await value('qa.model.profile.build.talents'),[]);
 await click(1032,105);await click(358,226);assert.equal(await value('qa.renderer.colorOpen'),true);await click(638,264);assert.equal(await value('qa.model.profile.mainColor'),'g');await click(1080,603);
 await click(255,146);assert.equal((await value('qa.model.snapshot()')).phase,'battle','lobby start navigation');await sleep(150);await capture('battle');
 console.log('BOXES',await value(`qa.renderer.boxes.map(b=>({x:b.x,y:b.y,w:b.w,h:b.h,enabled:b.enabled}))`));
 async function point(x,y){return value(`(()=>{const c=document.querySelector('#GameCanvas'),r=c.getBoundingClientRect(),w=qa.content._uiProps.uiTransformComp.convertToWorldSpaceAR(new cc.Vec3(${x},${y},0)),p=qa.camera.worldToScreen(w);return {x:r.x+p.x/c.width*r.width,y:r.y+r.height-p.y/c.height*r.height}})()`);}
 async function click(x,y){const p=await point(x,y);await send('Input.dispatchMouseEvent',{type:'mousePressed',...p,button:'left',clickCount:1});await sleep(35);await send('Input.dispatchMouseEvent',{type:'mouseReleased',...p,button:'left',clickCount:1});await sleep(90);}
 const snap=()=>value('qa.model.snapshot()');
 await click(1114,285);assert.equal((await snap()).autoAttack,false,'actual mode switch');
 await act(`qa.model.enemies=qa.model.enemies.slice(0,1);Object.assign(qa.model.enemies[0],{x:qa.model.player.x+200,y:qa.model.player.y,hp:1e8,maxHp:1e8,attackClock:100,entering:false});qa.model.spawned=qa.model.killQuota`);
 const before=(await snap()).fired;await sleep(400);assert.equal((await snap()).fired,before,'manual idle');
 await click(1114,158);await sleep(250);assert.equal((await snap()).fired,before+1,'mouse tap one shot');
 await send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:5});
 const joy=await point(152,116),fire=await point(1114,158),move=await point(212,116);
 const touch=async(type,points)=>send('Input.dispatchTouchEvent',{type,touchPoints:points.map(([id,p])=>({id,...p,radiusX:5,radiusY:5,force:1}))});
 await touch('touchStart',[[11,joy],[22,fire]]);await sleep(80);await touch('touchMove',[[11,move],[22,fire]]);
 const simultaneousStart=await snap();await sleep(650);const simultaneousEnd=await snap();
 console.log('TOUCH',JSON.stringify({joy,fire,move,simultaneousStart,simultaneousEnd,input:await value(`({touchId:qa.touchId,attackTouchId:qa.attackTouchId,joystick:qa.joystick,buttons:[...qa.touchButtons],multi:cc.macro.ENABLE_MULTI_TOUCH})`)}));
 assert.ok(simultaneousEnd.x>simultaneousStart.x+10,'two-finger movement');assert.ok(simultaneousEnd.fired>=simultaneousStart.fired+2,'two-finger continuous firing');
 await capture('battle-manual-touch');await touch('touchEnd',[]);await sleep(80);const release=await snap();await sleep(450);const idle=await snap();assert.equal(idle.fired,release.fired);assert.equal(idle.x,release.x);
 await touch('touchStart',[[33,fire]]);await sleep(60);await touch('touchCancel',[]);await sleep(70);const cancelled=(await snap()).fired;await sleep(350);assert.equal((await snap()).fired,cancelled,'cancel releases firing');
 await click(1035,668);assert.equal((await snap()).phase,'shop');await capture('shop');
 const shopTime=(await snap()).waveSeconds;await sleep(300);assert.equal((await snap()).waveSeconds,shopTime,'shop freezes combat');
 await act('qa.model.run.money=100');const shopBefore=await snap();await click(304,315);const shopAfter=await snap();assert.ok(shopAfter.money<shopBefore.money);assert.equal(shopAfter.stock[0],null);await capture('shop-sold');
 await click(319,194);assert.equal((await snap()).money,shopAfter.money-8,'one refresh transaction');
 await act('qa.model.run.money=0');await capture('shop-poor');
 await click(623,194);assert.equal((await snap()).phase,'battle');
 await click(1187,668);assert.equal((await snap()).phase,'paused');await capture('pause');
 const pauseTime=(await snap()).waveSeconds;await sleep(300);assert.equal((await snap()).waveSeconds,pauseTime);
 await click(766,202);await capture('settings-battle');await click(790,160);
 await click(640,375);assert.equal((await snap()).phase,'battle');assert.equal((await snap()).attackHeld,false);
 await act(`qa.model.pause();qa.model.run.completed=5;qa.renderer.confirmRebirth=true`);await capture('rebirth');
 await act(`qa.renderer.confirmRebirth=false;qa.renderer.confirmAbandon=true`);await capture('abandon');
 for(let page=0;page<3;page++){await act(`qa.renderer.dismiss();qa.renderer.tutorial=true;qa.renderer.tutorialPage=${page}`);await capture('tutorial-'+(page+1));}
 await act(`qa.renderer.dismiss();qa.renderer.confirmRecover=true`);await capture('save-recovery');
 await act(`qa.renderer.dismiss();qa.storage={text:'旧档迁移写入失败，原进度保留；当前只读。请释放空间后重启重试。',writable:false,canRecover:false,failed:true}`);await capture('save-readonly');
 await act(`qa.storage.text='';qa.model.phase='dead';qa.model.lastReward=0`);await capture('death');
 await act(`qa.model.phase='victory';qa.model.lastReward=85;qa.model.lastFirstClearBonus=15;qa.model.lastChapter='corridor'`);await capture('victory');
 await act(`qa.model.phase='battle';qa.model.setAutoAttack(false);qa.model.clearAttackInput();qa.model.player.hp=100;qa.renderer.dismiss()`);
 await send('Emulation.setDeviceMetricsOverride',{width:844,height:390,deviceScaleFactor:1,mobile:false});await value(`document.querySelector('#view-select [data-device="Apple iPhone X; XS; 11 Pro; 12/13 Mini"]').click();true`);await sleep(300);await value(`if(document.querySelector('#GameCanvas').width<document.querySelector('#GameCanvas').height)[...document.querySelectorAll('button')].find(b=>b.textContent.trim()==='Rotate').click();true`);await sleep(300);await value(`(()=>{const c=document.querySelector('#GameCanvas');for(let n=c.parentElement;n&&n!==document.body;n=n.parentElement){n.style.width='844px';n.style.height='390px';n.style.maxWidth='none';n.style.maxHeight='none';}cc.view.setFrameSize(844,390);return true})()`);await sleep(300);await act(`qa.safeMargin=230;qa.model.phase='battle'`);console.log('WIDE_METRICS',await value(`({canvas:{w:document.querySelector('#GameCanvas').width,h:document.querySelector('#GameCanvas').height},rect:document.querySelector('#GameCanvas').getBoundingClientRect().toJSON(),ortho:qa.camera.orthoHeight})`));await capture('wide-safearea');
 const boxes=await value('qa.renderer.boxes.map(b=>({x:b.x,y:b.y,w:b.w,h:b.h}))');const bounds=await value('({left:qa.combatControls.viewport.left,right:qa.combatControls.viewport.right,bottom:qa.combatControls.viewport.bottom,top:qa.combatControls.viewport.top})');assert.ok(boxes.every(b=>Number.isFinite(b.x)&&Number.isFinite(b.y)&&b.x>=bounds.left&&b.x+b.w<=bounds.right&&b.y>=bounds.bottom&&b.y+b.h<=bounds.top));
 console.log('PASS: actual Creator mouse tap, mode switch, two-finger move/hold/release/cancel, shop pause/purchase/refresh, pause/settings, all main pages and safe area.');
 console.log('ERRORS',errors);assert.deepEqual(errors,[]);
}finally{ws?.close();chrome.kill();await sleep(300);await rm(profile,{recursive:true,force:true,maxRetries:5,retryDelay:200}).catch(()=>{});}

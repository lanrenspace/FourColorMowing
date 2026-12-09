import { spawn } from 'node:child_process';
import { mkdtemp, readFile, writeFile, rm, mkdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import assert from 'node:assert/strict';

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
const profile = await mkdtemp(join(tmpdir(), 'fourcolor-loadout-'));
const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', [
  '--headless=new', '--no-first-run', '--remote-debugging-port=0', '--user-data-dir=' + profile, 'about:blank',
], { stdio: 'ignore' });
let ws;
try {
  let port = '';
  for (let i = 0; i < 80 && !port; i++) {
    await sleep(100);
    port = await readFile(join(profile, 'DevToolsActivePort'), 'utf8').then(s => s.split(/\r?\n/)[0]).catch(() => '');
  }
  const targets = await fetch(`http://127.0.0.1:${port}/json/list`).then(r => r.json());
  ws = new WebSocket(targets.find(t => t.type === 'page').webSocketDebuggerUrl);
  await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = reject; });
  let id = 0;
  const pending = new Map(), errors = [];
  ws.onmessage = event => {
    const message = JSON.parse(event.data);
    if (message.method === 'Runtime.exceptionThrown') errors.push(message.params.exceptionDetails.exception?.description ?? message.params.exceptionDetails.text);
    if (message.id) { pending.get(message.id)?.(message); pending.delete(message.id); }
  };
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    const requestId = ++id;
    pending.set(requestId, message => message.error ? reject(Error(message.error.message)) : resolve(message.result));
    ws.send(JSON.stringify({ id: requestId, method, params }));
  });
  const value = async expression => {
    const result = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (result.exceptionDetails) throw Error(result.exceptionDetails.exception?.description ?? result.exceptionDetails.text);
    return result.result.value;
  };
  const wait = async expression => {
    for (let i = 0; i < 120; i++) { if (await value(expression)) return; await sleep(200); }
    throw Error(`Timed out: ${expression}`);
  };
  await send('Runtime.enable');
  await send('Page.enable');
  await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
  await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  await send('Page.navigate', { url: 'http://localhost:7456/?qaWave=1&qaLobby=1&qaBuild=1&ui=implemented' });
  await wait('!!globalThis.cc?.director?.getScene()');
  await sleep(1600);
  await value(`document.querySelector('#view-select [data-device="Default"]').click();true`);
  await sleep(300);
  await value(`if(document.querySelector('#GameCanvas').width<document.querySelector('#GameCanvas').height)[...document.querySelectorAll('button')].find(b=>b.textContent.trim()==='Rotate').click();true`);
  await sleep(300);
  await value(`globalThis.qa=cc.director.getScene().children.flatMap(n=>n.components).find(c=>c.model&&c.renderer);cc.profiler.hideStats();qa.renderer.buildOpen=true;qa.dirty=true;true`);
  await sleep(250);

  const click = async (x, y) => {
    const point = await value(`(()=>{const c=document.querySelector('#GameCanvas'),r=c.getBoundingClientRect(),w=qa.content._uiProps.uiTransformComp.convertToWorldSpaceAR(new cc.Vec3(${x},${y},0)),p=qa.camera.worldToScreen(w);return {x:r.x+p.x/c.width*r.width,y:r.y+r.height-p.y/c.height*r.height}})()`);
    await send('Input.dispatchMouseEvent', { type: 'mousePressed', ...point, button: 'left', clickCount: 1 });
    await sleep(30);
    await send('Input.dispatchMouseEvent', { type: 'mouseReleased', ...point, button: 'left', clickCount: 1 });
    await sleep(100);
  };
  const act = async expression => { await value(expression); await value('qa.dirty=true'); await sleep(120); };
  const check = async expression => value(expression);
  const out = 'temp/ui-implemented-qa';
  await mkdir(out, { recursive: true });
  const capture = async name => {
    const clip = await value(`(()=>{const r=document.querySelector('#GameCanvas').getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height,scale:1}})()`);
    const shot = await send('Page.captureScreenshot', { format: 'png', clip });
    await writeFile(join(out, `${name}.png`), Buffer.from(shot.data, 'base64'));
  };

  const pageBoxes = await check(`qa.renderer.boxes.map(b=>({x:b.x,y:b.y,w:b.w,h:b.h,enabled:b.enabled}))`);
  assert.equal(pageBoxes.filter(b => b.y === 548 && b.w === 332).length, 3, 'three full-width navigation tabs');
  assert.equal(await check('qa.model.hasCheckpoint'), false, 'fixture begins without checkpoint');
  await capture('equipment-empty');
  await click(291, 306);
  assert.equal(await check('qa.model.profile.build.equipment[0]'), 'rubyLens', 'equip into slot 1');
  await capture('equipment-slot1');
  await click(897, 509);
  await click(291, 306);
  assert.equal(await check('qa.model.profile.build.equipment[1]'), null, 'duplicate equipment is blocked');
  await click(640, 306);
  assert.equal(await check('qa.model.profile.build.equipment[1]'), 'verdantRotor', 'equip into slot 2');
  await click(640, 306);
  assert.equal(await check('qa.model.profile.build.equipment[1]'), null, 'clicking active card unequips');
  await click(640, 306);
  assert.equal(await check('qa.model.profile.build.equipment[1]'), 'verdantRotor', 'empty slot can be filled again');
  await click(640, 160);
  assert.equal(await check('qa.model.profile.build.equipment[1]'), 'blackSeal', 'new card replaces existing slot item');
  await capture('equipment-two-slots');

  await click(640, 570);
  await capture('charms-empty');
  await click(383, 509);
  await click(291, 306);
  assert.equal(await check('qa.model.profile.build.charms[0]'), 'wildfire', 'equip charm in slot 1');
  await click(897, 509);
  await click(815, 160);
  assert.equal(await check('qa.model.profile.build.charms[1]'), null, 'same-group charm is blocked');
  await click(465, 160);
  assert.equal(await check('qa.model.profile.build.charms[1]'), 'echoWard', 'cross-group charm can be equipped');
  await capture('charms-two-slots');
  await click(465, 160);
  assert.equal(await check('qa.model.profile.build.charms[1]'), null, 'active charm can be removed');
  await click(465, 160);
  await click(640, 570);
  assert.equal(await check('qa.renderer.buildTab'), 'charm', 'returning to charm tab preserves tab state');

  await click(296, 570);
  assert.equal(await check('qa.renderer.buildTab'), 'equipment', 'equipment tab is available from charms');
  await act('qa.model.profile.highestWave=10');
  await capture('equipment-wave-locked');
  const lockedCard = await check('qa.renderer.boxes.find(b=>b.x>820&&b.y===94)');
  assert.equal(lockedCard.enabled, false, 'item above highest-wave unlock is disabled');
  const beforeLockedClick = await check('qa.model.profile.build.equipment.slice()');
  await click(990, 160);
  assert.deepEqual(await check('qa.model.profile.build.equipment.slice()'), beforeLockedClick, 'locked item click has no effect');
  await act('qa.model.profile.highestWave=70');

  await act('qa.model.checkpoint={}');
  assert.equal(await check('qa.model.hasCheckpoint'), true, 'checkpoint fixture activates expedition lock');
  await capture('equipment-expedition-locked');
  const lockedEquipment = await check('qa.renderer.boxes.filter(b=>b.y===240||b.y===94).every(b=>!b.enabled)');
  assert.equal(lockedEquipment, true, 'equipment cards are disabled during expedition');
  const beforeCheckpointClick = await check('qa.model.profile.build.equipment.slice()');
  await click(640, 306);
  assert.deepEqual(await check('qa.model.profile.build.equipment.slice()'), beforeCheckpointClick, 'checkpoint prevents equip changes');
  await act('qa.model.checkpoint=null');

  await click(982, 570);
  assert.equal(await check('qa.renderer.buildTab'), 'talent', 'talent navigation remains available');
  await capture('talent-navigation');
  await click(1032, 105);
  assert.equal(await check('qa.renderer.buildOpen'), false, 'talent return button closes the page');
  await act('qa.renderer.buildOpen=true;qa.renderer.buildTab="equipment"');
  await click(1087, 638);
  assert.equal(await check('qa.renderer.buildOpen'), false, 'loadout return button closes the page');
  await send('Emulation.setDeviceMetricsOverride', { width: 844, height: 390, deviceScaleFactor: 1, mobile: false });
  await value(`(()=>{const c=document.querySelector('#GameCanvas');for(let n=c.parentElement;n&&n!==document.body;n=n.parentElement){n.style.width='844px';n.style.height='390px';n.style.maxWidth='none';n.style.maxHeight='none';}cc.view.setFrameSize(844,390);return true})()`);
  await sleep(350);
  await act('qa.renderer.buildOpen=true;qa.renderer.buildTab="equipment"');
  await click(383, 509);
  await click(291, 306);
  assert.equal(await check('qa.model.profile.build.equipment[0]'), null, 'wide equipment card click');
  await capture('equipment-wide');
  await click(640, 570);
  assert.equal(await check('qa.renderer.buildTab'), 'charm', 'wide tab click');
  await click(897, 509);
  await click(465, 160);
  assert.equal(await check('qa.model.profile.build.charms[1]'), null, 'wide charm card click');
  await capture('charms-wide');
  assert.deepEqual(errors, [], 'no runtime exceptions during loadout checks');
  console.log(JSON.stringify({ status: 'PASS', checks: [
    'three tabs', 'both equipment slots', 'replace/unequip', 'duplicate prevention',
    'both charm slots', 'same-group exclusion', 'cross-group charm', 'wave lock',
    'checkpoint lock', 'talent navigation', 'loadout return', '844×390 pointer projection',
  ], screenshots: out, errors }, null, 2));
} finally {
  ws?.close();
  chrome.kill();
  await sleep(300);
  await rm(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }).catch(() => {});
}

import test from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../assets/scripts/core/simulation';
import { RULES } from '../assets/scripts/core/balance';
import { combatLayout, containsControl, joystickOrigin, killFillRange, lobbyLayout, makeCombatViewport, movementArea, rectsOverlap } from '../assets/scripts/core/controls';

function tick(game:Game,seconds:number):void { for(let i=0;i<Math.round(seconds/RULES.fixedStep);i++)game.advance(RULES.fixedStep); }
function fixture():Game {
  const game=new Game();game.startRun();
  const enemy=game.enemies[0];enemy.x=game.player.x+200;enemy.y=game.player.y;enemy.hp=1e8;enemy.attackClock=100;enemy.entering=false;
  game.enemies=[enemy];return game;
}
function shots(game:Game):number { return (game.snapshot() as {fired:number}).fired; }

test('默认自动开火，手动模式既不自行开火也不自动接敌',()=>{
  const game=fixture();assert.equal(game.autoAttack,true);tick(game,0.1);assert.ok(shots(game)>0);
  game.setAutoAttack(false);const count=shots(game),x=game.player.x;
  game.enemies[0].x=game.player.x+600;tick(game,1);
  assert.equal(shots(game),count);assert.equal(game.player.x,x);
});
test('手动点按只发一次，长按共用自动模式攻速，松开停止',()=>{
  const game=fixture();game.setAutoAttack(false);game.requestAttack();tick(game,1);assert.equal(shots(game),1);
  game.setAttackHeld(true);tick(game,1);const held=shots(game);assert.ok(held>=4&&held<=7);
  game.setAttackHeld(false);tick(game,0.6);assert.equal(shots(game),held);
  const auto=fixture();tick(auto,1);assert.ok(Math.abs(shots(auto)-(held-1))<=1);
});
test('连点与自动攻击不叠加攻速，冷却内点按可排队单发',()=>{
  const game=fixture();game.setAutoAttack(false);game.requestAttack();tick(game,0.05);
  assert.equal(shots(game),1);game.requestAttack();tick(game,0.4);assert.equal(shots(game),2);
  const auto=fixture();for(let i=0;i<60;i++){auto.requestAttack();auto.advance(RULES.fixedStep);}
  const baseline=fixture();tick(baseline,1);assert.equal(shots(auto),shots(baseline));
});
test('手动仍有360射程限制和最近目标瞄准，移动优先',()=>{
  const game=fixture();game.setAutoAttack(false);game.setAttackHeld(true);
  game.enemies[0].x=game.player.x+500;tick(game,0.3);assert.equal(shots(game),0);
  game.enemies[0].x=game.player.x+200;game.setMovement(-1,0);const x=game.player.x;
  tick(game,0.1);assert.ok(game.player.x<x);assert.ok(shots(game)>0);
  assert.equal(game.projectiles.find(p=>p.ally)?.range,360);
});
test('手动普攻仍选择360射程内最近的存活目标',()=>{
  const game=fixture();game.setAutoAttack(false);
  const near={...game.enemies[0],id:999,x:game.player.x,y:game.player.y+100};game.enemies.push(near);
  game.requestAttack();tick(game,RULES.fixedStep);
  const shot=game.projectiles.find(p=>p.ally);assert.ok(shot);assert.ok(Math.abs(shot.vx)<0.001);assert.ok(shot.vy>0);
});

test('自动模式按住时可拖动接管弹道，松手恢复自动接敌与索敌',()=>{
  const game=fixture();
  const x=game.player.x;
  game.enemies[0].x=x+600;
  game.setAttackTouch(true);
  game.requestAttack();
  game.setAttackTouch(true,Math.PI/2);
  tick(game,RULES.fixedStep);
  assert.equal(game.player.x,x);
  const shot=game.projectiles.find(p=>p.ally)!;
  assert.ok(shot.vy>0 && Math.abs(shot.vx)<1e-8);
  assert.equal(shot.range,360);
  assert.equal(game.manualAimAngle,Math.PI/2);
  game.setAttackTouch(false);
  assert.equal(game.manualAimAngle,null);
  tick(game,0.1);assert.ok(game.player.x>x);
  game.enemies[0].x=game.player.x+180;
  game.enemies[0].y=game.player.y;
  tick(game,0.3);
  assert.ok(game.projectiles.some(p=>p.ally&&p.vx>0&&Math.abs(p.vy)<1e-8));
});
test('手动松开拖拽不留下排队射击；轻触仍可对最近目标点射',()=>{
  const game=fixture();game.setAutoAttack(false);
  game.setAttackTouch(true);game.requestAttack();
  game.setAttackTouch(true,Math.PI);game.setAttackTouch(false);
  tick(game,0.1);assert.equal(shots(game),0);
  game.setAttackTouch(true);game.requestAttack();game.setAttackTouch(false);
  tick(game,0.1);assert.equal(shots(game),1);
  assert.ok(game.projectiles.some(p=>p.ally&&p.vx>0));
});
test('暂停、商店、取消与模式切换清除长按和排队，不恢复幽灵射击',()=>{
  for(const modal of ['pause','shop','cancel','mode'] as const){
    const game=fixture();game.setAutoAttack(false);game.setAttackHeld(true);game.setAttackTouch(true,Math.PI);game.requestAttack();
    if(modal==='pause'){game.pause();game.resume();}
    else if(modal==='shop'){game.openShop();game.closeShop();}
    else if(modal==='mode'){game.setAutoAttack(true);game.setAutoAttack(false);}
    else game.clearAttackInput();
    assert.equal(game.manualAimAngle,null,modal);
    tick(game,0.5);assert.equal(shots(game),0,modal);
  }
});
test('攻击控制为会话状态，不进入v4存档；恢复旧存档仍默认自动',()=>{
  const game=fixture();game.setAutoAttack(false);game.setAttackHeld(true);
  const save=game.getSave();assert.ok(!JSON.stringify(save).includes('autoAttack'));
  const restored=new Game(save);assert.equal(restored.autoAttack,true);
});
test('大厅侧栏留出中央晶核，右手远征入口遵守底部和侧边安全区',()=>{
  for (const d of devices) {
    const v = makeCombatViewport(d.width,d.height,Math.max(360,640*d.height/d.width),d.insets);
    const l = lobbyLayout(v,34);
    assert.ok(l.left >= v.left+v.safe.left && l.left+l.width <= 498);
    assert.ok(l.right-l.width >= 798 && l.right <= v.right-v.safe.right);
    assert.ok(l.bottom+26 >= v.bottom+v.safe.bottom);
    assert.ok(l.titleY+34 <= v.top-v.safe.top);
  }
});
test('大厅右上图标避开微信胶囊，出征栏不因胶囊移位',()=>{
  const v = makeCombatViewport(896,414,360,{ right: 44 },{ x: 724,y: 16,width: 88,height: 40 });
  const l = lobbyLayout(v,230);
  assert.ok(v.menu);
  // Same row as the capsule, to its left, leaving room for WeChat's optional "更多游戏" pill.
  assert.ok(l.help.x+l.help.width <= v.menu.x-v.menu.width-16);
  assert.ok(!rectsOverlap(l.settings,v.menu) && !rectsOverlap(l.help,v.menu));
  assert.ok(l.help.y+l.help.height <= v.top-v.safe.top);
  assert.equal(l.settings.y,l.help.y);
  assert.ok(!rectsOverlap(l.settings,l.help));
  assert.equal(l.right,lobbyLayout({...v,menu:undefined},230).right);
});

const devices = [
  {width:568,height:320,insets:{}}, {width:667,height:375,insets:{}},
  {width:736,height:414,insets:{}}, {width:844,height:390,insets:{left:44,right:0,bottom:21}},
  {width:896,height:414,insets:{left:0,right:44,bottom:21}},
  {width:956,height:440,insets:{left:62,right:0,bottom:21}},
  {width:960,height:432,insets:{}}, {width:1024,height:768,insets:{}},
];
test('多手机双侧安全边锚定、相同拇指高度及足够的实际触控尺寸',()=>{
  for(const d of devices){
    const v=makeCombatViewport(d.width,d.height, d.width/d.height<16/9?360*(16/9)/(d.width/d.height):360,d.insets);
    const c=combatLayout(v),px=v.pixelsPerUnit;
    assert.equal(c.attack.y,c.joystick.y);
    assert.ok(Math.abs((c.joystick.x-c.left)-(c.right-c.attack.x))<1e-8);
    assert.ok(c.attack.radius*2*px>=80,`${d.width}: attack`);
    assert.ok(c.bomb.radius*2*px>=52,`${d.width}: skill`);
    assert.ok(c.shop.height*px>=43.99,`${d.width}: shop`);
    for(const p of [c.attack,c.bomb,c.pulse,c.joystick]){
      assert.ok(p.x-p.radius>=c.left&&p.x+p.radius<=c.right);
      assert.ok(p.y-p.radius>=c.bottom&&p.y+p.radius<=c.top);
    }
    assert.ok(Math.hypot(c.bomb.x-c.pulse.x,c.bomb.y-c.pulse.y)>c.bomb.radius+c.pulse.radius+6*c.scale);
    assert.ok(movementArea(c.joystick,c));
    for(const p of [c.attack,c.bomb,c.pulse])assert.equal(movementArea(p,c),false);
    const origin=joystickOrigin({x:c.movement.x,y:c.movement.y},c);
    assert.ok(origin.x-c.joystick.radius>=c.left&&origin.y-c.joystick.radius>=c.bottom);
  }
});
test('长屏用满两侧空间，微信胶囊只避让顶部而不挤压右下按钮',()=>{
  const plain=combatLayout(makeCombatViewport(956,440,360,{left:44,bottom:21}));
  const withMenu=combatLayout(makeCombatViewport(956,440,360,{left:44,bottom:21},{x:810,y:10,width:130,height:44}));
  assert.deepEqual(plain.attack,withMenu.attack);assert.deepEqual(plain.joystick,withMenu.joystick);
  assert.ok(plain.joystick.x<152,'left extends beyond fixed artboard');
  assert.ok(plain.attack.x>1100,'right uses real edge');
  assert.ok(withMenu.shop.y<plain.shop.y);
  assert.ok(!rectsOverlap(withMenu.pause,withMenu.viewport.menu!));
  assert.ok(!rectsOverlap(withMenu.shop,withMenu.viewport.menu!));
});
test('顶部信息对齐各自安全边缘、铭牌居中，按钮不相交',()=>{
  for(const d of devices){
    const c=combatLayout(makeCombatViewport(d.width,d.height,360,d.insets)),w=c.wave;
    assert.ok(Math.abs(w.x+w.width/2-640)<1e-8);
    assert.equal(c.top-w.y-w.height,16);
    assert.equal(c.status.x-c.left,24);
    assert.ok(Math.abs(c.right-c.pause.x-c.pause.width-24)<1e-8);
    assert.equal(c.shop.width,c.shop.height);
    assert.equal(c.shop.width,c.pause.width);
    assert.equal(c.shop.y,c.pause.y);
    assert.ok(c.shop.width*c.viewport.pixelsPerUnit>=44-1e-8);
    assert.ok(c.shop.x+c.shop.width<c.pause.x);
    // Landscape phones have enough horizontal room for the single-row header.
    if(d.width/d.height>=16/9){assert.ok(c.status.x+c.status.width<w.x);assert.ok(w.x+w.width<c.shop.x);}
  }
});
test('安全区单位转换、无效输入回退，刘海旋转不沿用上一侧',()=>{
  const a=makeCombatViewport(844,390,360,{left:44,bottom:21});
  assert.ok(Math.abs(a.safe.left*a.pixelsPerUnit-44)<1e-8);
  const b=makeCombatViewport(844,390,360,{right:44});assert.equal(b.safe.left,0);assert.ok(b.safe.right>0);
  const invalid=combatLayout(makeCombatViewport(NaN,0,NaN,{left:Infinity,bottom:-10}));
  assert.ok(Number.isFinite(invalid.attack.x));assert.equal(invalid.viewport.safe.left,0);assert.equal(invalid.bottom,0);
});
test('击杀fillRange跟随击杀/配额，安全处理0配额、满额、换波和异常',()=>{
  for(const [kills,total,expected]of [[0,6,0],[1,6,1/6],[3,6,0.5],[6,6,1],[10,6,1],[-1,6,0],[0,0,0],[NaN,6,0],[1,Infinity,0],[0,9,0]]){
    assert.equal(killFillRange(kills,total),expected);
  }
});

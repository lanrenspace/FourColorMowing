import test from 'node:test';
import assert from 'node:assert/strict';
import { RULES } from '../assets/scripts/core/balance';
import { Game } from '../assets/scripts/core/simulation';
import { freshSave, newRun } from '../assets/scripts/core/progression';

function step(game: Game, seconds: number): void {
  for (let elapsed = 0; elapsed < seconds; elapsed += RULES.fixedStep) game.advance(RULES.fixedStep);
}

test('玩家先自动接敌，超过360距离不会发射，进入攻击距离后才开火', () => {
  const game = new Game(freshSave(), 91);
  assert.equal(game.startRun(), true);
  const enemy = game.enemies[0]; game.enemies = [enemy];
  enemy.x = 1120; enemy.y = game.player.y; enemy.entering=false; enemy.attackClock = 100; enemy.hp = 100000;
  const startX = game.player.x;
  step(game, 0.5);
  assert.ok(game.player.x > startX, '没有手动方向输入时，玩家应朝目标移动');
  assert.ok(Math.hypot(enemy.x-game.player.x,enemy.y-game.player.y)>game.player.attackRange);
  assert.equal(game.projectiles.filter(shot=>shot.ally).length,0,'有效射程外禁止普攻');
  step(game, 0.2);
  const alliedShot=game.projectiles.find(shot=>shot.ally);
  assert.ok(alliedShot,'进入玩家射程后自动发射');
  assert.equal(alliedShot.range,game.player.attackRange);
  step(game,0.5);
  assert.ok(enemy.hp<100000,'发出的射弹应能在射程内命中');
});

test('射手不限与玩家距离持续攻击，敌弹不继承玩家射程', () => {
  const game = new Game(freshSave(), 19); game.startRun();
  const enemy=game.enemies[0];game.enemies=[enemy];enemy.x=1120;enemy.y=game.player.y;enemy.entering=false;enemy.attackClock=0;
  game.player.x=120;game.player.y=370;
  step(game,0.1);
  assert.ok(Math.hypot(enemy.x-game.player.x,enemy.y-game.player.y)>game.player.attackRange);
  const enemyShot=game.projectiles.find(shot=>!shot.ally);
  assert.ok(enemyShot,'远端射手必须持续造成弹幕威胁');
  assert.equal(enemyShot.range,Infinity,'敌弹没有距离上限');
  assert.equal(enemyShot.life,Infinity,'敌弹通过场地边界前持续存在');
  assert.equal(enemy.x,1120,'射手无需接近才开火');
  const startX=enemyShot.x;step(game,0.5);assert.ok(enemyShot.x<startX,'远端敌弹应继续向玩家飞行');
});

test('冲锋者不限距离，远端立即预警并锁定冲锋方向', () => {
  const save=freshSave();save.checkpoint=newRun();save.checkpoint.completed=5;save.checkpoint.wave=5;
  const game=new Game(save,73);assert.equal(game.resumeCheckpoint(),true);
  const charger=game.enemies.find(enemy=>enemy.kind==='charger');assert.ok(charger);
  game.enemies=[charger];game.player.x=640;game.player.y=370;charger.x=1120;charger.y=370;charger.entering=false;charger.attackClock=0;
  step(game,0.1);
  assert.ok(charger.warning>0,'远距离冲锋敌仍应预警');
  assert.equal(charger.x,1120,'冲锋敌不移动到有限攻击范围');
  step(game,0.7);
  assert.ok(charger.chargeTime>0,'预警后进行冲锋');
});

test('子弹末帧轨迹会在射程终点截断后再计算碰撞', () => {
  const game=new Game(freshSave());game.startRun();
  const enemy=game.enemies[0];game.enemies=[enemy];enemy.x=game.player.x+45;enemy.y=game.player.y;enemy.entering=false;enemy.hp=10000;enemy.attackClock=100;
  (game as unknown as {attackClock:number}).attackClock=100;
  game.projectiles.push({id:9876,x:game.player.x,y:game.player.y,vx:810,vy:0,life:1,range:20,travelled:0,ally:true,base:1000,ratio:{r:1,g:0,b:0},bonuses:{increase:0,amplify:0,colorIncrease:{r:0,g:0,b:0},colorAmplify:{r:0,g:0,b:0},blackIncrease:0,blackAmplify:0}});
  const hp=enemy.hp;
  step(game,0.1);
  assert.equal(enemy.hp,hp,'射程20外的目标不得被末帧碰撞穿透');
  assert.equal(game.projectiles.some(shot=>shot.id===9876),false,'达到最大射程后移除');
});

test('攻击后坐、受击闪白和击碎特效由模拟事件触发，暂停不推进动画计时', () => {
  const game=new Game();game.startRun();const enemy=game.enemies[0];game.enemies=[enemy];
  enemy.x=800;enemy.y=370;enemy.entering=false;enemy.hp=10000;enemy.attackClock=100;
  step(game,0.3);
  assert.ok(game.effects.some(effect=>effect.kind==='hit'));
  assert.ok(enemy.hitTime>0);
  const hit=enemy.hitTime;game.pause();game.advance(0.1);assert.equal(enemy.hitTime,hit);game.resume();
  game.run.skills.bomb=1;enemy.hp=1;assert.equal(game.cast('bomb'),true);
  assert.ok(game.effects.some(effect=>effect.kind==='shatter'));
});

test('模拟器输出可消费的一次性音频事件', () => {
  const game=new Game();assert.deepEqual(game.drainAudioCues(),[]);
  game.startRun();assert.ok(game.drainAudioCues().includes('waveStart'));
  assert.deepEqual(game.drainAudioCues(),[]);
});

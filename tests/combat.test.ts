import test from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../assets/scripts/core/simulation';
import { freshSave } from '../assets/scripts/core/progression';
import { waveKillQuota } from '../assets/scripts/core/balance';
function skillGame():Game{
  const game=new Game(freshSave(),41);game.startRun();
  game.run.skills.bomb=1;game.run.skills.pulse=1;
  game.enemies=[game.enemies[0]];const e=game.enemies[0];e.x=game.player.x+50;e.y=game.player.y;e.entering=false;e.hp=e.maxHp=10000;e.attackClock=100;
  return game;
}
test('炸弹命中并冷却，暂停不可释放',()=>{
  const game=skillGame(),hp=game.enemies[0].hp;
  assert.equal(game.cast('bomb'),true);assert.ok(game.enemies[0].hp<hp);
  assert.equal(game.cast('bomb'),false);game.pause();assert.equal(game.cast('pulse'),false);
});
test('波只命中范围内敌人',()=>{
  const game=skillGame(),near=game.enemies[0];const far={...near,id:990,x:game.player.x+500,hp:10000};
  game.enemies.push(far);assert.equal(game.cast('pulse'),true);
  assert.ok(near.hp<10000);assert.equal(far.hp,10000);
});
test('未抽到技能无法释放，无目标不耗冷却',()=>{
  const game=new Game(freshSave(),41);game.startRun();assert.equal(game.cast('bomb'),false);
  game.run.skills.bomb=1;game.enemies=[];assert.equal(game.cast('bomb'),false);assert.equal(game.cooldowns.bomb,0);
});
test('敌人从镜头外进入且按击杀配额逐批补充',()=>{
  const game=new Game(freshSave(),41);game.startRun();
  assert.ok(game.enemies.length>0);assert.ok(game.enemies.length<game.killQuota);
  assert.ok(game.enemies.every(e=>Math.abs(e.x-game.player.x)>640||Math.abs(e.y-game.player.y)>370));
  assert.equal(game.killQuota,waveKillQuota(1,'corridor',41));
});

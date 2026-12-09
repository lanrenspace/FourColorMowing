import test from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../assets/scripts/core/simulation';
import { freshSave, newRun, validateSave } from '../assets/scripts/core/progression';
test('达成击杀目标立即进下一波且保留位置和冷却',()=>{
  const game=new Game(freshSave(),41);game.startRun();game.player.x=1380;game.player.y=600;
  game.player.hp=60;game.cooldowns.bomb=1.5;game.run.waveKills=game.killQuota;
  game.advance(1/60);
  assert.equal(game.phase,'battle');assert.equal(game.run.wave,2);assert.equal(game.run.completed,1);
  assert.ok(Math.abs(game.player.x-1380)<5);assert.ok(Math.abs(game.player.y-600)<5);
  assert.ok(game.cooldowns.bomb>1.48&&game.cooldowns.bomb<=1.5);assert.ok(game.player.hp>60&&game.player.hp<100);
  assert.equal(game.getSave().checkpoint!.completed,1);
  assert.equal(validateSave(game.getSave()),true);
});
test('返回大厅保留已完成波，恢复为同一波开头',()=>{
  const save=freshSave();save.checkpoint={...newRun(),wave:2,completed:2,money:50,skills:{bomb:1,pulse:0}};
  const game=new Game(save,41);assert.equal(game.phase,'lobby');
  assert.equal(game.resumeCheckpoint(),true);assert.equal(game.run.wave,3);
  game.pause();assert.equal(game.returnToLobby(),true);assert.equal(game.hasCheckpoint,true);
  const restored=new Game(game.getSave());assert.equal(restored.run.completed,2);
  assert.equal(restored.run.money,50);assert.equal(restored.run.skills.bomb,1);
});

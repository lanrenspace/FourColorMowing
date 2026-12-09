import test from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../assets/scripts/core/simulation';
import { freshSave, newRun } from '../assets/scripts/core/progression';
import { waveConfig, bossVolleyOffsets } from '../assets/scripts/core/balance';
import { defaultPreferences,loadPreferences,savePreferences,PREFERENCES_KEY } from '../assets/scripts/core/preferences';
test('设置独立于游戏存档',()=>{
  const values=new Map<string,string>([['four-color-mowing.save.v1','unchanged']]);
  const port={get:(key:string)=>values.get(key)??null,set:(key:string,value:string)=>{values.set(key,value);}};
  const config=defaultPreferences();config.music=0;config.range='always';config.lowEffects=true;
  assert.equal(savePreferences(port,config),true);assert.deepEqual(loadPreferences(port),config);
  assert.equal(values.get('four-color-mowing.save.v1'),'unchanged');
  port.set(PREFERENCES_KEY,'invalid');assert.deepEqual(loadPreferences(port),defaultPreferences());
});
test('旧波型与Boss角度保留',()=>{
  assert.equal(waveConfig(15).boss,true);assert.equal(waveConfig(20).boss,true);
  assert.equal(bossVolleyOffsets('corridor',15,false).length,5);
  assert.equal(bossVolleyOffsets('garden',15,false).length,9);
});
test('敌弹没有玩家射程和固定寿命',()=>{
  const game=new Game(freshSave(),19);game.startRun();
  const enemy=game.enemies[0];enemy.entering=false;enemy.x=game.player.x+450;enemy.y=game.player.y;enemy.attackClock=0;
  game.enemies=[enemy];game.advance(1/60);
  const shot=game.projectiles.find(p=>!p.ally)!;
  assert.ok(shot);assert.equal(shot.range,Infinity);assert.equal(shot.life,Infinity);
});
test('预览恢复来自已完成波，不把15波视为70波',()=>{
  const save=freshSave();save.checkpoint={...newRun(),wave:14,completed:14,money:30};
  const game=new Game(save,41);assert.equal(game.resumeCheckpoint(),true);
  assert.equal(game.run.wave,15);assert.equal(game.profile.chapters.corridor.clears,0);
});

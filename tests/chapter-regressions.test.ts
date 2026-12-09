import test from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../assets/scripts/core/simulation';
import { freshSave, newRun, validateSave, chapterUnlocked } from '../assets/scripts/core/progression';
import { waveConfig } from '../assets/scripts/core/balance';

function wave(chapter:'corridor'|'garden',number:number):Game {
  const save=freshSave();
  if(chapter==='garden'){save.profile.chapters.corridor={highestWave:15,trialClears:1,clears:0};save.profile.highestWave=15;}
  save.profile.selectedChapter=chapter;
  save.checkpoint={...newRun(chapter),wave:number-1,completed:number-1};
  const game=new Game(save,41);game.resumeCheckpoint();return game;
}
test('章节解锁和检查点限制切章',()=>{
  const locked=new Game();assert.equal(chapterUnlocked(locked.profile,'garden'),false);
  const game=wave('garden',3);assert.equal(game.chooseChapter('corridor'),false);
  game.pause();game.returnToLobby();assert.equal(game.chooseChapter('corridor'),false);
  game.abandon();assert.equal(game.chooseChapter('corridor'),true);
});
test('庭院敌人颜色与交叉抗性保持区别',()=>{
  const a=wave('corridor',3),b=wave('garden',3);
  assert.deepEqual([...new Set(a.enemies.map(e=>e.color))],['r']);
  assert.ok(b.enemies.some(e=>e.color==='g'||e.color==='b'));
  assert.ok(b.enemies.every(e=>e.resistance.r>0&&e.resistance.g>0&&e.resistance.b>0));
  assert.equal(b.player.attackRange,360);
});
test('不同章节的扇射子弹全场有效',()=>{
  for(const chapter of ['corridor','garden'] as const){
    const game=wave(chapter,7),enemy=game.enemies.find(e=>e.kind==='fan')!;
    assert.ok(enemy);game.enemies=[enemy];enemy.entering=false;enemy.x=game.player.x+440;enemy.y=game.player.y;
    enemy.attackClock=0;game.advance(1/60);
    assert.equal(game.projectiles.filter(p=>!p.ally).length,waveConfig(7,chapter).fanCount);
    assert.ok(game.projectiles.every(p=>p.life===Infinity&&p.range===Infinity));
  }
});
test('检查点只存已完成波的随机商店，战斗中金币不提前存入',()=>{
  const game=wave('garden',6),before=game.getSave();
  assert.equal(validateSave(before),true);
  game.run.money+=100;game.run.waveKills=2;game.advance(1/60);
  const restored=new Game(game.getSave(),41);assert.equal(restored.run.completed,5);
  assert.equal(restored.run.money,before.checkpoint!.money);
  assert.equal(restored.run.waveKills,0);
  assert.equal(restored.resumeCheckpoint(),true);assert.equal(restored.run.wave,6);
});

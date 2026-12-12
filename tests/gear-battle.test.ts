import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../assets/scripts/core/simulation';
import type { EquipmentId } from '../assets/scripts/core/builds';
import { noBonuses } from '../assets/scripts/core/color';

function ready(a:EquipmentId,b:EquipmentId,level=10){
  const g=new Game(undefined,123);
  g.profile.highestWave=g.profile.chapters.corridor.highestWave=70;
  g.profile.build.gearLevels[a]=g.profile.build.gearLevels[b]=level;
  assert.ok(g.equipBuild({kind:'equipment',slot:0,id:a}));
  assert.ok(g.equipBuild({kind:'equipment',slot:1,id:b}));
  return g;
}
test('大厅突破即时更新，进入远征后拒绝扣费',()=>{
  const g=ready('rubyLens','verdantRotor',9);
  g.profile.gearShards=500;g.profile.gearEssence=6;
  const before=g.modifiers.attackSpeed;
  assert.ok(g.upgradeGear('verdantRotor'));
  assert.ok(g.modifiers.attackSpeed>before);
  assert.equal(g.getSave().profile.gearEssence,3);
  g.startRun();assert.equal(g.upgradeGear('rubyLens'),false);
  assert.equal(g.profile.gearShards,456);
});
test('赤绿双一星第三次命中触发爆炸，零星不触发，换序不变',()=>{
  for(const level of [9,10])for(const reverse of [true,false]){
    const g=reverse?ready('rubyLens','verdantRotor',level):ready('verdantRotor','rubyLens',level);
    g.startRun();const target=g.enemies[0];
    Object.assign(target,{x:g.player.x+54,y:g.player.y,hp:100000,entering:false,attackClock:20});
    for(let i=0;i<240 && !g.effects.some(e=>e.kind==='bomb');i++)g.advance(1/60);
    assert.equal(g.effects.some(e=>e.kind==='bomb'),level===10);
    if(level===10)assert.equal(g.stats.shots,3);
  }
});
test('白瓷免死只触发一次，续档后不重置',()=>{
  const g=ready('ivoryPlating','echoCore',30);g.startRun();
  g['hitPlayer'](1e6,g.ratio,noBonuses());
  assert.equal(g.player.hp,g.maxHp*.25);
  const resumed=new Game(g.getSave());assert.ok(resumed.resumeCheckpoint());
  resumed['hitPlayer'](1e6,resumed.ratio,noBonuses());assert.equal(resumed.phase,'dead');
});
test('蓝回战技冻结，暂停不推进延迟回响',()=>{
  const g=ready('sapphirePrism','echoCore',20);g.startRun();g.setAutoAttack(false);
  const e=g.enemies[0];Object.assign(e,{x:g.player.x+50,y:g.player.y,hp:100000,entering:false});
  g.run.skills.pulse=1;assert.ok(g.cast('pulse'));assert.equal(e.frozen,1);
  const hp=e.hp;g.pause();g.advance(.1);assert.equal(e.hp,hp);g.resume();
  for(let i=0;i<6;i++)g.advance(.1);
  assert.ok(e.hp<hp);assert.equal(g.stats.skills,1);
});

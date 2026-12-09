import test from 'node:test';
import assert from 'node:assert/strict';
import { freshSave } from '../assets/scripts/core/progression';
import { equip } from '../assets/scripts/core/builds';
import { loadoutCard, loadoutEffectLines } from '../assets/scripts/ui/buildPresentation';

test('装备卡片反映真实解锁、当前槽、另一个已占用槽及远征锁定',()=>{
  const profile=freshSave().profile;profile.highestWave=70;
  assert.equal(loadoutCard(profile,{kind:'equipment',slot:0,id:'rubyLens'},false).reason,'装入槽1');
  assert.equal(loadoutCard(profile,{kind:'equipment',slot:0,id:'rubyLens'},true).reason,'远征中锁定');
  assert.equal(equip(profile,{kind:'equipment',slot:0,id:'rubyLens'}),true);
  assert.equal(equip(profile,{kind:'equipment',slot:1,id:'echoCore'}),true);
  const active=loadoutCard(profile,{kind:'equipment',slot:0,id:'rubyLens'},false);
  assert.equal(active.active,true);assert.equal(active.enabled,true);assert.deepEqual(active.action,{kind:'equipment',slot:0,id:null});
  const elsewhere=loadoutCard(profile,{kind:'equipment',slot:1,id:'rubyLens'},false);
  assert.equal(elsewhere.enabled,false);assert.equal(elsewhere.equippedSlot,0);assert.equal(elsewhere.reason,'已在槽1');
});
test('符咒卡片区分风险/机动组冲突，不伪装成已装配或可点击',()=>{
  const profile=freshSave().profile;profile.highestWave=70;
  equip(profile,{kind:'charm',slot:0,id:'wildfire'});
  const risk=loadoutCard(profile,{kind:'charm',slot:1,id:'fortune'},false);
  assert.equal(risk.conflict,true);assert.equal(risk.enabled,false);assert.equal(risk.reason,'同组互斥');
  const motion=loadoutCard(profile,{kind:'charm',slot:1,id:'quickstep'},false);
  assert.equal(motion.conflict,false);assert.equal(motion.enabled,true);assert.equal(motion.reason,'装入槽2');
  equip(profile,{kind:'charm',slot:1,id:'quickstep'});
  const otherSlot=loadoutCard(profile,{kind:'charm',slot:0,id:'stillwater'},false);
  assert.equal(otherSlot.conflict,true);assert.equal(otherSlot.enabled,false);
  const alreadyThere=loadoutCard(profile,{kind:'charm',slot:1,id:'quickstep'},true);
  assert.equal(alreadyThere.active,true);assert.equal(alreadyThere.conflict,false);assert.equal(alreadyThere.enabled,false);
});
test('当前生效栏只列实际装备与符咒，并显示风险符咒的负面承伤代价',()=>{
  const profile=freshSave().profile;profile.highestWave=70;
  profile.build.talents=['redFocus'];
  equip(profile,{kind:'equipment',slot:0,id:'rubyLens'});
  equip(profile,{kind:'charm',slot:0,id:'wildfire'});
  equip(profile,{kind:'charm',slot:1,id:'stillwater'});
  const summary=loadoutEffectLines(profile).join(' ');
  assert.match(summary,/红色增伤\+10%/);assert.match(summary,/全局增伤\+8%/);
  assert.match(summary,/承伤\+5%/);assert.match(summary,/蓝色降攻速强度\+25%/);
  assert.match(summary,/普攻速度-5%/);assert.doesNotMatch(summary,/\+18%/);
  const empty=freshSave().profile;assert.deepEqual(loadoutEffectLines(empty),['当前生效：暂无装备 / 符咒加成']);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { freshSave } from '../assets/scripts/core/progression';
import { loadoutCard, loadoutEffectLines, loadoutItem } from '../assets/scripts/ui/buildPresentation';

test('装备卡由真实解锁进度、槽位与远征锁定状态驱动', () => {
  const profile = freshSave().profile;
  const locked = loadoutCard(profile, loadoutItem('equipment', 0, 'rubyLens'), false);
  assert.equal(locked.unlocked, false);
  assert.equal(locked.enabled, false);
  assert.equal(locked.reason, '第20波解锁');

  profile.highestWave = 70;
  profile.build.equipment[0] = 'rubyLens';
  const equipped = loadoutCard(profile, loadoutItem('equipment', 0, 'rubyLens'), false);
  assert.equal(equipped.active, true);
  assert.equal(equipped.enabled, true);
  assert.equal(equipped.action.id, null);

  const duplicate = loadoutCard(profile, loadoutItem('equipment', 1, 'rubyLens'), false);
  assert.equal(duplicate.equippedSlot, 0);
  assert.equal(duplicate.enabled, false);
  assert.equal(duplicate.reason, '已在槽1');

  const checkpoint = loadoutCard(profile, loadoutItem('equipment', 0, 'rubyLens'), true);
  assert.equal(checkpoint.active, true);
  assert.equal(checkpoint.enabled, false);
  assert.equal(checkpoint.reason, '远征中锁定');
});

test('符咒卡展示同组冲突，并允许已解锁的跨组符咒', () => {
  const profile = freshSave().profile;
  profile.highestWave = 70;
  profile.build.charms[0] = 'wildfire';

  const conflict = loadoutCard(profile, loadoutItem('charm', 1, 'fortune'), false);
  assert.equal(conflict.conflict, true);
  assert.equal(conflict.enabled, false);
  assert.equal(conflict.reason, '同组互斥');

  const allowed = loadoutCard(profile, loadoutItem('charm', 1, 'echoWard'), false);
  assert.equal(allowed.conflict, false);
  assert.equal(allowed.enabled, true);
  assert.equal(allowed.action.id, 'echoWard');
});

test('装备效果摘要只计算槽内装备与符咒，不混入天赋', () => {
  const profile = freshSave().profile;
  profile.highestWave = 70;
  profile.build.equipment[0] = 'rubyLens';
  profile.build.charms[0] = 'wildfire';
  profile.build.talents = ['redFocus'];
  const lines = loadoutEffectLines(profile).join(' ');
  assert.match(lines, /红色增伤\+10%/);
  assert.match(lines, /全局增伤\+8%/);
  assert.match(lines, /承伤\+5%/);
  assert.doesNotMatch(lines, /\+18%/);
});

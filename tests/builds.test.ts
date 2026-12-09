import test from 'node:test';
import assert from 'node:assert/strict';
import { BuildItem, TALENT_IDS, availableTalents, buildEffects, canEquip, equip, learnTalent, resetTalents } from '../assets/scripts/core/builds';
import { SaveData, TrialSaveData, clone, freshSave, migrateSave, newRun, validateSave } from '../assets/scripts/core/progression';
import { Game } from '../assets/scripts/core/simulation';
import { noBonuses, rgb } from '../assets/scripts/core/color';
import { RULES, waveConfig } from '../assets/scripts/core/balance';
import { BACKUP_KEY, SAVE_KEY, SaveRepository, StoragePort } from '../assets/scripts/core/save';

function mature(): SaveData {
  const save = freshSave();
  for (const chapter of ['corridor', 'garden'] as const) save.profile.chapters[chapter] = { highestWave: 70, trialClears: 1, clears: 1 };
  save.profile.highestWave = 70; save.profile.clears = 2;
  return save;
}
function clear(game: Game): void { game.run.waveKills = game.killQuota; game.advance(1 / 60); }
function advance(game: Game, seconds: number): void { for (let frame = 0; frame < seconds * 60; frame++) game.advance(1 / 60); }
function enemyInRange(game: Game): void {
  game.enemies = [game.enemies[0]];
  const enemy = game.enemies[0];
  enemy.x = game.player.x + 80; enemy.y = game.player.y; enemy.entering = false; enemy.hp = enemy.maxHp = 1e8; enemy.attackClock = 1000;
}
function incoming(game: Game): void {
  game.projectiles.push({ id: 999, x: game.player.x, y: game.player.y, vx: 0, vy: 0, life: 1, range: Infinity, travelled: 0,
    ally: false, base: 10, ratio: rgb(1), bonuses: noBonuses() });
  game.advance(1 / 60);
}
test('两个装备槽可替换卸下，锁定奖励及重复装备拒绝且不改变存档', () => {
  const empty = freshSave(), before = clone(empty);
  assert.equal(equip(empty.profile, { kind: 'equipment', slot: 0, id: 'rubyLens' }), false);
  assert.deepEqual(empty, before);
  const save = mature();
  assert.equal(equip(save.profile, { kind: 'equipment', slot: 0, id: 'rubyLens' }), true);
  assert.equal(equip(save.profile, { kind: 'equipment', slot: 1, id: 'rubyLens' }), false);
  assert.equal(equip(save.profile, { kind: 'equipment', slot: 1, id: 'ivoryPlating' }), true);
  assert.equal(equip(save.profile, { kind: 'equipment', slot: 0, id: 'echoCore' }), true);
  assert.equal(equip(save.profile, { kind: 'equipment', slot: 1, id: null }), true);
  assert.deepEqual(save.profile.build.equipment, ['echoCore', null]);
  assert.equal(validateSave(save), true);
  assert.equal(canEquip(save.profile, { kind: 'equipment', slot: 2, id: null } as unknown as BuildItem), false);
});
test('符咒同组互斥，不同组可叠加，替换当前槽不会误判互斥', () => {
  const profile = mature().profile;
  assert.equal(equip(profile, { kind: 'charm', slot: 0, id: 'wildfire' }), true);
  assert.equal(equip(profile, { kind: 'charm', slot: 1, id: 'fortune' }), false);
  assert.equal(equip(profile, { kind: 'charm', slot: 0, id: 'fortune' }), true);
  assert.equal(equip(profile, { kind: 'charm', slot: 1, id: 'stillwater' }), true);
  assert.equal(equip(profile, { kind: 'charm', slot: 0, id: 'quickstep' }), false);
  assert.deepEqual(profile.build.charms, ['fortune', 'stillwater']);
});
test('天赋有前置，每章三点总上限六点，洗点扣永久点并只退还实际学习数', () => {
  const save = mature(), profile = save.profile;
  assert.equal(availableTalents(profile), 6);
  assert.equal(learnTalent(profile, 'prismHeart'), false);
  for (const id of ['redFocus', 'coreArmor', 'prismHeart', 'greenTempo', 'skillResonance', 'voidDiscipline'] as const) assert.equal(learnTalent(profile, id), true);
  assert.equal(availableTalents(profile), 0);
  assert.equal(learnTalent(profile, 'blueControl'), false);
  profile.points = 2; const unchanged = clone(profile);
  assert.equal(resetTalents(profile), false); assert.deepEqual(profile, unchanged);
  profile.points = 3; assert.equal(resetTalents(profile), true);
  assert.equal(profile.points, 0); assert.equal(availableTalents(profile), 6);
  assert.deepEqual(profile.build.talents, []);
  assert.equal(resetTalents(profile), false);
  assert.equal(learnTalent(profile, 'blueControl'), true); profile.points = 3;
  assert.equal(resetTalents(profile), true); assert.equal(availableTalents(profile), 6);
});
test('战斗、暂停、商店和保留检查点的大厅都禁止修改构筑', () => {
  const save = mature(), game = new Game(save); game.profile.points = 10;
  game.learnTalent('redFocus'); game.startRun();
  const original = clone(game.profile.build);
  const reject = (): void => {
    assert.equal(game.equipBuild({ kind: 'equipment', slot: 0, id: 'rubyLens' }), false);
    assert.equal(game.learnTalent('blueControl'), false); assert.equal(game.resetTalents(), false);
    assert.deepEqual(game.profile.build, original); assert.equal(game.profile.points, 10);
  };
  reject(); game.pause(); reject(); game.resume(); clear(game); reject(); game.pause(); game.returnToLobby(); reject();
  game.abandon(); assert.equal(game.equipBuild({ kind: 'equipment', slot: 0, id: 'rubyLens' }), true);
  assert.equal(game.resetTalents(), true);
  const restored = new Game(game.getSave());
  assert.equal(restored.profile.build.equipment[0], 'rubyLens'); assert.equal(restored.profile.points, 7);
});
test('纯增伤不改变颜色权重，战技加成作用于真实技能伤害和冷却', () => {
  const base = new Game(mature()), enhanced = new Game(mature());
  enhanced.equipBuild({ kind: 'equipment', slot: 0, id: 'echoCore' });
  enhanced.learnTalent('redFocus');
  enhanced.equipBuild({ kind: 'charm', slot: 0, id: 'echoWard' });
  enhanced.learnTalent('greenTempo'); enhanced.learnTalent('skillResonance'); enhanced.learnTalent('voidDiscipline');
  for (const game of [base, enhanced]) {
    game.startRun(); game.run.skills.bomb = 1; enemyInRange(game);
    assert.equal(game.cast('bomb'), true);
  }
  assert.deepEqual(base.ratio, enhanced.ratio);
  assert.ok(enhanced.stats.dealt > base.stats.dealt * 1.22);
  assert.ok(Math.abs(enhanced.cooldowns.bomb - 2.4) < 1e-9);
  assert.equal(base.cooldowns.bomb, 3);
  assert.equal(enhanced.cast('bomb'), false);
});
test('甲片减伤方向正确，风险符咒增伤同时增加承伤，每波按最大生命回血', () => {
  const baseline = new Game(mature()), armor = new Game(mature()), risk = new Game(mature());
  armor.equipBuild({ kind: 'equipment', slot: 0, id: 'ivoryPlating' });
  risk.equipBuild({ kind: 'charm', slot: 0, id: 'wildfire' });
  for (const game of [baseline, armor, risk]) { game.startRun(); incoming(game); }
  assert.equal(armor.maxHp, 115);
  assert.ok(armor.stats.taken < baseline.stats.taken);
  assert.ok(risk.stats.taken > baseline.stats.taken);
  clear(armor);
  assert.ok(armor.player.hp > 105 && armor.player.hp <= 115);
});
test('移速与攻速效果参与实际移动及普攻，手动方向保持优先', () => {
  const a = new Game(mature()), b = new Game(mature());
  b.equipBuild({ kind: 'charm', slot: 0, id: 'quickstep' });
  b.equipBuild({ kind: 'equipment', slot: 0, id: 'verdantRotor' });
  b.learnTalent('greenTempo');
  for (const game of [a, b]) { game.startRun(); game.setMovement(-1, 0); game.advance(0.1); }
  assert.ok(b.player.x < a.player.x);
  for (const game of [a, b]) { game.setMovement(0, 0); enemyInRange(game); advance(game, 10); }
  assert.ok(b.stats.shots > a.stats.shots);
});
test('蓝色装备与天赋提高真实命中减速，黑曜装备只强化黑化伤害', () => {
  const a = new Game(mature()), b = new Game(mature());
  b.equipBuild({ kind: 'equipment', slot: 0, id: 'sapphirePrism' }); b.learnTalent('blueControl');
  for (const game of [a, b]) { game.profile.attributes.b = 1; game.startRun(); enemyInRange(game); advance(game, 0.2); }
  assert.ok(b.enemies[0].slow.amount > a.enemies[0].slow.amount);
  const c = new Game(mature()); c.profile.attributes.b = 1; c.equipBuild({ kind: 'equipment', slot: 0, id: 'blackSeal' });
  assert.equal(c.bonuses.blackIncrease, 0.15); assert.deepEqual(c.bonuses.colorIncrease, a.bonuses.colorIncrease);
});
test('金币词条应用于击杀奖励并取整，双击技能不会重复掉落', () => {
  const base = new Game(mature()), bonus = new Game(mature());
  bonus.equipBuild({ kind: 'charm', slot: 0, id: 'fortune' });
  bonus.learnTalent('blueControl'); bonus.learnTalent('salvage');
  for (const game of [base, bonus]) {
    game.startRun(); enemyInRange(game); game.enemies[0].hp = 1; game.run.skills.bomb = 1;
    game.cast('bomb'); game.cast('bomb');
  }
  assert.equal(base.run.money, waveConfig(1).reward);
  assert.equal(bonus.run.money, Math.floor(waveConfig(1).reward * 1.4));
  assert.ok(Number.isSafeInteger(bonus.run.money));
});
test('抵抗属性与装备词条叠加不突破声明上限，所有效果保持有限', () => {
  const profile = mature().profile;
  profile.build.equipment = ['echoCore', 'ivoryPlating'];
  profile.build.charms = ['wildfire', 'echoWard'];
  profile.build.talents = ['redFocus', 'coreArmor', 'prismHeart', 'greenTempo', 'skillResonance', 'voidDiscipline'];
  const effects = buildEffects(profile.build);
  assert.ok(effects.damageTaken < 0);
  const game = new Game({ ...mature(), profile }); game.startRun();
  assert.equal(game.maxHp, 135);
  assert.ok(game.skillCooldowns.bomb >= 1.5);
  assert.ok(game.modifiers.attackSpeed > -1);
  assert.equal(validateSave(game.getSave()), true);
  assert.ok(TALENT_IDS.length > availableTalents(mature().profile), '不能学满所有分支，须作取舍');
});

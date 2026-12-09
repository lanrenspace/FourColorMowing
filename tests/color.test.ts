import test from 'node:test';
import assert from 'node:assert/strict';
import { applyBlueSlow, damage, displayColor, enemyResistances, isBlack, newSlow, noBonuses, normalize, projectilePierceCount, reduction, resists, rgb, tickSlow } from '../assets/scripts/core/color';
import { freshSave, newRun, playerRatio } from '../assets/scripts/core/progression';

const close = (actual: number, expected: number): void => assert.ok(Math.abs(actual - expected) < 1e-7, `${actual} != ${expected}`);
test('纯红算例：增伤、增幅及300红抗', () => {
  const bonuses = noBonuses(); bonuses.increase = 0.5; bonuses.amplify = 0.2;
  const defense = resists(); defense.r = 300;
  close(damage(10000, rgb(1, 0, 0), bonuses, defense).amount, 7714.285714285715);
});
test('混色逐色过抗，不能用平均抗性', () => {
  const defense = resists(); defense.r = 350; defense.g = 175;
  close(damage(10000, rgb(0.8, 0.05, 0.15), noBonuses(), defense).amount, 4212.5);
});
test('黑化仍保留红系数，等量走黑抗', () => {
  const bonuses = noBonuses(); bonuses.blackIncrease = 0.5;
  const defense = resists(); defense.k = 350;
  const result = damage(10000, rgb(1, 1, 1), bonuses, defense);
  assert.equal(result.black, true); close(result.amount, 6400);
});
test('黑化保留三色词条，黑专属池与全局区不重复相加', () => {
  const bonuses = noBonuses(); bonuses.increase = 0.1; bonuses.colorIncrease.r = 0.5; bonuses.blackIncrease = 0.6;
  const expected = (100 / 3 * 1.2 * 1.6 + 100 / 3 * 1.1 * 2) * 1.6;
  close(damage(100, rgb(1, 1, 1), bonuses, resists()).amount, expected);
});
test('弹色直接映射 RGB，并仅在实际三色相等时显示黑色', () => {
  assert.deepEqual(displayColor(rgb(5)), [255, 0, 0]);
  assert.deepEqual(displayColor(rgb(1, 0, 1)), [128, 0, 128]);
  assert.deepEqual(displayColor(rgb(3, 0, 1)), [192, 0, 64]);
  assert.deepEqual(displayColor(rgb(2, 2, 2)), [26, 26, 26]);
  assert.equal(isBlack(rgb()), false);
  assert.equal(isBlack(rgb(0.34, 0.33, 0.33)), false);
  assert.equal(isBlack(rgb(10000000000, 10000000000, 10000000001)), false);
});
test('越接近等比穿透越多，只有全黑能额外穿透三个目标', () => {
  for (const [ratio, expected] of [[rgb(3, 0, 1), 0], [rgb(0.4, 0.35, 0.25), 0], [rgb(0.39, 0.33, 0.28), 1], [rgb(0.36, 0.33, 0.31), 2], [rgb(34, 33, 33), 2], [rgb(1, 1, 1), 3]] as const) {
    assert.equal(projectilePierceCount(ratio), expected);
  }
});
test('抗性截断：超过350无收益，负抗不产生未定义增伤', () => {
  close(reduction(999), 0.75); close(reduction(999, true), 0.6); close(reduction(-1), 0);
});
test('普通满抗保留25%对应伤害；显式免疫只挡该色；黑抗保留40%', () => {
  const red = enemyResistances('r', 350, 0), black = enemyResistances('k', 350, 0), bonuses = noBonuses();
  assert.deepEqual(red, { r: 350, g: 0, b: 0, k: 0 });
  assert.deepEqual(black, { r: 350, g: 350, b: 350, k: 350 });
  close(damage(100, rgb(1), bonuses, red).amount, 30);
  close(damage(100, rgb(1), bonuses, red, 'r').amount, 0);
  close(damage(100, rgb(3, 0, 1), bonuses, red, 'r').amount, 25);
  close(damage(100, rgb(1, 1, 1), bonuses, black).amount / damage(100, rgb(1, 1, 1), bonuses, resists()).amount, 0.4);
});
test('初始主色只是零点兜底，实际配比由永久、临时及装备属性决定', () => {
  const { profile } = freshSave(), run = newRun();
  profile.mainColor = 'g';
  assert.deepEqual(playerRatio(profile, run), rgb(0, 1, 0));
  profile.attributes.r = 3; run.attributes.b = 1;
  assert.deepEqual(playerRatio(profile, run), rgb(0.75, 0, 0.25));
  profile.attributes = rgb(1, 1, 1); run.attributes = rgb();
  assert.equal(isBlack(playerRatio(profile, run)), true);
  profile.build.equipment[0] = 'rubyLens';
  assert.deepEqual(playerRatio(profile, run), rgb(0.5, 0.25, 0.25));
  assert.equal(isBlack(playerRatio(profile, run)), false);
  run.attributes = rgb(0, 1, 1);
  assert.equal(isBlack(playerRatio(profile, run)), true);
});
test('蓝减攻速取最高并刷新2秒，黑化不吞效果', () => {
  const slow = newSlow(); applyBlueSlow(slow, 1); tickSlow(slow, 1);
  applyBlueSlow(slow, 0.33); close(slow.amount, 0.25); close(slow.remaining, 2);
  tickSlow(slow, 2); close(slow.amount, 0); applyBlueSlow(slow, 0.33); close(slow.amount, 0.0825);
});
test('拒绝非法颜色权重和基础伤害', () => {
  assert.throws(() => normalize(rgb())); assert.throws(() => normalize(rgb(-1, 1, 1)));
  assert.throws(() => damage(NaN, rgb(1, 0, 0), noBonuses(), resists()));
});

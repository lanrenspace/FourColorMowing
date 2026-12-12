import test from 'node:test';
import assert from 'node:assert/strict';
import { BLACK_RATIO, COLORS, displayColor, isBlack, resists, rgb } from '../assets/scripts/core/color';
import { freshSave, newRun } from '../assets/scripts/core/progression';
import { Game } from '../assets/scripts/core/simulation';
import { RULES, waveKillQuota } from '../assets/scripts/core/balance';

function frame(game: Game, count = 1): void {
  for (let i = 0; i < count; i++) game.advance(RULES.fixedStep);
}
function lineUp(game: Game, offsets: number[]) {
  const template = game.enemies[0];
  game.enemies = offsets.map((x, i) => ({ ...template, id: 1000 + i, x: game.player.x + x, y: game.player.y,
    hp: 10000, radius: 18, attackClock: 99, entering: false, resistance: resists(), slow: { amount: 0, remaining: 0 } })).reverse();
  return [...game.enemies].reverse();
}

test('一发真实普攻按配比着色，依弹道顺序穿透且不重复命中', () => {
  for (const [points, rendered, hits] of [
    [rgb(3, 0, 1), [192, 0, 64], 1], [rgb(4, 3, 3), [102, 77, 77], 2],
    [rgb(34, 33, 33), [87, 84, 84], 3], [rgb(1, 1, 1), [26, 26, 26], 4],
  ] as const) {
    const save = freshSave(); save.profile.attributes = points;
    const game = new Game(save, 41); game.startRun(); game.setAutoAttack(false);
    const enemies = lineUp(game, [65, 68, 130, 170, 220]);
    game.requestAttack(); frame(game);
    assert.deepEqual(displayColor(game.projectiles[0].ratio), rendered);
    assert.equal(game.projectiles[0].pierces, hits - 1);
    frame(game, 25);
    assert.equal(game.stats.shots, 1);
    assert.equal(game.numbers.length, hits);
    const feedback = game.drainEnemyDamageEvents();
    assert.equal(feedback.length, hits);
    assert.ok(feedback.every(hit => hit.amount > 0 && hit.black === (hits === 4) && !hit.isCrit));
    assert.deepEqual(game.drainEnemyDamageEvents(), []);
    assert.deepEqual(enemies.map(e => e.hp < 10000), enemies.map((_, i) => i < hits));
    assert.equal(game.projectiles.length, 0);
  }
});

test('贴身重叠时黑弹沿原面向射出，仍可继续穿透', () => {
  const save = freshSave(); save.profile.attributes = rgb(1, 1, 1);
  const game = new Game(save, 41); game.startRun(); game.setAutoAttack(false);
  const enemies = lineUp(game, [0, 80]);
  game.player.facing = 0;
  game.requestAttack(); frame(game);
  assert.ok(game.projectiles[0].vx > 0);
  assert.ok(game.projectiles[0].travelled > 0);
  assert.equal(game.projectiles[0].pierces, 2);
  frame(game, 10);
  assert.deepEqual(enemies.map(enemy => enemy.hp < 10000), [true, true]);
  assert.equal(game.numbers.length, 2);
});

test('真实换装的颜色属性打破黑化，补点后才恢复', () => {
  const save = freshSave(); save.profile.attributes = rgb(20, 20, 20);
  save.profile.highestWave = 20; save.profile.chapters.corridor.highestWave = 20;
  save.profile.points = 2;
  const game = new Game(save);
  assert.equal(isBlack(game.ratio), true);
  assert.equal(game.equipBuild({kind: 'equipment', slot: 0, id: 'rubyLens'}), true);
  assert.deepEqual(game.colorPoints, rgb(21, 20, 20));
  assert.equal(isBlack(game.ratio), false);
  for (const color of ['g', 'b'] as const) assert.equal(game.upgrade({kind: 'attribute', color}), true);
  assert.deepEqual(game.colorPoints, rgb(21, 21, 21));
  assert.equal(isBlack(game.ratio), true);
});

test('第25波实际刷出的精英对纯同色零伤，补色或黑色可伤害', () => {
  for (const mode of ['pure', 'mixed', 'black'] as const) {
    const save = freshSave();
    save.checkpoint = { ...newRun(), completed: 24, wave: 24,
      waveKills: waveKillQuota(25, 'corridor', 41) - 1 };
    const game = new Game(save, 41);
    assert.equal(game.resumeCheckpoint(), true);
    game.setAutoAttack(false);
    assert.equal(game.enemies.length, 1);
    const [elite] = game.enemies;
    assert.ok(elite.elite && elite.immunity);
    assert.equal(elite.immunity, elite.color);
    const alternate = COLORS.find(c => c !== elite.immunity)!;
    game.run.attributes = mode === 'black' ? rgb(3, 3, 3) : { ...rgb(), [elite.immunity]: 3, [alternate]: mode === 'mixed' ? 1 : 0 };
    elite.x = game.player.x + 85; elite.y = game.player.y;
    const hpBefore = elite.hp;
    game.requestAttack(); frame(game, 12);
    assert.equal(elite.hp < hpBefore, mode !== 'pure');
    assert.equal(game.numbers.length, 1);
    assert.equal(game.numbers[0].black, mode === 'black');
  }
});

test('同色普攻不能伤害免疫精英，补色后可打；战技遵循同样配比', () => {
  const save = freshSave(); save.profile.attributes = rgb(3);
  const game = new Game(save); game.startRun(); game.setAutoAttack(false);
  const [enemy] = lineUp(game, [80]); enemy.immunity = 'r';
  game.requestAttack(); frame(game, 8);
  assert.equal(enemy.hp, 10000);
  assert.equal(game.numbers[0].amount, 0);
  assert.equal(game.stats.dealt, 0);
  assert.deepEqual(game.drainEnemyDamageEvents(), []);
  game.run.attributes.b = 1;
  game.requestAttack(); frame(game, 20);
  assert.ok(enemy.hp < 10000);
  const hpAfterShot = enemy.hp;
  game.run.skills.bomb = 1;
  assert.equal(game.cast('bomb'), true);
  assert.ok(enemy.hp < hpAfterShot);
  assert.deepEqual(game.effects.find(e => e.kind === 'bomb')?.ratio, rgb(0.75, 0, 0.25));
  game.run.attributes.g = 3; game.run.attributes.b = 3;
  game.run.skills.pulse = 1;
  assert.equal(game.cast('pulse'), true);
  assert.equal(game.numbers.at(-1)?.black, true);
  const [shot, bomb, pulse] = game.drainEnemyDamageEvents();
  assert.deepEqual(shot.ratio, rgb(0.75, 0, 0.25));
  assert.deepEqual(bomb.ratio, shot.ratio);
  assert.equal(pulse.black, true);
});

test('正式第15波首领本体为黑色防御、三色抗性等量，扇射按设计稿打出赤晶弹', () => {
  const save = freshSave(); save.checkpoint = { ...newRun(), completed: 14, wave: 14 };
  const game = new Game(save, 41); assert.equal(game.resumeCheckpoint(), true);
  const [boss] = game.enemies;
  assert.equal(boss.color, 'k');
  assert.deepEqual(boss.ratio, BLACK_RATIO);
  assert.ok(boss.resistance.k > 0);
  assert.equal(boss.resistance.r, boss.resistance.g);
  assert.equal(boss.resistance.g, boss.resistance.b);
  boss.entering = false; boss.warning = RULES.fixedStep;
  frame(game);
  const shot = game.projectiles.find(s => !s.ally);
  assert.ok(shot);
  assert.deepEqual(shot.ratio, rgb(1, 0, 0));
  assert.equal(game.projectiles.filter(s => !s.ally).length, 5);
});

test('第70波回廊终响：三色轮换扇射，扇射后下一招为冲锋', () => {
  const save = freshSave(); save.checkpoint = { ...newRun(), completed: 69, wave: 69 };
  const game = new Game(save, 41); assert.equal(game.resumeCheckpoint(), true);
  const [boss] = game.enemies;
  assert.deepEqual(boss.boss?.profile.colors, ['r', 'g', 'b']);
  boss.entering = false; boss.warning = RULES.fixedStep;
  frame(game);
  const shots = game.projectiles.filter(s => !s.ally);
  assert.equal(shots.length, 7);
  assert.deepEqual(shots.slice(0, 3).map(s => s.ratio), [rgb(1, 0, 0), rgb(0, 1, 0), rgb(0, 0, 1)]);
  boss.attackClock = 0; game.player.x = boss.x + 600; game.player.y = boss.y;
  frame(game);
  assert.equal(boss.boss?.pending, 'dash');
  assert.ok(boss.warning > 0);
});

test('第一章首领离玩家过近时跳过扇射，强制冲锋', () => {
  const save = freshSave(); save.checkpoint = { ...newRun(), completed: 14, wave: 14 };
  const game = new Game(save, 41); assert.equal(game.resumeCheckpoint(), true);
  const [boss] = game.enemies;
  boss.entering = false; boss.attackClock = 0; boss.x = game.player.x + 60; boss.y = game.player.y;
  frame(game);
  assert.equal(boss.boss?.pending, 'dash');
});

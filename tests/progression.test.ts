import test from 'node:test';
import assert from 'node:assert/strict';
import { Game, segmentDistanceSquared } from '../assets/scripts/core/simulation';
import { RULES } from '../assets/scripts/core/balance';
import { buyPermanent, buyTemporary, clone, freshSave, newRun, playerBonuses, playerRatio, refreshPrice, shopOffer, validateSave } from '../assets/scripts/core/progression';
import { damage, noBonuses, resists, rgb } from '../assets/scripts/core/color';
test('临时与永久货币、上限分别生效',()=>{
  const save=freshSave(),run=newRun();run.money=100000;
  for(let i=0;i<20;i++)assert.equal(buyTemporary(run,save.profile,{kind:'attribute',color:'r'}),true);
  assert.equal(buyTemporary(run,save.profile,{kind:'attribute',color:'r'}),false);
  save.profile.resistanceLevels.r=13;run.resistanceLevels.r=1;
  assert.equal(shopOffer(run,{kind:'resistance',color:'r'},save.profile).capped,true);
  save.profile.points=5;assert.equal(buyPermanent(save.profile,{kind:'skill',skill:'bomb'}),true);
  assert.equal(save.profile.points,2);assert.equal(save.profile.skills.bomb,1);
});
test('商店只在战斗中主动打开，购买只能选所展示槽位',()=>{
  const game=new Game(freshSave(),41);game.startRun();game.run.money=100;
  assert.equal(game.buy(0),false);assert.equal(game.openShop(),true);
  const cards=clone(game.run.stock!.cards);assert.equal(cards.length,3);
  assert.equal(game.buy(3),false);assert.equal(game.buy(0),true);
  assert.equal(game.run.stock!.cards[0],null);
  assert.equal(game.buy(0),false);
  assert.equal(game.closeShop(),true);assert.equal(game.phase,'battle');
  assert.equal(game.upgrade({kind:'attribute',color:'r'}),false);
});
test('暂停冻结时间并清除移动',()=>{
  const game=new Game();game.startRun();game.setMovement(1,0);game.advance(1/60);
  const x=game.player.x,time=game.totalSeconds;
  game.pause();game.advance(300);assert.equal(game.totalSeconds,time);assert.equal(game.player.x,x);
  game.resume();game.advance(1/60);assert.ok(Math.abs(game.player.x-x)<5);
  game.advance(300);assert.ok(game.totalSeconds-time<0.12);
});
test('检查点排除战斗中拾取的钱，恢复同波并保留商店',()=>{
  const game=new Game(freshSave(),73);game.startRun();game.run.money=80;game.openShop();
  const cards=clone(game.run.stock!.cards);assert.equal(game.buy(0),true);
  const saved=game.getSave();assert.equal(validateSave(saved),true);
  game.closeShop();game.run.money+=100;game.advance(1/60);
  const restored=new Game(game.getSave());assert.equal(restored.phase,'lobby');
  assert.equal(restored.run.money,saved.checkpoint!.money);
  assert.deepEqual(restored.run.stock!.cards,saved.checkpoint!.stock!.cards);
  assert.equal(restored.resumeCheckpoint(),true);assert.equal(restored.run.wave,1);
});
test('商店刷新递增到28金币，合上保留货架，清波后重置', () => {
  const save = freshSave();
  save.profile.attributes.r = 500;
  save.checkpoint = { ...newRun(), money: 200 };
  const game = new Game(save, 41);
  assert.equal(game.resumeCheckpoint(), true);
  assert.equal(game.openShop(), true);
  for (const price of [8, 12, 16, 20, 24, 28, 28]) {
    const balance = game.run.money;
    assert.equal(refreshPrice(game.run.stock!), price);
    assert.equal(game.refreshShop(), balance >= price);
    assert.equal(game.run.money, balance - price);
    const cards = game.run.stock!.cards;
    assert.equal(new Set(cards).size, 3);
    game.closeShop();
    game.openShop();
    assert.deepEqual(game.run.stock!.cards, cards);
  }
  const stock = clone(game.run.stock!);
  game.closeShop();
  const quota = game.killQuota;
  for (let frame = 0; frame < 60 * 30 && game.run.completed === 0; frame++) game.advance(RULES.fixedStep);
  assert.equal(game.run.wave, 2);
  assert.equal(game.lastWave?.kills, quota);
  assert.equal(game.run.waveKills, 0);
  assert.equal(refreshPrice(game.run.stock!), 8);
  assert.notEqual(game.run.stock!.rng, stock.rng);
  assert.deepEqual(game.getSave().checkpoint!.stock, game.run.stock);
});
test('中途交易随金币保存击杀数，恢复后只补足剩余配额', () => {
  const save = freshSave();
  save.profile.attributes.r = 500;
  const game = new Game(save, 41);
  game.startRun();
  const quota = game.killQuota;
  for (let frame = 0; frame < 60 * 15 && game.run.money < 9; frame++) game.advance(RULES.fixedStep);
  assert.ok(game.run.waveKills > 0 && game.run.waveKills < quota);
  game.openShop();
  assert.equal(game.refreshShop(), true);
  const checkpoint = game.getSave();
  assert.equal(validateSave(checkpoint), true);
  const restored = new Game(checkpoint);
  restored.resumeCheckpoint();
  assert.equal(restored.run.wave, 1);
  assert.equal(restored.run.waveKills, game.run.waveKills);
  assert.equal(restored.run.money, game.run.money);
  assert.deepEqual(restored.run.stock, game.run.stock);
  assert.equal(restored.player.hp, game.player.hp);
  assert.equal(restored.player.x, game.player.x);
  restored.openShop();
  assert.equal(restored.refreshShop(), false);
  const expected = restored.run.money + (quota - restored.run.waveKills) * 3;
  restored.closeShop();
  for (let frame = 0; frame < 60 * 30 && restored.run.completed === 0; frame++) restored.advance(RULES.fixedStep);
  assert.equal(restored.run.wave, 2);
  assert.equal(restored.run.money, expected);
});
test('死亡清除临时成长且不重复发永久点',()=>{
  const save=freshSave();save.profile.points=7;save.profile.attributes.r=5;
  const game=new Game(save);game.startRun();game.player.hp=0.01;
  game.projectiles.push({id:999,x:game.player.x,y:game.player.y,vx:0,vy:0,life:1,range:Infinity,travelled:0,ally:false,
    base:1000,ratio:rgb(1),bonuses:noBonuses()});
  game.advance(RULES.fixedStep);assert.equal(game.phase,'dead');
  assert.equal(game.profile.points,7);assert.equal(game.profile.attributes.r,5);
  assert.equal(game.run.money,0);assert.equal(game.getSave().checkpoint,null);
});
test('永久红色成长影响真实伤害，模拟按种子确定',()=>{
  const before=freshSave(),after=freshSave();after.profile.points=5;
  for(let i=0;i<5;i++)buyPermanent(after.profile,{kind:'attribute',color:'r'});
  const run=newRun();
  const d1=damage(42,playerRatio(before.profile,run),playerBonuses(before.profile,run),resists()).amount;
  const d2=damage(42,playerRatio(after.profile,run),playerBonuses(after.profile,run),resists()).amount;
  assert.ok(d2>d1*1.2);
  const a=new Game(freshSave(),123),b=new Game(freshSave(),123);a.startRun();b.startRun();
  for(let i=0;i<120;i++){a.setMovement(1,0);b.setMovement(1,0);a.advance(1/60);b.advance(1/60);}
  assert.deepEqual(a.snapshot(),b.snapshot());
});
test('存档和碰撞验证边界',()=>{
  const save=freshSave();assert.equal(validateSave(save),true);
  save.profile.points=NaN;assert.equal(validateSave(save),false);
  assert.equal(segmentDistanceSquared({x:50,y:0},{x:0,y:0},{x:100,y:0}),0);
});

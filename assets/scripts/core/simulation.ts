import { ChapterId, CHAPTERS, TRIAL_WAVES, isChapterId } from './chapters';
import { BOSS_MIN_SAFE_DISTANCE, CorridorBoss, EnemyKind, RULES, SINGLE, SKILLS, SkillKey, bossVolleyOffsets, corridorBoss, waveConfig, waveKillQuota } from './balance';
import { BLACK_RATIO, Bonuses, COLORS, ColorKey, DamageColor, RGB, Resistances, SlowState, applyBlueSlow, clamp, damage, enemyResistances, isBlack, newSlow, noBonuses, projectilePierceCount, tickSlow } from './color';
import { BuildItem, CHARM_IDS, CHARMS, EQUIPMENT_IDS, EQUIPMENT, TALENT_MILESTONES, TalentId, buildEffects, equip, learnTalent, newBuild, resetTalents } from './builds';
import { SAVE_VERSION, PermanentItem, Profile, Run, SaveData, ShopItemId, ShopStock, SHOP_ITEMS, SHOP_ITEM_IDS, SHOP_SLOTS, MAX_SHOP_PRICE_STEPS, buyPermanent, buyTemporary, chapterUnlocked, clone, freshSave, newRun, playerBonuses, playerColorPoints, playerRatio, playerResistance, refreshPrice, shopOffer } from './progression';

import type { EquipmentId } from './builds';
import { gearStars, enhanceGear, grantGearRewards } from './gear';

function equippedStars(profile: Profile) {
  const stars = (id: EquipmentId) => profile.build.equipment.includes(id) ? gearStars(profile,id) : 0;
  return { red:stars('rubyLens'), green:stars('verdantRotor'), blue:stars('sapphirePrism'), white:stars('ivoryPlating'), black:stars('blackSeal'), echo:stars('echoCore') };
}
interface TimedBurst extends Point { at:number; kind:SkillKey; base:number; ratio:RGB; radius:number; repeats:number }

export type Phase = 'lobby' | 'battle' | 'shop' | 'paused' | 'dead' | 'victory';
export interface Point { x: number; y: number }
export interface Player extends Point { hp: number; facing: number; slow: SlowState; attackRange: number; hitTime: number; recoil: number }
export interface Enemy extends Point {
  marks?: number; frozen?: number; frostHits?: number; meltReady?: number; burnTicks?: number; nextBurn?: number;
  id: number; hp: number; maxHp: number; radius: number; color: DamageColor; ratio: RGB; resistance: Resistances;
  immunity?: ColorKey;
  entering: boolean; kind: EnemyKind; attackStep: number; elite: boolean; slow: SlowState; attackClock: number; warning: number;
  chargeTime: number; chargeX: number; chargeY: number; contactClock: number; baseDamage: number; hitTime: number; recoil: number;
  /** 第一章首领状态机：巡航 → 扇形预警 → 扇射 → 冲锋预警 → 直线冲锋（可连冲），扇射与冲锋交替。 */
  boss?: BossBrain;
}
// Offsets are relative to the initial lock, shared by the warning and the volley.
function corridorPattern(wave: number, rage: boolean) {
  const arc = (n:number, step:number, center=0) => Array.from({length:n}, (_,i) => center+(i-(n-1)/2)*step);
  const ring = (shift:number) => Array.from({length:12}, (_,i) => i*30+shift);
  const plan = (name:string, rows:number[][]) => ({name, beats:rows.map(row => row.map(a => a*Math.PI/180))});
  switch (wave) {
    case 15: return plan('赤焰回声', [arc(3,14), rage ? arc(4,14) : [0]]);
    case 20: return plan('翠翼合围', [[-54,-34,-18,18,34,54], arc(3,14), ...(rage ? [[-22,22]] : [])]);
    case 30: return plan('冰棱扫掠', (rage ? [-42,-14,14,42] : [-36,0,36]).map(a => arc(3,12,a)));
    case 40: return plan('双色交织', [arc(5,24), arc(6,24), ...(rage ? [arc(5,24)] : [])]);
    case 50: return plan('潮汐星环', [ring(0), ring(15), ...(rage ? [arc(3,18)] : [])]);
    case 60: return plan('暗蚀缺口', [ring(0).slice(1), ring(30).slice(1), ...(rage ? [ring(60).slice(1)] : [])]);
    default: return plan('三相轮转', [arc(5,18), [-60,-36,-15,15,36,60], ring(0), ...(rage ? [ring(15)] : [])]);
  }
}
export interface BossBrain {
  special?: ReturnType<typeof corridorPattern>;
  beat?: number;
  cycles?: number;
  dashVelocity?: number;
  profile: CorridorBoss;
  /** 当前或下一次预警对应的招式。 */
  pending: 'fan' | 'dash';
  nextDash: boolean;
  dashesLeft: number;
  warnTotal: number;
  /** attackClock 降到此值以下才开始巡航移动；之上的部分是招式后摇。 */
  idle: number;
}
const bossRatio = (c: DamageColor): RGB => c === 'k' ? BLACK_RATIO : SINGLE[c];
export interface Projectile extends Point {
  pursuit?: boolean;
  id: number; vx: number; vy: number; life: number; range: number; travelled: number; ally: boolean; base: number; ratio: RGB; bonuses: Bonuses;
  pierces?: number; hitIds?: Set<number>;
}
export interface Effect extends Point { kind: 'hit' | 'bomb' | 'pulse' | 'shot' | 'hurt' | 'shatter'; radius: number; ratio: RGB; life: number; duration: number }
export interface FloatingDamage extends Point { amount: number; ratio: RGB; black: boolean; life: number; pooled: boolean }
export interface EnemyDamageEvent extends Point { amount: number; ratio: RGB; black: boolean; isCrit: boolean }
export interface GoldDrop extends Point { elite: boolean }
export interface BattleFeedbackEvent { kind: 'hit' | 'heal'; currentHp: number; maxHp: number; heavy: boolean }

export type AudioCue = 'playerShot' | 'enemyShot' | 'hit' | 'playerHit' | 'skillBomb' | 'skillPulse' | 'waveStart' | 'waveClear' | 'purchase' | 'rebirth' | 'death' | 'victory';

export class SeededRandom {
  constructor(public seed = 73419) {}
  next(): number {
    this.seed = (this.seed + 0x6D2B79F5) | 0;
    let t = Math.imul(this.seed ^ this.seed >>> 15, 1 | this.seed);
    t ^= t + Math.imul(t ^ t >>> 7, 61 | t);
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  }
}
export function segmentDistanceSquared(p: Point, a: Point, b: Point): number {
  const dx = b.x - a.x, dy = b.y - a.y;
  const t = clamp(((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy || 1), 0, 1);
  return (p.x - a.x - t * dx) ** 2 + (p.y - a.y - t * dy) ** 2;
}
/** First circle contact along the swept segment, or Infinity for a miss. */
function hitTimeOnSegment(p: Point, a: Point, b: Point, radius: number): number {
  const dx = b.x - a.x, dy = b.y - a.y, x = a.x - p.x, y = a.y - p.y;
  const outside = x * x + y * y - radius * radius;
  if (outside <= 0) return 0;
  const lengthSquared = dx * dx + dy * dy, dot = x * dx + y * dy;
  const discriminant = dot * dot - lengthSquared * outside;
  if (lengthSquared === 0 || dot >= 0 || discriminant < 0) return Infinity;
  const t = (-dot - Math.sqrt(discriminant)) / lengthSquared;
  return t <= 1 ? t : Infinity;
}
export const VIEW_CENTER: Readonly<Point> = { x: 640, y: 370 };
const ENTRY_MARGIN = 128;
const PROJECTILE_MARGIN = 2500;
const LIVE_ENEMY_LIMIT = 12;
const distanceSquared = (a: Point, b: Point): number => (a.x - b.x) ** 2 + (a.y - b.y) ** 2;

/** Simulation owns all game state. Rendering and platform APIs never participate in damage or rewards. */
export class Game {
  private stars: ReturnType<typeof equippedStars>;
  private gearRng = new SeededRandom();
  private bursts: TimedBurst[] = [];
  private nextShield = 10;
  private nextRift = 6;
  private redTarget = -1;
  private redHits = 0;
  private shotsFired = 0;
  private casts = 0;
  private lastShot = -Infinity;
  private rotorStacks = 0;
  resonance?: Point & { at:number; mode:'burst'|'ward'|'surge'|'frost'|'void' };
  private signalPair(p:Point, mode:NonNullable<Game['resonance']>['mode']):void {
    // Only the visual cue is rate-limited. A volley can hit several enemies at once.
    if(this.resonance && this.totalSeconds-this.resonance.at<.48)return;
    this.resonance={x:p.x,y:p.y,at:this.totalSeconds,mode};
  }
  gearShield = 0;
  gearOverdrive = 0;
  upgradeGear(id: EquipmentId): boolean {
    if (this.phase !== 'lobby' || this.hasCheckpoint || !enhanceGear(this.profile,id)) return false;
    this.stars = equippedStars(this.profile);
    this.activeBuild = buildEffects(this.profile.build);
    this.cue('purchase');
    this.revision++;
    return true;
  }
  profile: Profile;
  run: Run;
  phase: Phase;
  player: Player = { ...VIEW_CENTER, hp: RULES.playerHp, facing: Math.PI / 2, slow: newSlow(), attackRange: RULES.playerAttackRange, hitTime: 0, recoil: 0 };
  enemies: Enemy[] = [];
  projectiles: Projectile[] = [];
  effects: Effect[] = [];
  numbers: FloatingDamage[] = [];
  cooldowns: Record<SkillKey, number> = { bomb: 0, pulse: 0 };
  revision = 0;
  lastReward = 0;
  lastFirstClearBonus = 0;
  lastChapter: ChapterId = 'corridor';
  lastMilestones: string[] = [];
  private activeBuild = buildEffects(newBuild());
  waveSeconds = 0;
  totalSeconds = 0;
  stats = { dealt: 0, taken: 0, shots: 0, skills: 0, kills: 0, spent: 0 };
  lastWave: { wave: number; seconds: number; coins: number; hp: number; dealt: number; taken: number; shots: number; skills: number; kills: number } | null = null;
  private waveStartMoney = 0;
  private cueQueue: AudioCue[] = [];
  private enemyDamageEvents: EnemyDamageEvent[] = [];
  drainEnemyDamageEvents(): EnemyDamageEvent[] {
    const events = this.enemyDamageEvents;
    this.enemyDamageEvents = [];
    return events;
  }
  private goldDrops: GoldDrop[] = [];
  private battleFeedbackEvents: BattleFeedbackEvent[] = [];
  drainGoldDrops(): GoldDrop[] {
    if (!this.goldDrops.length) return this.goldDrops;
    const drops = this.goldDrops;
    this.goldDrops = [];
    return drops;
  }
  drainBattleFeedbackEvents(): BattleFeedbackEvent[] {
    if (!this.battleFeedbackEvents.length) return this.battleFeedbackEvents;
    const events = this.battleFeedbackEvents;
    this.battleFeedbackEvents = [];
    return events;
  }
  get hasCheckpoint(): boolean { return this.checkpoint !== null; }
  drainAudioCues(): AudioCue[] { const cues = this.cueQueue; this.cueQueue = []; return cues; }
  private cue(value: AudioCue): void { if (this.cueQueue.length < 96) this.cueQueue.push(value); }
  private checkpoint: Run | null;
  private movement: Point = { x: 0, y: 0 };
  private accumulator = 0;
  private attackClock = 0;
  /** Session-only control preference; never changes save schema or player growth. */
  autoAttack = true;
  private attackHeld = false;
  private attackTouch = false;
  private attackDragAngle: number | null = null;
  private attackRequest = 0;
  private sequence = 0;
  private waveSeed: SeededRandom;
  private config = waveConfig(1);
  private waveTarget = 0;
  private spawnClock = 0;
  private spawned = 0;
  private viewportHalfWidth: number = RULES.width / 2;
  private viewportHalfHeight: number = RULES.height / 2 + 10;
  private readonly initialSeed: number | undefined;

  constructor(save: SaveData = freshSave(), seed?: number) {
    this.profile = clone(save.profile);
    this.checkpoint = clone(save.checkpoint);
    this.run = clone(save.checkpoint ?? newRun(this.profile.selectedChapter));
    this.lastChapter = this.run.chapter;
    this.phase = 'lobby';
    this.stars = equippedStars(this.profile);
    this.activeBuild = buildEffects(this.profile.build);
    this.initialSeed = seed;
    this.waveSeed = new SeededRandom(seed);
  }
  get colorPoints(): RGB { return playerColorPoints(this.profile, this.run, this.activeBuild.colorWeight); }
  get ratio(): RGB { return playerRatio(this.profile, this.run, this.activeBuild.colorWeight); }
  get modifiers() { return this.activeBuild; }
  get maxHp(): number { return RULES.playerHp + this.modifiers.maxHp; }
  get skillCooldowns(): Record<SkillKey, number> {
    const factor = Math.max(0.5, 1 - this.modifiers.cooldownReduction - (this.stars.echo ? .1 : 0));
    return { bomb: SKILLS.bomb.cooldown * factor, pulse: SKILLS.pulse.cooldown * factor };
  }
  get bonuses(): Bonuses {
    const bonuses = playerBonuses(this.profile, this.run), effects = this.modifiers;
    bonuses.increase += effects.increase;
    bonuses.blackIncrease += effects.blackIncrease;
    for (const c of COLORS) bonuses.colorIncrease[c] += effects.colorIncrease[c];
    return bonuses;
  }
  get resistance(): Resistances { return playerResistance(this.profile, this.run); }
  get chapter() { return CHAPTERS[this.run.chapter]; }
  get killQuota(): number { return this.waveTarget; }
  get canRebirth(): boolean { return (this.phase === 'shop' || this.phase === 'paused') && this.run.completed >= RULES.rebirthWave; }
  setViewport(halfWidth: number, halfHeight: number): void {
    if (Number.isFinite(halfWidth) && halfWidth > 0) this.viewportHalfWidth = halfWidth;
    if (Number.isFinite(halfHeight) && halfHeight > 0) this.viewportHalfHeight = halfHeight + Math.abs(VIEW_CENTER.y - RULES.height / 2);
  }
  getSave(): SaveData { return { version: SAVE_VERSION, profile: clone(this.profile), checkpoint: clone(this.checkpoint) }; }
  snapshot(): object {
    return { phase: this.phase, chapter: this.run.chapter, wave: this.run.wave, completed: this.run.completed, money: this.run.money,
      waveKills: this.run.waveKills, quota: this.killQuota, stock: this.run.stock?.cards,
      points: this.profile.points, hp: this.player.hp, x: this.player.x, y: this.player.y, ratio: this.ratio,
      black: isBlack(this.ratio), enemies: this.enemies.map(e => ({ id: e.id, x: e.x, y: e.y, hp: e.hp, color: e.color, kind: e.kind })),
      shots: this.projectiles.length, autoAttack: this.autoAttack, attackHeld: this.attackHeld || this.attackTouch, fired: this.stats.shots,
      cooldowns: { ...this.cooldowns }, waveSeconds: this.waveSeconds };
  }
  chooseMainColor(color: ColorKey): boolean {
    if (this.phase !== 'lobby' || this.hasCheckpoint || !COLORS.includes(color)) return false;
    this.profile.mainColor = color;
    this.revision++;
    return true;
  }
  chooseChapter(chapter: ChapterId): boolean {
    if (this.phase !== 'lobby' || this.hasCheckpoint || !isChapterId(chapter) || !chapterUnlocked(this.profile, chapter)) return false;
    if (this.profile.selectedChapter === chapter) return true;
    this.profile.selectedChapter = chapter;
    this.run = newRun(chapter);
    this.revision++;
    return true;
  }
  equipBuild(item: BuildItem): boolean {
    if (this.phase !== 'lobby' || this.hasCheckpoint || !equip(this.profile, item)) return false;
    this.stars = equippedStars(this.profile);
    this.activeBuild = buildEffects(this.profile.build); this.revision++; return true;
  }
  learnTalent(id: TalentId): boolean {
    if (this.phase !== 'lobby' || this.hasCheckpoint || !learnTalent(this.profile, id)) return false;
    this.activeBuild = buildEffects(this.profile.build); this.revision++; return true;
  }
  resetTalents(): boolean {
    if (this.phase !== 'lobby' || this.hasCheckpoint || !resetTalents(this.profile)) return false;
    this.activeBuild = buildEffects(this.profile.build); this.revision++; return true;
  }
  startRun(): boolean {
    if (!['lobby', 'dead', 'victory'].includes(this.phase) || this.checkpoint !== null || !chapterUnlocked(this.profile, this.profile.selectedChapter)) return false;
    this.run = newRun(this.profile.selectedChapter);
    this.lastReward = 0;
    this.lastFirstClearBonus = 0;
    this.lastChapter = this.run.chapter;
    this.lastWave = null;
    this.lastMilestones = [];
    this.enterRun();
    return true;
  }
  private enterRun(): void {
    this.stars = equippedStars(this.profile);
    this.activeBuild = buildEffects(this.profile.build);
    this.clearCombat();
    this.battleFeedbackEvents = [];
    if (this.run.seed === null) {
      this.run.seed = (this.initialSeed ?? Math.floor(Math.random() * 0x100000000)) >>> 0;
      this.run.stock = this.rollStock(this.run.seed ^ 0x76b5124d, 0);
    }
    const snapshot = this.run.resume;
    this.player = { x: snapshot?.x ?? VIEW_CENTER.x, y: snapshot?.y ?? VIEW_CENTER.y, hp: snapshot?.hp ?? this.maxHp,
      facing: Math.PI / 2, slow: newSlow(), attackRange: RULES.playerAttackRange, hitTime: 0, recoil: 0 };
    this.cooldowns = snapshot ? { ...snapshot.cooldowns } : { bomb: 0, pulse: 0 };
    this.totalSeconds = 0;
    this.beginWave();
  }
  private beginWave(): void {
    this.run.wave = this.run.completed + 1;
    this.config = waveConfig(this.run.wave, this.run.chapter);
    this.waveTarget = waveKillQuota(this.run.wave, this.run.chapter, this.run.seed ?? 0);
    this.waveSeed.seed = (this.run.seed ?? 0) ^ Math.imul(this.run.wave, 0x9e3779b1);
    this.resonance=undefined;
    this.gearRng.seed = this.waveSeed.seed ^ 0x835219;
    this.bursts = [];
    this.redHits = 0;
    this.phase = 'battle';
    this.cue('waveStart');
    this.attackClock = 0;
    this.waveSeconds = 0;
    this.stats = { dealt: 0, taken: 0, shots: 0, skills: 0, kills: this.run.waveKills, spent: 0 };
    this.waveStartMoney = this.run.money;
    this.spawned = this.run.waveKills;
    this.spawnClock = 0;
    this.capturePlayer();
    this.spawnIncoming();
    this.syncCheckpoint();
  }
  openShop(): boolean {
    if (this.phase !== 'battle') return false;
    this.setMovement(0, 0);
    this.clearAttackInput();
    this.accumulator = 0;
    this.phase = 'shop';
    return true;
  }
  closeShop(): boolean {
    if (this.phase !== 'shop') return false;
    this.phase = 'battle';
    return true;
  }
  private rollStock(seed: number, refreshes: number): ShopStock {
    const rng = new SeededRandom(seed);
    const available = SHOP_ITEM_IDS.filter(id => !shopOffer(this.run, SHOP_ITEMS[id], this.profile).capped);
    const cards = Array.from({ length: SHOP_SLOTS }, () => {
      if (available.length === 0) return null;
      return available.splice(Math.floor(rng.next() * available.length), 1)[0];
    });
    return { cards, rng: rng.seed >>> 0, refreshes };
  }
  buy(slot: number): boolean {
    const stock = this.run.stock;
    if (this.phase !== 'shop' || !stock || !Number.isInteger(slot) || slot < 0 || slot >= SHOP_SLOTS) return false;
    const id: ShopItemId | null = stock.cards[slot];
    const before = this.run.money;
    if (id === null || !buyTemporary(this.run, this.profile, SHOP_ITEMS[id])) return false;
    this.run.stock = { ...stock, cards: stock.cards.map((card, index) => index === slot ? null : card) };
    this.stats.spent += before - this.run.money;
    this.saveShopProgress();
    this.cue('purchase');
    return true;
  }
  get canRefreshShop(): boolean {
    return this.phase === 'shop' && this.run.stock !== null && this.run.money >= refreshPrice(this.run.stock)
      && SHOP_ITEM_IDS.some(id => !shopOffer(this.run, SHOP_ITEMS[id], this.profile).capped);
  }
  refreshShop(): boolean {
    const stock = this.run.stock;
    if (!stock || !this.canRefreshShop) return false;
    const price = refreshPrice(stock);
    this.run.money -= price;
    this.stats.spent += price;
    this.run.stock = this.rollStock(stock.rng, Math.min(stock.refreshes + 1, MAX_SHOP_PRICE_STEPS));
    this.saveShopProgress();
    this.cue('purchase');
    return true;
  }
  upgrade(item: PermanentItem): boolean {
    if (this.phase !== 'lobby' || this.hasCheckpoint || !buyPermanent(this.profile, item)) return false;
    this.revision++;
    return true;
  }
  rebirth(): number {
    if (!this.canRebirth) return 0;
    const reward = this.run.completed;
    this.profile.points += reward;
    this.profile.rebirths++;
    this.cue('rebirth');
    this.finishRun('lobby', reward);
    return reward;
  }
  resumeCheckpoint(): boolean {
    if (this.phase !== 'lobby' || !this.checkpoint) return false;
    this.run = clone(this.checkpoint);
    this.enterRun();
    return true;
  }
  returnToLobby(): boolean {
    if (this.phase === 'shop' || this.phase === 'paused') {
      this.run = clone(this.checkpoint ?? newRun(this.profile.selectedChapter));
      this.phase = 'lobby';
      this.clearCombat();
      return true;
    }
    if (!['dead', 'victory'].includes(this.phase)) return false;
    this.phase = 'lobby';
    this.revision++;
    return true;
  }
  abandon(): boolean {
    if (!['shop', 'paused'].includes(this.phase) && !(this.phase === 'lobby' && this.hasCheckpoint)) return false;
    this.finishRun('lobby', 0);
    return true;
  }
  pause(): boolean {
    this.setMovement(0, 0);
    this.clearAttackInput();
    this.accumulator = 0;
    if (this.phase !== 'battle') return false;
    this.phase = 'paused';
    return true;
  }
  resume(): boolean {
    if (this.phase !== 'paused') return false;
    this.phase = 'battle';
    this.accumulator = 0;
    this.setMovement(0, 0);
    return true;
  }
  setAutoAttack(enabled: boolean): void {
    this.autoAttack = enabled;
    this.clearAttackInput();
  }
  get basicAttackTarget(): Enemy | null {
    const target = this.nearestEnemy(this.player);
    return target && distanceSquared(target, this.player) <= this.player.attackRange ** 2 ? target : null;
  }
  get manualAimAngle(): number | null {
    if (!this.attackTouch) return null;
    if (this.attackDragAngle !== null) return this.attackDragAngle;
    const target = this.basicAttackTarget;
    return target && distanceSquared(target, this.player) > 0
      ? Math.atan2(target.y - this.player.y, target.x - this.player.x)
      : this.player.facing;
  }
  setAttackHeld(held: boolean): void { this.attackHeld = held && this.phase === 'battle'; }
  setAttackTouch(held: boolean, angle: number | null = null): void {
    this.attackTouch = held && this.phase === 'battle';
    this.attackDragAngle = this.attackTouch && angle !== null && Number.isFinite(angle) ? angle : null;
    // A drag replaces the tap queued on touch-down.
    if (this.attackDragAngle !== null) this.attackRequest = 0;
  }
  requestAttack(): void {
    if (this.phase === 'battle') this.attackRequest = Math.max(RULES.fixedStep * 2, this.attackClock + RULES.fixedStep * 2);
  }
  clearAttackInput(): void {
    this.setAttackTouch(false);
    this.attackHeld = false;
    this.attackRequest = 0;
  }
  setMovement(x: number, y: number): void {
    if (!Number.isFinite(x) || !Number.isFinite(y) || this.phase !== 'battle') { this.movement = { x: 0, y: 0 }; return; }
    const length = Math.max(1, Math.hypot(x, y));
    this.movement = { x: x / length, y: y / length };
  }
  advance(seconds: number): void {
    if (this.phase !== 'battle' || !Number.isFinite(seconds) || seconds <= 0) { this.accumulator = 0; return; }
    // Drop long foreground gaps rather than fast-forwarding damage after a phone interruption.
    this.accumulator += Math.min(seconds, 0.1);
    let iterations = 0;
    while (this.accumulator + 1e-10 >= RULES.fixedStep && this.phase === 'battle' && iterations++ < 6) {
      this.accumulator -= RULES.fixedStep;
      this.step(RULES.fixedStep);
    }
    if (this.phase !== 'battle') this.accumulator = 0;
  }
  cast(key: SkillKey): boolean {
    if (this.phase !== 'battle' || this.run.skills[key] <= 0 || this.cooldowns[key] > 0) return false;
    if (!this.executeSkill(key, false)) return false;
    this.cooldowns[key] = this.skillCooldowns[key];
    this.stats.skills++;
    if (this.stars.echo === 3 && ++this.casts % 3 === 0) {
      const other = key === 'bomb' ? 'pulse' : 'bomb';
      if (this.run.skills[other]) this.executeSkill(other, true);
    }
    this.removeDeadAndCheckClear();
    return true;
  }
  private executeSkill(key: SkillKey, free: boolean): boolean {
    const level = this.run.skills[key], permanent = this.profile.skills[key];
    const radius = key === 'bomb' ? 115 + level * 12 + permanent * 4 : SKILLS.pulse.range + (level - 1) * 14 + permanent * 4;
    const target = this.nearestEnemyInRange(this.player, key === 'bomb' ? SKILLS.bomb.range : radius);
    if (!target && !free) return false;
    const ratio = this.ratio;
    const base = SKILLS[key].baseDamage * (1 + 0.28 * (level - 1)) * (1 + permanent * 0.12) * (1 + this.modifiers.skillDamage);
    const origin = key === 'bomb' && target ? target : this.player;
    const {x,y} = origin, s = this.stars;
    this.cue(key === 'bomb' ? 'skillBomb' : 'skillPulse');
    this.addEffect({ x,y,kind:key,radius,ratio,life:.55,duration:.55 });
    for (const e of this.enemies) {
      if (e.hp <= 0 || distanceSquared(e,origin) > (radius+e.radius)**2) continue;
      const marks = s.black && s.echo ? e.marks ?? 0 : 0;
      const before = e.hp;
      this.hitEnemy(e,base*(1+.2*marks),ratio,this.bonuses);
      if (e.hp < before) {
        if (marks) { e.marks = 0; this.signalPair(e,'void'); }
        if (s.blue && s.echo) { this.freeze(e); this.signalPair(e,'frost'); }
      }
    }
    if(s.echo && s.white && this.gearShield<this.maxHp*.3)this.signalPair(this.player,'ward');
    if(s.echo && s.red && key==='bomb')this.signalPair(origin,'burst');
    if (s.echo && s.white) this.restoreShield(.08);
    if (s.echo >= 2) this.bursts.push({x,y,kind:key,radius,ratio,base:base*.4,at:this.totalSeconds+.45,repeats:1});
    if (s.echo && s.red && key==='bomb') this.bursts.push({x,y,kind:key,radius:radius*.7,ratio,base:base*.35,at:this.totalSeconds+.2,repeats:1});
    return true;
  }
  // Secondary damage never emits a primary hit or cast event.
  private burst(origin: Point, radius: number, base: number, ratio: RGB, kind: SkillKey, after?: (e:Enemy)=>void): void {
    this.addEffect({x:origin.x,y:origin.y,radius,ratio,kind,life:.32,duration:.32});
    for (const e of this.enemies) {
      if (e.hp<=0 || distanceSquared(e,origin)>(radius+e.radius)**2) continue;
      if (base>0) this.hitEnemy(e,base,ratio,this.bonuses);
      if (e.hp>0) after?.(e);
    }
  }
  private freeze(e:Enemy):void {
    e.frozen=1;
    applyBlueSlow(e.slow,1,1+this.modifiers.blueSlow);
  }
  private ignite(e:Enemy):void {
    if(!e.burnTicks)e.nextBurn=this.totalSeconds+.5;
    e.burnTicks=6;
  }
  private mark(e:Enemy,n:number):void {
    e.marks=Math.min(5,(e.marks??0)+n);
    if(e.marks===5 && this.stars.black>=2){
      e.marks=0;
      this.burst(e,82,RULES.baseDamage*1.2,BLACK_RATIO,'bomb');
    }
  }
  private restoreShield(fraction:number):void {
    this.gearShield=Math.min(this.gearShield+this.maxHp*fraction,this.maxHp*.3);
  }
  private breakShield():void {
    const s=this.stars, dark=s.black>0&&isBlack(this.ratio);
    if(s.red || s.blue || dark)this.signalPair(this.player,s.red?'burst':s.blue?'frost':'void');
    this.burst(this.player,160,(s.red||dark)?RULES.baseDamage*1.5:0,this.ratio,'pulse',e=>{
      if(s.white>=2 && e.kind!=='boss'){
        const dx=e.x-this.player.x,dy=e.y-this.player.y,len=Math.hypot(dx,dy)||1;
        e.x+=dx/len*80;e.y+=dy/len*80;
      }
      if(s.blue)this.freeze(e);
      if(dark)this.mark(e,2);
    });
  }
  private gearTick(dt:number):void {
    const s=this.stars, now=this.totalSeconds;
    if (this.gearOverdrive > 0) {
      this.gearOverdrive = Math.max(0, this.gearOverdrive - dt);
      if (!this.gearOverdrive) this.rotorStacks = 0;
    }
    if(s.white && now>=this.nextShield){
      this.nextShield=now+10;
      this.gearShield=Math.max(this.gearShield,this.maxHp*.15);
    }
    if(s.black===3 && now>=this.nextRift && isBlack(this.ratio)){
      const target=this.nearestEnemy(this.player);
      if(target){
        this.nextRift=now+6;
        this.bursts.push({x:target.x,y:target.y,kind:'pulse',radius:114,ratio:BLACK_RATIO,base:RULES.baseDamage*.45,at:now+.5,repeats:6});
      }
    }
    for(let i=this.bursts.length-1;i>=0;i--){
      const b=this.bursts[i];
      if(b.at>now)continue;
      this.burst(b,b.radius,b.base,b.ratio,b.kind);
      if(--b.repeats===0)this.bursts.splice(i,1);else b.at+=.5;
    }
  }
  private rotorShot(target:Point):void {
    const s=this.stars;
    if(!s.green)return;
    this.shotsFired++;
    if(s.green>=2){
      if(this.totalSeconds-this.lastShot>1.5)this.rotorStacks=0;
      this.lastShot=this.totalSeconds;
      if(this.rotorStacks<5 && ++this.rotorStacks===5 && s.green===3)this.gearOverdrive=Math.max(3,this.gearOverdrive);
    }
    if(s.black && isBlack(this.ratio) && this.shotsFired%5===0){
      this.gearOverdrive=s.green===3?5:2;
      this.signalPair(this.player,'surge');
    }
    const shot=(p:Point,pursuit=false)=>this.fire(this.player,p,true,RULES.baseDamage*(pursuit?.85:.55),this.ratio,RULES.bulletSpeed,this.bonuses,this.player.attackRange,pursuit);
    if(this.shotsFired%8===0){
      shot(this.basicAttackTarget??target,true);
      if(s.white && this.gearShield<this.maxHp*.3)this.signalPair(this.player,'ward');
      if(s.echo && (this.cooldowns.bomb>0 || this.cooldowns.pulse>0))this.signalPair(this.player,'surge');
      if(s.white)this.restoreShield(.05);
      if(s.echo)for(const key of ['bomb','pulse'] as const)this.cooldowns[key]=Math.max(0,this.cooldowns[key]-.6);
    }
    if(this.gearOverdrive>0)for(const a of [this.player.facing-.23,this.player.facing+.23])shot({x:this.player.x+Math.cos(a),y:this.player.y+Math.sin(a)});
  }
  private gearHit(e:Enemy,shot:Projectile):void {
    const s=this.stars, dark=s.black>0&&isBlack(shot.ratio);
    if(s.red){
      if(this.redTarget!==e.id){this.redTarget=e.id;this.redHits=0;}
      if(++this.redHits>=(s.green?3:5)){
        this.redHits=0;
        if(s.green || dark)this.signalPair(e,dark?'void':'burst');
        this.burst(e,100,RULES.baseDamage,shot.ratio,'bomb',victim=>{
          if(s.red>=2)this.ignite(victim);
          if(dark)this.mark(victim,2);
        });
      }
    }
    if(s.blue && shot.pursuit)this.signalPair(e,'frost');
    if(s.blue && shot.pursuit)this.burst(e,105,0,shot.ratio,'pulse',enemy=>applyBlueSlow(enemy.slow,1,1+this.modifiers.blueSlow));
    if(e.hp<=0)return;
    if(s.blue>=2 && (e.frostHits=(e.frostHits??0)+1)>=6){e.frostHits=0;this.freeze(e);}
    if(dark && s.blue && e.slow.amount>0)this.signalPair(e,'void');
    if(dark && ((s.blue&&e.slow.amount>0)||this.gearRng.next()<.4))this.mark(e,1);
    if(s.blue&&s.red&&e.slow.amount>0&&this.totalSeconds>=(e.meltReady??0)){
      this.signalPair(e,'burst');
      e.meltReady=this.totalSeconds+1;
      this.burst(e,88,RULES.baseDamage*.7,shot.ratio,'bomb');
    }
  }
  private step(dt: number): void {
    this.waveSeconds += dt;
    this.totalSeconds += dt;
    this.gearTick(dt);
    tickSlow(this.player.slow, dt);
    this.player.hitTime = Math.max(0, this.player.hitTime - dt);
    this.player.recoil = Math.max(0, this.player.recoil - dt);
    this.spawnClock -= dt;
    this.spawnIncoming();
    const manualLength = Math.hypot(this.movement.x, this.movement.y);
    let moveX = this.movement.x, moveY = this.movement.y;
    if (this.autoAttack && !this.attackTouch && manualLength <= 0.05) {
      const target = this.nearestEnemy(this.player);
      if (target) {
        const dx = target.x - this.player.x, dy = target.y - this.player.y, distance = Math.hypot(dx, dy);
        if (distance > this.player.attackRange) { moveX = dx / distance * 0.8; moveY = dy / distance * 0.8; }
      }
    }
    this.player.x += moveX * RULES.playerSpeed * (1 + this.modifiers.moveSpeed) * dt;
    this.player.y += moveY * RULES.playerSpeed * (1 + this.modifiers.moveSpeed) * dt;
    if (Math.hypot(moveX, moveY) > 0.05) this.player.facing = Math.atan2(moveY, moveX);
    for (const key of ['bomb', 'pulse'] as SkillKey[]) this.cooldowns[key] = Math.max(0, this.cooldowns[key] - dt);
    this.attackClock = Math.max(0, this.attackClock - dt);
    const firing = this.autoAttack || this.attackTouch || this.attackHeld || this.attackRequest > 0;
    let target: Point | null = null;
    if (firing && this.attackClock <= 0) {
      const angle = this.attackDragAngle;
      target = angle === null ? this.basicAttackTarget
        : { x: this.player.x + Math.cos(angle), y: this.player.y + Math.sin(angle) };
    }
    if (target) {
      this.attackRequest = 0;
      if (distanceSquared(target, this.player) > 0) this.player.facing = Math.atan2(target.y - this.player.y, target.x - this.player.x);
      this.player.recoil = 0.12;
      this.fire(this.player, target, true, RULES.baseDamage, this.ratio, RULES.bulletSpeed, this.bonuses, this.player.attackRange);
      this.rotorShot(target);
      this.attackClock += 1 / (RULES.attacksPerSecond * (1 + Math.min(1, this.ratio.g * 0.4)) * (1 + this.modifiers.attackSpeed + .04*this.rotorStacks) * (1 - this.player.slow.amount));
    }
    this.attackRequest = Math.max(0, this.attackRequest - dt);
    for (const enemy of this.enemies) this.updateEnemy(enemy, dt);
    this.updateProjectiles(dt);
    if (this.phase !== 'battle') return;
    for (const effect of this.effects) effect.life -= dt;
    this.effects = this.effects.filter(e => e.life > 0);
    for (const number of this.numbers) { number.life -= dt; number.y += 30 * dt; }
    this.numbers = this.numbers.filter(n => n.life > 0);
    this.removeDeadAndCheckClear();
  }
  private spawnIncoming(): void {
    if (this.phase !== 'battle' || this.spawned >= this.killQuota || this.enemies.length >= LIVE_ENEMY_LIMIT || this.spawnClock > 0) return;
    const config = this.config;
    // The elite arrives after the ordinary quota, so a saved kill count can restore it unambiguously.
    const elitePending = config.elite && !config.boss && this.run.waveKills < this.killQuota - 1;
    const remaining = this.killQuota - this.spawned - Number(elitePending);
    const batch = Math.min(this.run.wave === 1 ? 2 : 4, remaining, LIVE_ENEMY_LIMIT - this.enemies.length);
    for (let n = 0; n < batch; n++) {
      const i = this.spawned++;
      const side = Math.floor(this.waveSeed.next() * 4);
      const lateral = this.waveSeed.next() * 2 - 1;
      const x = this.player.x + (side === 0 ? -this.viewportHalfWidth - ENTRY_MARGIN : side === 2 ? this.viewportHalfWidth + ENTRY_MARGIN : lateral * this.viewportHalfWidth);
      const y = this.player.y + (side === 1 ? this.viewportHalfHeight + ENTRY_MARGIN : side === 3 ? -this.viewportHalfHeight - ENTRY_MARGIN : lateral * this.viewportHalfHeight);
      const primary: ColorKey = this.run.chapter === 'garden'
        ? (this.run.wave <= 5 ? (i % 2 === 0 ? 'g' : 'b') : COLORS[(i + this.run.wave + 1) % 3])
        : this.run.wave < 4 ? 'r' : this.run.wave === 4 ? (i % 3 === 0 ? 'b' : 'r') : COLORS[(i + this.run.wave) % 3];
      const kind = config.pattern[i % config.pattern.length];
      const elite = config.elite && i === this.killQuota - 1;
      const color: DamageColor = kind === 'boss' ? 'k' : primary;
      const defense = enemyResistances(color, config.resistance, config.crossResistance);
      const immunity = elite && kind !== 'boss' && this.run.wave >= 25 ? primary : undefined;
      const strength = kind === 'boss' ? 1 : 0.9 + this.waveSeed.next() * 0.2;
      const hp = config.hp * strength * (kind === 'boss' ? 8 : elite ? 2.2 : 1);
      const profile = kind === 'boss' ? corridorBoss(this.run.chapter, this.run.wave) : undefined;
      const brain: BossBrain | undefined = profile
        ? { profile, pending: 'fan', nextDash: false, dashesLeft: 0, warnTotal: profile.fanWarn, idle: 99 } : undefined;
      this.enemies.push({ ...(brain ? { boss: brain } : {}), id: ++this.sequence, x, y, hp, maxHp: hp, radius: kind === 'boss' ? 40 : elite ? 26 : 18,
        color, ratio: color === 'k' ? BLACK_RATIO : SINGLE[color], resistance: defense, immunity, entering: true, kind, attackStep: 0, elite,
        slow: newSlow(), attackClock: 1.5 + this.waveSeed.next() * 1.4, warning: 0, chargeTime: 0,
        chargeX: 0, chargeY: 0, contactClock: 0, hitTime: 0, recoil: 0, baseDamage: config.damage * strength * (elite ? 1.3 : 1) });
    }
    this.spawnClock = this.config.boss ? 0 : 0.75;
  }
  private updateEnemy(enemy: Enemy, dt: number): void {
    if (enemy.hp <= 0) return;
    tickSlow(enemy.slow, dt);
    enemy.hitTime = Math.max(0, enemy.hitTime - dt);
    enemy.recoil = Math.max(0, enemy.recoil - dt);
    if(enemy.burnTicks && this.totalSeconds>=(enemy.nextBurn??0)){
      this.hitEnemy(enemy,RULES.baseDamage*.22,this.ratio,this.bonuses);
      enemy.burnTicks--;enemy.nextBurn=this.totalSeconds+.5;
      if(enemy.hp<=0)return;
    }
    if(enemy.frozen){
      enemy.frozen=Math.max(0,enemy.frozen-dt);
      if(!enemy.frozen && this.stars.blue===3)this.burst(enemy,105,RULES.baseDamage,this.ratio,'pulse');
      if(enemy.hp<=0 || (enemy.kind!=='boss'&&enemy.frozen>0))return;
    }
    const config = this.config;
    const dx = this.player.x - enemy.x, dy = this.player.y - enemy.y, distance = Math.hypot(dx, dy) || 1;
    if (enemy.entering) {
      const speed = distance > 950 ? Math.max(145, RULES.playerSpeed * (1 + this.modifiers.moveSpeed) + 60) : 145;
      enemy.x += dx / distance * speed * dt;
      enemy.y += dy / distance * speed * dt;
      enemy.entering = Math.abs(enemy.x - this.player.x) > Math.min(540, this.viewportHalfWidth - 45)
        || Math.abs(enemy.y - this.player.y) > Math.min(180, this.viewportHalfHeight - 45);
      return;
    }
    if (enemy.kind === 'boss' && enemy.boss) {
      this.updateCorridorBoss(enemy, enemy.boss, dx, dy, distance, dt);
      return;
    }
    if (enemy.kind === 'boss') {
      enemy.contactClock = Math.max(0, enemy.contactClock - dt);
      if (enemy.chargeTime > 0) {
        const previous = { x: enemy.x, y: enemy.y };
        enemy.x += enemy.chargeX * 340 * dt;
        enemy.y += enemy.chargeY * 340 * dt;
        enemy.chargeTime = Math.max(0, enemy.chargeTime - dt);
        if (enemy.contactClock === 0 && segmentDistanceSquared(this.player, previous, enemy) < (enemy.radius + RULES.playerRadius) ** 2) {
          this.hitPlayer(enemy.baseDamage, enemy.ratio, noBonuses(), true); enemy.contactClock = 0.8;
        }
        return;
      }
      if (enemy.warning > 0) {
        enemy.warning = Math.max(0, enemy.warning - dt);
        if (enemy.warning === 0) {
          if (enemy.attackStep % 2 === 0) {
            this.fireBossVolley(enemy, config.projectileSpeed * 0.8);
          } else enemy.chargeTime = 0.8;
          enemy.attackStep++; enemy.attackClock = enemy.hp < enemy.maxHp / 2 ? 1.4 : 2;
        }
      } else {
        enemy.attackClock -= dt * (1 - enemy.slow.amount);
        if (enemy.attackClock <= 0) {
          enemy.chargeX = dx / distance; enemy.chargeY = dy / distance;
          enemy.warning = 1;
        }
      }
      return;
    }
    if (enemy.kind === 'shooter' || enemy.kind === 'fan') {
      // Enemy cooldowns and attacks never depend on distance to the player.
      enemy.attackClock -= dt * (1 - enemy.slow.amount);
      enemy.warning = enemy.attackClock < 0.45 ? 0.45 - Math.max(0, enemy.attackClock) : 0;
      if (enemy.attackClock <= 0) {
        enemy.recoil = 0.16;
        if (enemy.kind === 'fan') this.fireFan(enemy, config.fanCount, config.fanSpread, config.projectileSpeed * 0.8);
        else this.fire(enemy, this.player, false, enemy.baseDamage, enemy.ratio, config.projectileSpeed, noBonuses());
        enemy.attackClock += config.interval * (enemy.kind === 'fan' ? 1.5 : 1);
      }
      return;
    }
    enemy.contactClock = Math.max(0, enemy.contactClock - dt);
    if (enemy.chargeTime > 0) {
      const oldX=enemy.x,oldY=enemy.y;
      enemy.x += enemy.chargeX * 410 * dt;
      enemy.y += enemy.chargeY * 410 * dt;
      enemy.chargeTime -= dt;
      if (segmentDistanceSquared(this.player,{x:oldX,y:oldY},enemy)<=(enemy.radius+RULES.playerRadius)**2 && enemy.contactClock===0) {
        this.hitPlayer(enemy.baseDamage * 1.4, enemy.ratio, noBonuses(), true); enemy.contactClock = 0.7;
      }
    } else if (enemy.warning > 0) {
      enemy.warning -= dt;
      if (enemy.warning <= 0) { enemy.chargeTime=0.85;enemy.attackClock=2.6; }
    } else {
      enemy.attackClock-=dt;
      if(enemy.attackClock<=0){enemy.chargeX=dx/distance;enemy.chargeY=dy/distance;enemy.warning=0.65;}
    }
  }
  private updateCorridorBoss(enemy: Enemy, brain: BossBrain, dx: number, dy: number, distance: number, dt: number): void {
    const p = brain.profile, enraged = enemy.hp < enemy.maxHp / 2, slowFactor = 1 - enemy.slow.amount;
    enemy.contactClock = Math.max(0, enemy.contactClock - dt);
    if (enemy.chargeTime > 0) {
      const previous = { x: enemy.x, y: enemy.y }, step = Math.min(enemy.chargeTime, dt);
      const speed = brain.dashVelocity ?? p.dashSpeed;
      enemy.x += enemy.chargeX * speed * step;
      enemy.y += enemy.chargeY * speed * step;
      enemy.chargeTime = Math.max(0, enemy.chargeTime - dt);
      if (enemy.contactClock === 0 && segmentDistanceSquared(this.player, previous, enemy) < (enemy.radius + RULES.playerRadius) ** 2) {
        this.hitPlayer(enemy.baseDamage, bossRatio(p.colors[p.colors.length - 1]), noBonuses(), true); enemy.contactClock = 0.8;
      }
      if (enemy.chargeTime === 0) {
        brain.dashesLeft--;
        if (brain.dashesLeft > 0) this.startBossWarning(enemy, brain, 'dash', enraged);
        else { brain.nextDash = false; brain.idle = enraged ? 0.5 : 0.9; enemy.attackClock = 0.75 + brain.idle; }
      }
      return;
    }
    if (enemy.warning > 0) {
      // 预警前段持续追踪，最后一段定格方向，留出躲避窗口。
      if (!brain.special && enemy.warning > brain.warnTotal * (brain.pending === 'fan' ? 0.25 : 0.3)) this.aimBoss(enemy);
      enemy.warning = Math.max(0, enemy.warning - dt);
      if (enemy.warning === 0) {
        enemy.attackStep++;
        if (brain.pending === 'fan') {
          if (brain.special) {
            const beat = brain.beat ?? 0;
            const tint = bossRatio(p.colors[beat % p.colors.length]);
            for (const offset of brain.special.beats[beat]) {
              const a = Math.atan2(enemy.chargeY,enemy.chargeX) + offset;
              this.fire(enemy, {x:enemy.x+100*Math.cos(a),y:enemy.y+100*Math.sin(a)}, false,
                enemy.baseDamage*0.52, tint, this.config.projectileSpeed*0.72, noBonuses());
            }
            if (beat+1 < brain.special.beats.length) {
              brain.beat = beat+1;
              enemy.warning = brain.warnTotal = enraged ? 0.46 : 0.6;
              return;
            }
            brain.special = undefined;
          } else this.fireBossVolley(enemy, this.config.projectileSpeed * 0.8);
          brain.nextDash = true;
          brain.idle = enraged ? 0.5 : 0.9; enemy.attackClock = 0.65 + brain.idle;
        } else {
          brain.dashVelocity = p.dashSpeed * (enraged ? 1.25 : 1);
          enemy.chargeTime = p.dashDistance / brain.dashVelocity;
        }
      }
      return;
    }
    if (enemy.attackClock <= brain.idle && distance > BOSS_MIN_SAFE_DISTANCE) {
      const speed = p.moveSpeed * (enraged ? 1.25 : 1) * slowFactor;
      enemy.x += dx / distance * speed * dt;
      enemy.y += dy / distance * speed * dt;
    }
    enemy.attackClock -= dt * slowFactor;
    if (enemy.attackClock <= 0) {
      // 交替依据上一招实际打完的招式：扇射后接冲锋，冲锋连段后接扇射；贴脸时强制冲锋。
      const dash = distance < BOSS_MIN_SAFE_DISTANCE || brain.nextDash;
      if (dash) brain.dashesLeft = p.comboDashes;
      this.startBossWarning(enemy, brain, dash ? 'dash' : 'fan', enraged);
      if (!dash) {
        brain.cycles = (brain.cycles ?? 0) + 1;
        if (brain.cycles % 2 === 0 || enraged) {
          brain.special = corridorPattern(this.run.wave, enraged);
          brain.beat = 0;
          enemy.warning = brain.warnTotal = enraged ? 0.85 : 1.05;
        }
      }
    }
  }
  private startBossWarning(enemy: Enemy, brain: BossBrain, kind: 'fan' | 'dash', enraged: boolean): void {
    brain.pending = kind;
    brain.warnTotal = (kind === 'fan' ? brain.profile.fanWarn : brain.profile.dashWarn) * (enraged ? 0.78 : 1);
    enemy.warning = brain.warnTotal;
    this.aimBoss(enemy);
  }
  private aimBoss(enemy: Enemy): void {
    const dx = this.player.x - enemy.x, dy = this.player.y - enemy.y, length = Math.hypot(dx, dy);
    if (length > 0) { enemy.chargeX = dx / length; enemy.chargeY = dy / length; }
  }
  private fireBossVolley(enemy: Enemy, speed: number): void {
    const direction = Math.atan2(enemy.chargeY, enemy.chargeX);
    const colors = enemy.boss?.profile.colors;
    bossVolleyOffsets(this.run.chapter, this.run.wave, enemy.hp < enemy.maxHp / 2).forEach((offset, i) => {
      const angle = direction + offset;
      const ratio = colors ? bossRatio(colors[i % colors.length]) : enemy.ratio;
      this.fire(enemy, { x: enemy.x + Math.cos(angle) * 100, y: enemy.y + Math.sin(angle) * 100 }, false,
        enemy.baseDamage * (this.run.chapter === 'garden' ? 0.55 : 0.75), ratio, speed, noBonuses());
    });
  }
  private fireFan(enemy: Enemy, count: number, spread: number, speed: number): void {
    const angle = enemy.kind === 'boss' ? Math.atan2(enemy.chargeY, enemy.chargeX) : Math.atan2(this.player.y - enemy.y, this.player.x - enemy.x);
    for (let i = 0; i < count; i++) {
      const a = angle + (i - (count - 1) / 2) * spread;
      this.fire(enemy, { x: enemy.x + Math.cos(a) * 100, y: enemy.y + Math.sin(a) * 100 }, false, enemy.baseDamage * 0.75, enemy.ratio, speed, noBonuses());
    }
  }
  private nearestEnemyInRange(origin: Point, range: number): Enemy | null {
    let nearest: Enemy | null = null, best = Infinity;
    for(const enemy of this.enemies){if(enemy.hp<=0)continue;const limit=range+enemy.radius,d=distanceSquared(enemy,origin);if(d<=limit*limit&&d<best){best=d;nearest=enemy;}}
    return nearest;
  }
  private nearestEnemy(origin: Point): Enemy | null {
    let nearest: Enemy | null = null, best = Infinity;
    for (const enemy of this.enemies) {
      if (enemy.hp <= 0) continue;
      const distance = distanceSquared(enemy, origin);
      if (distance < best) { best = distance; nearest = enemy; }
    }
    return nearest;
  }
  private fire(origin: Point, target: Point, ally: boolean, base: number, ratio: RGB, speed: number, bonuses: Bonuses, range = Infinity, pursuit=false): void {
    if (this.projectiles.length >= 480) return;
    if (ally) this.stats.shots++;
    this.cue(ally ? 'playerShot' : 'enemyShot');
    const dx = target.x - origin.x, dy = target.y - origin.y, length = Math.hypot(dx, dy);
    // A point-blank overlap still fires down the aim direction, rather than freezing a piercing bolt at its origin.
    const nx = length ? dx / length : Math.cos(this.player.facing), ny = length ? dy / length : Math.sin(this.player.facing);
    this.addEffect({ x: origin.x + nx * 22, y: origin.y + ny * 22, kind: 'shot', radius: ally ? 19 : 14, ratio, life: 0.12, duration: 0.12 });
    this.projectiles.push({ id: ++this.sequence, x: origin.x, y: origin.y, vx: nx * speed, vy: ny * speed,
      // Enemy bullets have no timer or travel limit. Cull them beyond the active world around the player.
      life: ally ? range / speed : Infinity, range: ally ? range : Infinity, travelled: 0, ally, base, ratio: clone(ratio), bonuses: clone(bonuses),
      pursuit, pierces: ally ? projectilePierceCount(ratio) : 0 });
  }
  private updateProjectiles(dt: number): void {
    for (const shot of this.projectiles) {
      if (shot.life <= 0) continue;
      const previous = { x: shot.x, y: shot.y };
      const speed = Math.hypot(shot.vx, shot.vy), travel = Math.min(speed * dt, Math.max(0, shot.range - shot.travelled));
      if (speed > 0) { shot.x += shot.vx / speed * travel; shot.y += shot.vy / speed * travel; }
      shot.life -= dt; shot.travelled += travel;
      if (shot.ally) {
        const targets = this.enemies.flatMap(enemy => {
          if (enemy.hp <= 0 || shot.hitIds?.has(enemy.id)) return [];
          const time = hitTimeOnSegment(enemy, previous, shot, enemy.radius + 3);
          return time === Infinity ? [] : [{ enemy, time }];
        });
        targets.sort((a, b) => a.time - b.time || a.enemy.id - b.enemy.id);
        for (const { enemy } of targets) {
          const before=enemy.hp;
          this.hitEnemy(enemy, shot.base, shot.ratio, shot.bonuses);
          if(enemy.hp<before)this.gearHit(enemy,shot);
          if (!shot.pierces) { shot.life = 0; break; }
          (shot.hitIds ??= new Set()).add(enemy.id);
          shot.pierces--;
        }
      } else if (segmentDistanceSquared(this.player, previous, shot) <= (RULES.playerRadius + 5) ** 2) {
        this.hitPlayer(shot.base, shot.ratio, shot.bonuses); shot.life = 0;
        if (this.phase !== 'battle') break;
      }
      if(shot.travelled>=shot.range)shot.life=0;
      if (!shot.ally && (Math.abs(shot.x - this.player.x) > this.viewportHalfWidth + PROJECTILE_MARGIN
        || Math.abs(shot.y - this.player.y) > this.viewportHalfHeight + PROJECTILE_MARGIN)) shot.life = 0;
    }
    this.projectiles = this.projectiles.filter(p => p.life > 0);
  }
  private hitEnemy(enemy: Enemy, base: number, ratio: RGB, bonuses: Bonuses, isCrit = false): void {
    if (enemy.hp <= 0) return;
    const amp=1+(this.stars.blue&&enemy.slow.amount>0?.15:0)+(enemy.marks??0)*.02+
      (enemy.kind==='boss'&&enemy.frozen?.1:0);
    const result = damage(base*amp, ratio, bonuses, enemy.resistance, enemy.immunity);
    if (result.amount <= 0) {
      this.addNumber(enemy, 0, ratio, result.black);
      return;
    }
    this.cue('hit');
    this.stats.dealt += Math.min(enemy.hp, result.amount);
    enemy.hp -= result.amount;
    enemy.hitTime = 0.18;
    applyBlueSlow(enemy.slow, enemy.immunity === 'b' && !result.black ? 0 : ratio.b, 1 + this.modifiers.blueSlow);
    this.addNumber(enemy, result.amount, ratio, result.black, true);
    if (this.enemyDamageEvents.length < 128) {
      this.enemyDamageEvents.push({ x: enemy.x, y: enemy.y, amount: result.amount, ratio, black: result.black, isCrit });
    }
    this.addEffect({ x: enemy.x, y: enemy.y, kind: enemy.hp <= 0 ? 'shatter' : 'hit', radius: enemy.hp <= 0 ? 60 : 26, ratio, life: enemy.hp <= 0 ? 0.45 : 0.22, duration: enemy.hp <= 0 ? 0.45 : 0.22 });
    if (enemy.hp <= 0) {
      if(this.stars.red===3 && enemy.burnTicks){
        for(const other of this.enemies)if(other.hp>0&&distanceSquared(other,enemy)<130**2)this.ignite(other);
      }
      this.stats.kills++;
      this.run.waveKills++;
      const reward = this.config.reward * (enemy.kind === 'boss' ? 15 : enemy.elite ? 3 : 1);
      const gained = Math.floor(reward * (1 + this.modifiers.coinBonus));
      this.run.money += gained;
      if (gained > 0 && this.goldDrops.length < 30) this.goldDrops.push({ x: enemy.x, y: enemy.y, elite: enemy.elite || enemy.kind === 'boss' });
    }
  }
  private hitPlayer(base: number, ratio: RGB, bonuses: Bonuses, heavy = false): void {
    if (this.phase !== 'battle') return;
    const result = damage(base, ratio, bonuses, this.resistance);
    result.amount *= Math.max(0.5, 1 + this.modifiers.damageTaken);
    if(this.gearShield>0){
      const absorbed=Math.min(this.gearShield,result.amount);
      result.amount-=absorbed;this.gearShield-=absorbed;
      if(this.gearShield===0)this.breakShield();
      if(result.amount<=0)return;
    }
    this.cue('playerHit');
    const previousHp = this.player.hp;
    this.stats.taken += Math.min(previousHp, result.amount);
    this.player.hp = Math.max(0, previousHp - result.amount);
    this.player.hitTime = 0.22;
    if (this.player.hp < previousHp) this.queueBattleFeedback('hit', heavy);
    this.addEffect({ x: this.player.x, y: this.player.y, kind: 'hurt', radius: 42, ratio, life: 0.25, duration: 0.25 });
    applyBlueSlow(this.player.slow, ratio.b);
    this.addNumber(this.player, result.amount, ratio, result.black);
    if(this.player.hp===0 && this.stars.white===3 && !this.run.gearRevived){
      this.run.gearRevived=true;
      this.player.hp=this.maxHp*.25;
      this.queueBattleFeedback('heal');
      if(this.run.waveKills<this.killQuota)this.saveShopProgress();
    }else if(this.player.hp===0)this.finishRun('dead',0);
  }
  private removeDeadAndCheckClear(): void {
    this.enemies = this.enemies.filter(e => e.hp > 0);
    if (this.phase !== 'battle' || this.run.waveKills < this.killQuota) return;
    this.lastWave = { wave: this.run.wave, seconds: this.waveSeconds, coins: this.run.money - this.waveStartMoney, hp: this.player.hp, ...this.stats };
    grantGearRewards(this.profile,this.run.chapter,this.run.wave,this.config.boss === true);
    this.run.completed = this.run.wave;
    const progress = this.profile.chapters[this.run.chapter];
    const previousChapterWave = progress.highestWave, previousHighest = this.profile.highestWave;
    this.lastMilestones = [];
    if (this.run.completed === TRIAL_WAVES) {
      if (progress.trialClears === 0) {
        this.profile.points += this.chapter.trialBonus;
        this.lastMilestones.push(`试炼首通额外 +${this.chapter.trialBonus} 永久点`);
        if (this.run.chapter === 'corridor') this.lastMilestones.push('折光庭院已解锁');
      }
      progress.trialClears++;
    }
    if ((TALENT_MILESTONES as readonly number[]).includes(this.run.completed) && previousChapterWave < this.run.completed) {
      this.lastMilestones.push('首次里程碑 +1 天赋点');
    }
    for (const id of EQUIPMENT_IDS) if (EQUIPMENT[id].wave === this.run.completed && previousHighest < this.run.completed) {
      this.lastMilestones.push(`装备解锁：${EQUIPMENT[id].name}`);
    }
    for (const id of CHARM_IDS) if (CHARMS[id].wave === this.run.completed && previousHighest < this.run.completed) {
      this.lastMilestones.push(`符咒解锁：${CHARMS[id].name}`);
    }
    progress.highestWave = Math.max(progress.highestWave, this.run.completed);
    this.profile.highestWave = Math.max(this.profile.highestWave, this.run.completed);
    this.enemies = [];
    this.projectiles = [];
    this.effects = [];
    this.numbers = [];
    this.run.waveKills = 0;
    if (this.run.completed === this.chapter.waves) {
      this.lastFirstClearBonus = progress.clears === 0 ? this.chapter.firstClearBonus : 0;
      const reward = this.chapter.waves + this.lastFirstClearBonus;
      this.profile.points += reward;
      progress.clears++;
      this.profile.clears++;
      this.cue('victory');
      this.finishRun('victory', reward);
    } else {
      if (this.run.stock) this.run.stock = this.rollStock(this.run.stock.rng, 0);
      const previousHp = this.player.hp;
      this.player.hp = Math.min(this.maxHp, previousHp + this.maxHp * 0.15);
      if (this.player.hp > previousHp) this.queueBattleFeedback('heal');
      this.cue('waveClear');
      this.beginWave();
    }
  }
  private queueBattleFeedback(kind: BattleFeedbackEvent['kind'], heavy = false): void {
    this.battleFeedbackEvents.push({ kind, currentHp: this.player.hp, maxHp: this.maxHp, heavy });
    if (this.battleFeedbackEvents.length > 96) this.battleFeedbackEvents.shift();
  }
  private capturePlayer(): void {
    this.run.resume = { x: this.player.x, y: this.player.y, hp: this.player.hp, cooldowns: { ...this.cooldowns } };
  }
  private saveShopProgress(): void {
    // Commit kills with their coins so reloading a purchase cannot award the same kills again.
    this.capturePlayer();
    this.syncCheckpoint();
  }
  private syncCheckpoint(): void {
    this.checkpoint = { ...clone(this.run), wave: this.run.completed };
    this.revision++;
  }
  private finishRun(phase: 'lobby' | 'dead' | 'victory', reward: number): void {
    this.lastReward = reward;
    this.lastChapter = this.run.chapter;
    if (phase !== 'victory') this.lastFirstClearBonus = 0;
    if(phase==='dead')this.cue('death');
    this.run = newRun(this.profile.selectedChapter);
    this.checkpoint = null;
    this.phase = phase;
    this.clearCombat();
    this.revision++;
  }
  private clearCombat(): void {
    this.resonance=undefined;
    this.nextShield=10; this.nextRift=6; this.bursts=[];this.lastShot=-Infinity;
    this.redHits=this.shotsFired=this.casts=this.rotorStacks=this.gearOverdrive=this.gearShield=0;
    this.enemies = []; this.projectiles = []; this.effects = []; this.numbers = []; this.goldDrops = [];
    this.enemyDamageEvents = [];
    this.movement = { x: 0, y: 0 }; this.accumulator = 0;
    this.clearAttackInput();
  }
  private addNumber(origin: Point, amount: number, ratio: RGB, black: boolean, pooled = false): void {
    if (this.numbers.length >= 48) this.numbers.shift();
    this.numbers.push({ x: origin.x, y: origin.y + 20, amount, ratio, black, life: 0.6, pooled });
  }
  private addEffect(effect: Effect): void {
    if (this.effects.length >= 100) this.effects.shift();
    this.effects.push(effect);
  }
}

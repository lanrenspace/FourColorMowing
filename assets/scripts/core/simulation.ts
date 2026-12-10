import { ChapterId, CHAPTERS, TRIAL_WAVES, isChapterId } from './chapters';
import { EnemyKind, RULES, SINGLE, SKILLS, SkillKey, bossVolleyOffsets, waveConfig, waveKillQuota } from './balance';
import { BLACK_RATIO, Bonuses, COLORS, ColorKey, DamageColor, RGB, Resistances, SlowState, applyBlueSlow, clamp, damage, enemyResistances, isBlack, newSlow, noBonuses, projectilePierceCount, tickSlow } from './color';
import { BuildItem, CHARM_IDS, CHARMS, EQUIPMENT_IDS, EQUIPMENT, TALENT_MILESTONES, TalentId, buildEffects, equip, learnTalent, newBuild, resetTalents } from './builds';
import { SAVE_VERSION, PermanentItem, Profile, Run, SaveData, ShopItemId, ShopStock, SHOP_ITEMS, SHOP_ITEM_IDS, SHOP_SLOTS, MAX_SHOP_PRICE_STEPS, buyPermanent, buyTemporary, chapterUnlocked, clone, freshSave, newRun, playerBonuses, playerColorPoints, playerRatio, playerResistance, refreshPrice, shopOffer } from './progression';

export type Phase = 'lobby' | 'battle' | 'shop' | 'paused' | 'dead' | 'victory';
export interface Point { x: number; y: number }
export interface Player extends Point { hp: number; facing: number; slow: SlowState; attackRange: number; hitTime: number; recoil: number }
export interface Enemy extends Point {
  id: number; hp: number; maxHp: number; radius: number; color: DamageColor; ratio: RGB; resistance: Resistances;
  immunity?: ColorKey;
  entering: boolean; kind: EnemyKind; attackStep: number; elite: boolean; slow: SlowState; attackClock: number; warning: number;
  chargeTime: number; chargeX: number; chargeY: number; contactClock: number; baseDamage: number; hitTime: number; recoil: number;
}
export interface Projectile extends Point {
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
    this.activeBuild = buildEffects(this.profile.build);
    this.initialSeed = seed;
    this.waveSeed = new SeededRandom(seed);
  }
  get colorPoints(): RGB { return playerColorPoints(this.profile, this.run, this.activeBuild.colorWeight); }
  get ratio(): RGB { return playerRatio(this.profile, this.run, this.activeBuild.colorWeight); }
  get modifiers() { return this.activeBuild; }
  get maxHp(): number { return RULES.playerHp + this.modifiers.maxHp; }
  get skillCooldowns(): Record<SkillKey, number> {
    const factor = Math.max(0.5, 1 - this.modifiers.cooldownReduction);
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
    const level = this.run.skills[key], permanent = this.profile.skills[key];
    const radius = key === 'bomb' ? 115 + level * 12 + permanent * 4 : SKILLS.pulse.range + (level - 1) * 14 + permanent * 4;
    const target = this.nearestEnemyInRange(this.player, key === 'bomb' ? SKILLS.bomb.range : radius);
    if (!target) return false;
    const ratio = this.ratio;
    const base = SKILLS[key].baseDamage * (1 + 0.28 * (level - 1)) * (1 + permanent * 0.12) * (1 + this.modifiers.skillDamage);
    const origin = key === 'bomb' ? { x: target.x, y: target.y } : { x: this.player.x, y: this.player.y };
    this.stats.skills++;
    this.cooldowns[key] = this.skillCooldowns[key];
    this.cue(key === 'bomb' ? 'skillBomb' : 'skillPulse');
    this.addEffect({ ...origin, kind: key === 'bomb' ? 'bomb' : 'pulse', radius, ratio, life: 0.55, duration: 0.55 });
    const targets = this.enemies.filter(e => e.hp > 0 && distanceSquared(e, origin) <= (radius + e.radius) ** 2);
    for (const enemy of targets) this.hitEnemy(enemy, base, ratio, this.bonuses);
    this.removeDeadAndCheckClear();
    return true;
  }
  private step(dt: number): void {
    this.waveSeconds += dt;
    this.totalSeconds += dt;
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
      this.attackClock += 1 / (RULES.attacksPerSecond * (1 + Math.min(1, this.ratio.g * 0.4)) * (1 + this.modifiers.attackSpeed) * (1 - this.player.slow.amount));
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
      this.enemies.push({ id: ++this.sequence, x, y, hp, maxHp: hp, radius: kind === 'boss' ? 40 : elite ? 26 : 18,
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
  private fireBossVolley(enemy: Enemy, speed: number): void {
    const direction = Math.atan2(enemy.chargeY, enemy.chargeX);
    for (const offset of bossVolleyOffsets(this.run.chapter, this.run.wave, enemy.hp < enemy.maxHp / 2)) {
      const angle = direction + offset;
      this.fire(enemy, { x: enemy.x + Math.cos(angle) * 100, y: enemy.y + Math.sin(angle) * 100 }, false,
        enemy.baseDamage * (this.run.chapter === 'garden' ? 0.55 : 0.75), enemy.ratio, speed, noBonuses());
    }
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
  private fire(origin: Point, target: Point, ally: boolean, base: number, ratio: RGB, speed: number, bonuses: Bonuses, range = Infinity): void {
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
      pierces: ally ? projectilePierceCount(ratio) : 0 });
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
          this.hitEnemy(enemy, shot.base, shot.ratio, shot.bonuses);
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
    const result = damage(base, ratio, bonuses, enemy.resistance, enemy.immunity);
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
    this.cue('playerHit');
    const previousHp = this.player.hp;
    this.stats.taken += Math.min(previousHp, result.amount);
    this.player.hp = Math.max(0, previousHp - result.amount);
    this.player.hitTime = 0.22;
    if (this.player.hp < previousHp) this.queueBattleFeedback('hit', heavy);
    this.addEffect({ x: this.player.x, y: this.player.y, kind: 'hurt', radius: 42, ratio, life: 0.25, duration: 0.25 });
    applyBlueSlow(this.player.slow, ratio.b);
    this.addNumber(this.player, result.amount, ratio, result.black);
    if (this.player.hp === 0) this.finishRun('dead', 0);
  }
  private removeDeadAndCheckClear(): void {
    this.enemies = this.enemies.filter(e => e.hp > 0);
    if (this.phase !== 'battle' || this.run.waveKills < this.killQuota) return;
    this.lastWave = { wave: this.run.wave, seconds: this.waveSeconds, coins: this.run.money - this.waveStartMoney, hp: this.player.hp, ...this.stats };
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

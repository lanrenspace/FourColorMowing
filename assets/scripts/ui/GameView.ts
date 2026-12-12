import { BlockInputEvents, builtinResMgr, Color, gfx, Graphics, Label, Layers, Node, Prefab, Sprite, SpriteFrame, Texture2D, Tween, tween, UIOpacity, UITransform, Vec3, math, resources } from 'cc';
import { ChapterId, CHAPTERS, CHAPTER_IDS, TRIAL_WAVES } from '../core/chapters';
import { Preferences, defaultPreferences } from '../core/preferences';
import { RULES, COLOR_NAMES, SKILLS, SkillKey, BOSS_TINT, bossVolleyOffsets, pricePermanentSkill, waveConfig } from '../core/balance';
import { COLORS, ColorKey, DamageColor, RGB, displayColor, isBlack, projectilePierceCount } from '../core/color';
import { PermanentItem, SHOP_ITEMS, ShopItemId, refreshPrice, permanentOffer, playerRatio, newRun, chapterUnlocked, shopOffer } from '../core/progression';
import { CombatLayout, ControlRect, combatLayout, containsControl, killFillRange, lobbyLayout } from '../core/controls';
import { Game, Point, VIEW_CENTER } from '../core/simulation';
import { gearLevel, gearStars, gearCost, gearDescription } from '../core/gear';
import { BuildItem, BuildSlot, CHARM_IDS, CHARMS, CharmId, EQUIPMENT_IDS, EQUIPMENT, EquipmentId, TALENT_IDS, TALENTS, TalentId, TALENT_RESET_COST, availableTalents, canEquip, canLearnTalent } from '../core/builds';
import { CHARM_GROUPS, loadoutCard, loadoutEffectLines, loadoutItem } from './buildPresentation';
import { NumberRoller } from './NumberRoller';
import { PopupAnim } from './PopupAnim';
import { ChromaticLogoAnim } from './ChromaticLogoAnim';
import { GoldFlyManager } from '../vfx/GoldFlyManager';
import { DamageTextManager, damageElement } from '../vfx/DamageTextManager';

const P = { bg: '#08101D', panel: '#122237', raised: '#22364D', line: '#52677D', text: '#F9ECD7', muted: '#ADBFD1', gold: '#F1C98A', cyan: '#8ACFD3' };
const HEX: Record<DamageColor, string> = { r: '#EF5261', g: '#47D99C', b: '#528FFF', k: '#DDE5F2' };
const SHOP_TINT: Record<DamageColor, string> = { r: '#FF3B5C', g: '#36E7AC', b: '#3B82F6', k: '#8B5CF6' };
const SHOP_CYAN = '#61F0EF';
const SHOP_GOLD = '#FFD476';
const PRISM_GATE = { width: 1280, height: 860 };
// Inner gold rim measured in the recentered lobby-gate.jpg; the result art is unchanged.
const GOLD_RIM = { u: 632 / 1264, v: 572 / 848, width: 234 / 1264, height: 94 / 848 };
const CYAN_RIM = { u: 159.5 / 325, v: 104 / 205, width: 261 / 325, height: 140 / 205 };
const ATTACK_ART = {
  autoOrbit: 'attack-orbit-auto', manualOrbit: 'attack-orbit-manual',
  goldFrame: 'attack-base-gold', manualFrame: 'attack-base-manual', shard: 'attack-shard',
};
const ATTACK_CYAN = '#2EE6D6', ATTACK_ORANGE = '#FF6B2B';
type Currency = 'coin' | 'point';
type VolumeChannel = 'music' | 'effects';
const SETTINGS_CYAN = '#63F5F1', SETTINGS_GOLD = '#FFD477';
const VOLUME_TRACK = { left: 406, right: 917, music: 497, effects: 416 };
const VOLUME_CHANNELS = ['music', 'effects'] as const;
const RING_PERSPECTIVE = .45;
const RING_OPACITY = 155;
// Layered CHROMATIC REAPER logo inside the 300px pedestal box (design px, y up from LogoRoot center).
// Only widths are fixed; heights follow each texture's aspect once loaded. Order = render order.
const LOGO_Y = 175, LOGO_SIZE = 300;
const LOGO_PARTS = [
  { art: 'logo-gem-red', node: 'GemRed', width: 104, x: 0, y: 96, additive: false },
  { art: 'logo-gem-green', node: 'GemGreen', width: 96, x: -74, y: -46, additive: false },
  { art: 'logo-gem-blue', node: 'GemBlue', width: 100, x: 74, y: -46, additive: false },
  { art: 'logo-frame', node: 'TriWhiteFrame', width: 168, x: 0, y: 0, additive: false },
  { art: 'logo-core', node: 'TriInnerCore', width: 60, x: 0, y: 12, additive: false },
  { art: 'logo-slash', node: 'SlashTrail', width: 290, x: 6, y: 2, additive: true },
] as const;
const color = (hex: string, alpha = 255): Color => {
  const c = Color.fromHEX(new Color(), hex); c.a = alpha; return c;
};
const ratioColor = (ratio: RGB, alpha = 255): Color => {
  const rgb = displayColor(ratio); return new Color(rgb[0], rgb[1], rgb[2], alpha);
};
const GEAR_PASSIVES: Record<EquipmentId, readonly [string,string,string]> = {
  rubyLens: ['同一目标连续 5 次普攻命中引爆','爆炸附加 3 秒灼烧','灼烧目标死亡时传播火焰'],
  verdantRotor: ['每 8 次普攻发射追击弹','连射每层攻速 +4%，最多 5 层','满层超频 3 秒，额外发射侧弹'],
  sapphirePrism: ['对减速目标增伤 15%','命中 6 次冻结 1 秒，首领改为减速易伤','冻结结束时触发冰爆'],
  ivoryPlating: ['每 10 秒刷新最大生命 15% 的护盾','破盾击退周围敌人','每次远征免死一次，恢复 25% 生命'],
  blackSeal: ['黑化命中 40% 附暗蚀，每层易伤 2%','暗蚀叠满 5 层时引爆','黑化每 6 秒生成持续 3 秒的裂隙'],
  echoCore: ['战技冷却缩短 10%','0.45 秒后回响，造成 40% 伤害','每手动施法 3 次触发另一已学战技'],
};
const GEAR_PAIRS: readonly [EquipmentId,EquipmentId,string,string][] = [
  ['rubyLens','verdantRotor','熔火风暴','赤曜爆炸所需命中次数降至 3 次'],
  ['rubyLens','sapphirePrism','冰火裂变','命中减速目标触发爆裂，每敌冷却 1 秒'],
  ['rubyLens','ivoryPlating','炽甲反震','破盾时引发火焰爆炸'],
  ['rubyLens','blackSeal','蚀火引线','黑化时赤曜爆炸附加 2 层暗蚀'],
  ['rubyLens','echoCore','爆裂回响','炸弹 0.2 秒后追加小型爆炸'],
  ['verdantRotor','sapphirePrism','极寒弹幕','追击弹附带范围减速'],
  ['verdantRotor','ivoryPlating','生机回转','追击弹回复相当于最大生命 5% 的护盾'],
  ['verdantRotor','blackSeal','暗影超频','黑化每 5 次普攻超频 2 秒，三星为 5 秒'],
  ['verdantRotor','echoCore','疾速回响','追击弹使两种战技冷却各减少 0.6 秒'],
  ['sapphirePrism','ivoryPlating','冰晶壁垒','破盾时冻结周围敌人 1 秒'],
  ['sapphirePrism','blackSeal','霜蚀','黑化命中减速目标必定附加暗蚀'],
  ['sapphirePrism','echoCore','霜潮','战技冻结目标 1 秒，首领改为减速易伤'],
  ['ivoryPlating','blackSeal','暗幕','黑化破盾造成范围伤害并附加 2 层暗蚀'],
  ['ivoryPlating','echoCore','守护共振','施放战技恢复最大生命 8% 的护盾'],
  ['blackSeal','echoCore','虚空共鸣','战技引爆目标身上的暗蚀'],
];
export interface Actions {
  settings(change: Partial<Preferences>, persist?: boolean): void; previewSound(): void;
  start(): void; openShop(): void; closeShop(): void; refreshShop(): void; rebirth(): void; home(): void; abandon(): void; pause(): void; resume(): void;
  skill(key: SkillKey): void; buy(slot: number): void; upgrade(item: PermanentItem): void;
  chapter(key: ChapterId): void; mainColor(key: ColorKey): void; recover(): void; retrySave(): void;
  upgradeGear(id: EquipmentId): void;
  equip(item: BuildItem): void; talent(id: TalentId): void; resetTalents(): void;
}
interface PopupLayer {
  anim: PopupAnim;
  mask: Graphics;
  graphics: Graphics;
  art: Node;
  words: Node;
  dismiss: () => void;
}
interface HitBox { x: number; y: number; w: number; h: number; shape?: 'circle'; enabled: boolean; action: () => void }
export interface JoystickState { origin: Point; current: Point; active: boolean }
export interface StorageState { text: string; writable: boolean; canRecover: boolean; failed: boolean }

/** Canvas UI over the real 3D world. Text, cooldowns and interaction remain data-driven. */
export class GameView {
  private readonly baseGraphics: Graphics;
  private graphics: Graphics;
  private readonly popups = new Map<string, PopupLayer>();
  private popupStack: PopupLayer[] = [];
  private drawingPopup: PopupLayer | null = null;
  private readonly background: Sprite;
  private readonly pedestal: Node;
  private readonly rings: Sprite;
  private readonly cone: Sprite;
  private readonly logoAnim: ChromaticLogoAnim;
  private readonly logoParts = new Map<string, Sprite>();
  private readonly scan: Sprite;
  private readonly ringsOpacity: UIOpacity;
  private readonly scanOpacity: UIOpacity;
  private pedestalMotion: Tween<{ phase: number }> | null = null;
  private readonly iconLayer: Node;
  private readonly textLayer: Node;
  private readonly goldLabel: Label;
  private readonly goldRoller: NumberRoller;
  private readonly goldIcon: Sprite;
  private readonly goldFly: GoldFlyManager;
  private readonly damageText: DamageTextManager;
  private goldRun: Game['run'] | null = null;
  private readonly attackButton: Node;
  private readonly attackLayers: Sprite[];
  private rightMargin = 34;
  private combatControls = combatLayout();
  private readonly killProgress: Sprite;
  private readonly killProgressFrame: SpriteFrame;
  private skillHint: { key: SkillKey; until: number } | null = null;
  private growthOpen = false;
  private colorOpen = false;
  private confirmRebirth = false;
  private confirmReset = false;
  private confirmRecover = false;
  private readonly labels: Label[] = [];
  private used = 0;
  private boxes: HitBox[] = [];
  private chapterOpen = false;
  private buildOpen = false;
  private buildTab: 'equipment' | 'charm' | 'talent' = 'equipment';
  private loadoutSlot: BuildSlot = 0;
  private settingsOpen = false;
  private readonly lastAudibleVolume = { music: 1, effects: 1 };
  private tutorial = false;
  private tutorialPage = 0;
  private help = false;
  private confirmAbandon = false;
  private frames = new Map<string, SpriteFrame>();
  private icons: Sprite[] = [];
  private iconUsed = 0;
  private destroyed = false;
  private upgradeTab: 'attribute' | 'skill' | 'resistance' = 'attribute';
  constructor(
    private readonly root: Node,
    private readonly actions: Actions,
    private readonly assetsReady: () => void = () => {},
    private readonly preferences: Preferences = defaultPreferences(),
    private readonly bindPopupInput: (mask: Node) => void = () => {},
  ) {
    const backgroundNode = new Node('UIBackground'); backgroundNode.layer = Layers.Enum.UI_2D; root.addChild(backgroundNode);
    this.background = backgroundNode.addComponent(Sprite); this.background.sizeMode = Sprite.SizeMode.CUSTOM;
    backgroundNode.setPosition(VIEW_CENTER.x,VIEW_CENTER.y,0);
    const gate = backgroundNode.getComponent(UITransform)!;
    gate.setContentSize(PRISM_GATE.width,PRISM_GATE.height); backgroundNode.active = false;
    // Register the complete VFX stack to the surface in the background art, not the screen center.
    this.pedestal = new Node('Pedestal_Root'); this.pedestal.layer = Layers.Enum.UI_2D;
    this.pedestal.active = false; backgroundNode.addChild(this.pedestal);
    this.pedestal.setPosition((GOLD_RIM.u - .5) * gate.width, (.5 - GOLD_RIM.v) * gate.height, 0);
    this.rings = this.pedestalSprite('VFX_BaseRings',
      GOLD_RIM.width * gate.width / CYAN_RIM.width,
      GOLD_RIM.height * gate.height / (CYAN_RIM.height * RING_PERSPECTIVE), 0, true);
    this.rings.node.getComponent(UITransform)!.setAnchorPoint(CYAN_RIM.u, 1 - CYAN_RIM.v);
    this.rings.node.setScale(1, RING_PERSPECTIVE, 1);
    this.ringsOpacity = this.rings.node.addComponent(UIOpacity);
    this.ringsOpacity.opacity = RING_OPACITY;
    this.cone = this.pedestalSprite('VFX_BackCone', 252, 244, 118, true);
    this.cone.node.addComponent(UIOpacity).opacity = 140;
    // Layered logo; ChromaticLogoAnim replays its intro each time the lobby pedestal becomes active.
    const logoRoot = new Node('LogoRoot'); logoRoot.layer = Layers.Enum.UI_2D;
    this.pedestal.addChild(logoRoot); logoRoot.setPosition(0,LOGO_Y,0);
    logoRoot.addComponent(UITransform).setContentSize(LOGO_SIZE,LOGO_SIZE);
    const logoNodes = new Map<string, Node>();
    for (const part of LOGO_PARTS) {
      const node = new Node(part.node); node.layer = Layers.Enum.UI_2D;
      logoRoot.addChild(node); node.setPosition(part.x,part.y,0);
      const sprite = node.addComponent(Sprite); sprite.sizeMode = Sprite.SizeMode.CUSTOM;
      node.getComponent(UITransform)!.setContentSize(part.width,part.width);
      if (part.additive) {
        const blend = sprite as Sprite & { srcBlendFactor: gfx.BlendFactor; dstBlendFactor: gfx.BlendFactor };
        blend.srcBlendFactor = gfx.BlendFactor.SRC_ALPHA;
        blend.dstBlendFactor = gfx.BlendFactor.ONE;
      }
      this.logoParts.set(part.art, sprite); logoNodes.set(part.node, node);
    }
    this.logoAnim = logoRoot.addComponent(ChromaticLogoAnim);
    this.logoAnim.gemRed = logoNodes.get('GemRed') ?? null;
    this.logoAnim.gemGreen = logoNodes.get('GemGreen') ?? null;
    this.logoAnim.gemBlue = logoNodes.get('GemBlue') ?? null;
    this.logoAnim.triWhiteFrame = logoNodes.get('TriWhiteFrame') ?? null;
    this.logoAnim.triInnerCore = logoNodes.get('TriInnerCore') ?? null;
    this.logoAnim.slashTrail = logoNodes.get('SlashTrail') ?? null;
    this.logoAnim.reducedMotion = preferences.lowEffects;
    this.scan = this.pedestalSprite('VFX_FrontScanAndParticles', 220, 161, 0, true);
    this.scanOpacity = this.scan.node.addComponent(UIOpacity);
    const graphicsNode = new Node('Panels'); graphicsNode.layer = Layers.Enum.UI_2D; root.addChild(graphicsNode);
    this.baseGraphics = this.graphics = graphicsNode.addComponent(Graphics);
    this.iconLayer = new Node('UIArtwork'); this.iconLayer.layer = Layers.Enum.UI_2D; root.addChild(this.iconLayer);
    this.textLayer = new Node('UIWords'); this.textLayer.layer = Layers.Enum.UI_2D; root.addChild(this.textLayer);
    this.goldLabel = this.createLabel('GoldAmount');
    this.goldLabel.fontSize = 19; this.goldLabel.lineHeight = 27; this.goldLabel.isBold = true;
    this.goldLabel.color = color('#FFE19A');
    this.goldLabel.horizontalAlign = Label.HorizontalAlign.CENTER; this.goldLabel.verticalAlign = Label.VerticalAlign.CENTER;
    this.goldRoller = this.goldLabel.node.addComponent(NumberRoller);
    this.goldRoller.suffix = ' 金币';
    this.goldLabel.node.active = false;
    const goldIconNode = new Node('GoldIcon'); goldIconNode.layer = Layers.Enum.UI_2D;
    this.textLayer.addChild(goldIconNode);
    this.goldIcon = goldIconNode.addComponent(Sprite); this.goldIcon.sizeMode = Sprite.SizeMode.CUSTOM;
    goldIconNode.active = false;
    const damageLayer = new Node('VFX_DamageTextLayer'); damageLayer.layer = Layers.Enum.UI_2D;
    const canvas = root.parent!;
    canvas.addChild(damageLayer);
    damageLayer.setSiblingIndex(root.getSiblingIndex());
    damageLayer.addComponent(UITransform).setContentSize(1280, 720);
    this.damageText = damageLayer.addComponent(DamageTextManager);
    this.damageText.textLayer = damageLayer;
    resources.load('prefabs/Item_DamageText', Prefab, (error, prefab) => {
      if (error || this.destroyed) return;
      this.damageText.damageLabelPrefab = prefab;
      this.damageText.warmPool();
    });
    const goldLayer = new Node('VFX_GoldLayer'); goldLayer.layer = Layers.Enum.UI_2D;
    root.parent!.addChild(goldLayer);
    goldLayer.addComponent(UITransform).setContentSize(1280, 720);
    this.goldFly = goldLayer.addComponent(GoldFlyManager);
    this.goldFly.targetGoldIcon = goldIconNode;
    this.goldFly.effectLayer = goldLayer;
    resources.load('prefabs/Item_FlyGold', Prefab, (error, prefab) => {
      if (error || this.destroyed) return;
      this.goldFly.goldCoinPrefab = prefab;
      this.goldFly.warmPool();
      this.assetsReady();
    });
    // Runtime HUD, no battle Prefab: retain a direct reference rather than a pooled icon/path lookup.
    const waveNode = new Node('BattleWaveProgress'); waveNode.layer = Layers.Enum.UI_2D; this.iconLayer.addChild(waveNode);
    const fillNode = new Node('KillFill'); fillNode.layer = Layers.Enum.UI_2D; waveNode.addChild(fillNode);
    this.killProgressFrame = new SpriteFrame(); this.killProgressFrame.texture = builtinResMgr.get<Texture2D>('white-texture');
    // The built-in white image is memory-backed, not a DOM image for dynamic-atlas texSubImage2D.
    this.killProgressFrame.packable = false;
    this.killProgress = fillNode.addComponent(Sprite); this.killProgress.spriteFrame = this.killProgressFrame;
    this.killProgress.type = Sprite.Type.FILLED; this.killProgress.fillType = Sprite.FillType.HORIZONTAL;
    this.killProgress.fillStart = 0; this.killProgress.fillRange = 0; this.killProgress.sizeMode = Sprite.SizeMode.CUSTOM;
    this.killProgress.color = color('#5CE4E0'); fillNode.active = false;
    for (const name of [...LOGO_PARTS.map(part => part.art), 'title', 'prism-gate', 'lobby-gate', 'expedition-face', 'lobby-rings', 'lobby-cone', 'lobby-scan']) resources.load(`art/${name}/texture`, Texture2D, (error, texture) => {
      if (error || this.destroyed) return;
      const frame = new SpriteFrame(); frame.texture = texture; this.frames.set(name, frame);
      const logoPart = this.logoParts.get(name);
      if (logoPart) {
        logoPart.spriteFrame = frame;
        const box = logoPart.node.getComponent(UITransform)!;
        box.setContentSize(box.width, box.width * texture.height / texture.width);
      }
      else if (name === 'lobby-rings') this.rings.spriteFrame = frame;
      else if (name === 'lobby-cone') this.cone.spriteFrame = frame;
      else if (name === 'lobby-scan') this.scan.spriteFrame = frame;
      this.assetsReady();
    });
    this.attackButton = new Node('Btn_Attack'); this.attackButton.layer = Layers.Enum.UI_2D;
    this.iconLayer.addChild(this.attackButton); this.attackButton.active = false;
    this.attackLayers = ['Ring_AutoAura','Ring_ManualAim','Bg_BaseFrame','Icon_Shard'].map(name => {
      const node = new Node(name); node.layer = Layers.Enum.UI_2D; this.attackButton.addChild(node);
      const sprite = node.addComponent(Sprite); sprite.sizeMode = Sprite.SizeMode.CUSTOM;
      return sprite;
    });
    const icons = ['r','g','b','k','coin','point','coin-small','point-small','coin-badge','coin-badge-hud','point-badge','bomb','pulse','core', ...Object.values(ATTACK_ART),
      'system-frame','system-settings','system-help','combat-shop','combat-pause','combat-shop-ready',...EQUIPMENT_IDS.map(id=>`build-${id}`),...CHARM_IDS.map(id=>`build-${id}`)];
    for (const name of icons) resources.load(`art/icons/${name}/texture`, Texture2D, (error, texture) => {
      if (error || this.destroyed) return;
      const frame = new SpriteFrame(); frame.texture = texture; this.frames.set(name, frame);
      this.assetsReady();
    });
  }
  click(point: Point): boolean {
    if (this.popupInputLocked) return true;
    for (let i = this.boxes.length - 1; i >= 0; i--) {
      const b = this.boxes[i];
      if (this.boxContains(point,b)) {
        if (b.enabled) b.action();
        return true;
      }
    }
    return this.blocking;
  }
  private boxContains(point: Point, b: HitBox): boolean {
    if (b.shape === 'circle') return containsControl(point,{x:b.x+b.w/2,y:b.y+b.h/2,radius:b.w/2});
    return point.x>=b.x && point.x<=b.x+b.w && point.y>=b.y && point.y<=b.y+b.h;
  }
  hitTest(point: Point): boolean { return this.boxes.some(b => this.boxContains(point,b)); }
  private pressedPoint: Point | null = null;
  /** Visual-only press state; click() still fires on release. */
  press(point: Point): void { this.pressedPoint = { x: point.x, y: point.y }; this.dragLastX = point.x; }
  release(): void { this.pressedPoint = null; this.dragLastX = null; }
  private chapterPick: typeof CHAPTER_IDS[number] | null = null;
  private chapterScroll = 0;
  private dragLastX: number | null = null;
  private moreShakeAt = -9;
  /** Horizontal drag inside the chapter card band scrolls the list. */
  drag(point: Point): void {
    if (this.chapterOpen && this.dragLastX !== null && point.y > 280 && point.y < 590) this.chapterScroll += point.x - this.dragLastX;
    this.dragLastX = point.x;
  }
  private isPressed(x: number, y: number, w: number, h: number): boolean {
    const p = this.pressedPoint;
    return !!p && !this.popupInputLocked && p.x >= x && p.x <= x + w && p.y >= y && p.y <= y + h;
  }
  get showingSettings(): boolean { return this.settingsOpen; }
  get blocking(): boolean { return this.chapterOpen || this.growthOpen || this.colorOpen || this.buildOpen || this.help || this.confirmAbandon || this.confirmRebirth || this.confirmReset || this.confirmRecover || this.settingsOpen || this.tutorial; }
  private get topPopup(): PopupLayer | undefined { return this.popupStack[this.popupStack.length - 1]; }
  get popupInputLocked(): boolean { return this.popupStack.some(popup => popup.anim.isAnimating); }
  dismiss(): boolean {
    const top = this.topPopup;
    if (!top) return false;
    this.closePopup(top.dismiss);
    return true;
  }
  private closePopup(onClosed: () => void): void {
    const top = this.topPopup;
    if (!top || top.anim.isClosing) return;
    top.anim.reducedMotion = this.preferences.lowEffects;
    top.anim.playClose(() => {
      this.boxes = [];
      onClosed();
      this.assetsReady();
    });
  }
  private finishTutorial(): void { this.tutorial = false; this.actions.settings({ tutorialSeen: true }); }
  volumeControlAt(point: Point): VolumeChannel | null {
    if (this.popupInputLocked || this.topPopup !== this.popups.get('SettingsPopup') || !this.settingsOpen || point.x < VOLUME_TRACK.left - 14 || point.x > VOLUME_TRACK.right + 14) return null;
    return VOLUME_CHANNELS.find(key => Math.abs(point.y - VOLUME_TRACK[key]) <= 23) ?? null;
  }
  dragVolume(key: VolumeChannel, x: number): void {
    if (!this.settingsOpen) return;
    const fraction = (x - VOLUME_TRACK.left) / (VOLUME_TRACK.right - VOLUME_TRACK.left);
    const value = Math.round(Math.max(0, Math.min(1, fraction)) * 100) / 100;
    this.setVolume(key, value, false);
  }
  private setVolume(key: VolumeChannel, value: number, persist = true): void {
    if (value > 0) this.lastAudibleVolume[key] = value;
    if (this.preferences[key] !== value) this.actions.settings({ [key]: value }, persist);
  }
  private toggleVolume(key: VolumeChannel): void {
    const current = this.preferences[key];
    if (current > 0) this.lastAudibleVolume[key] = current;
    this.setVolume(key, current > 0 ? 0 : this.lastAudibleVolume[key]);
  }
  private sideSpace = 0;
  render(game: Game, joystick: JoystickState, storage: StorageState, rightSafeMargin: number, time: number, sideSpace = 0, audioStatus = '', controls: CombatLayout = combatLayout()): void {
    this.combatControls = controls;
    const {left, right, top, bottom} = controls.viewport;
    this.goldFly.node.getComponent(UITransform)!.setContentSize(right - left, top - bottom);
    this.damageText.node.getComponent(UITransform)!.setContentSize(right - left, top - bottom);
    this.sideSpace = sideSpace;
    this.rightMargin = Math.max(34,rightSafeMargin);
    const lobby = game.phase === 'lobby';
    const backdrop = this.frames.get(lobby ? 'lobby-gate' : 'prism-gate') ?? null;
    this.background.node.active = !!backdrop && (lobby || game.phase === 'dead' || game.phase === 'victory');
    this.background.spriteFrame = backdrop;
    // Cover the real window width in the lobby; the pedestal is a child, so it scales with the art.
    const cover = lobby ? Math.max(1, (right - left) / PRISM_GATE.width, (top - bottom) / PRISM_GATE.height) : 1;
    this.background.node.setScale(cover, cover, 1);
    this.popupStack = [];
    this.goldLabel.node.parent = this.textLayer;
    this.used = 0; this.iconUsed = 0; this.boxes = []; this.baseGraphics.clear();
    this.killProgress.node.active = false;
    if (game.phase !== 'battle' || this.blocking) this.attackButton.active = false;
    this.showPedestal(game.phase === 'lobby' && this.background.node.active);
    if (lobby) this.lobby(game,time);
    else if (game.phase === 'shop') {
      // Keep the 3D battlefield behind the modal, without HUD sprites or combat labels above it.
      if (!this.confirmRebirth && !this.confirmRecover) this.drawPopup('ShopPopup', 154, () => this.shop(game), this.actions.closeShop);
    }
    else if (game.phase === 'paused') {
      this.battleWorld(game,time,joystick); this.hud(game); this.battleSkills(game,time);
      this.drawPopup('PausePopup', 225, () => this.paused(game), this.actions.resume);
    }
    else if (game.phase === 'dead' || game.phase === 'victory') this.result(game);
    else {
      this.battleWorld(game, time, joystick);
      this.hud(game);
      this.battleSkills(game, time);
    }
    this.storageStatus(storage);
    if (this.growthOpen) this.drawPopup('GrowthPopup', 225, () => this.growthModal(game), () => { this.growthOpen = false; });
    if (this.colorOpen) this.drawPopup('ColorPopup', 225, () => this.colorModal(game), () => { this.colorOpen = false; }, 378);
    if (this.chapterOpen) this.drawPopup('ChapterPopup', 225, () => this.chapterModal(game), () => { this.chapterOpen = false; }, 371);
    if (this.buildOpen) this.drawPopup('BuildPopup', 225, () => this.buildModal(game), () => { this.buildOpen = false; });
    if (this.help) this.drawPopup('HelpPopup', 225, () => this.helpModal(), () => { this.help = false; }, 371);
    if (this.confirmAbandon) this.drawPopup('AbandonPopup', 225, () => this.abandonModal(), () => { this.confirmAbandon = false; }, 366);
    if (this.settingsOpen) this.drawPopup('SettingsPopup', 183, () => this.settingsModal(audioStatus), () => { this.settingsOpen = false; });
    if (this.confirmRebirth) this.drawPopup('RebirthPopup', 225, () => this.rebirthModal(game), () => { this.confirmRebirth = false; }, 364);
    if (this.confirmReset) this.drawPopup('ResetTalentsPopup', 225, () => this.resetModal(game), () => { this.confirmReset = false; }, 364);
    if (this.confirmRecover) this.drawPopup('RecoverPopup', 225, () => this.recoverModal(), () => { this.confirmRecover = false; }, 364);
    if (this.tutorial) this.drawPopup('TutorialPopup', 225, () => this.tutorialModal(), () => this.finishTutorial());
    for (const popup of this.popups.values()) {
      if (!this.popupStack.includes(popup)) popup.anim.node.active = false;
    }
    this.updateGold(game);
    this.updateDamageText(game);

    for (let i = this.used; i < this.labels.length; i++) this.labels[i].node.active = false;
    for (let i = this.iconUsed; i < this.icons.length; i++) this.icons[i].node.active = false;
  }
  private pedestalSprite(name: string, width: number, height: number, y: number, additive: boolean): Sprite {
    const node = new Node(name); node.layer = Layers.Enum.UI_2D;
    this.pedestal.addChild(node); node.setPosition(0,y,0);
    const sprite = node.addComponent(Sprite); sprite.sizeMode = Sprite.SizeMode.CUSTOM;
    node.getComponent(UITransform)!.setContentSize(width,height);
    if (additive) {
      // Public UIRenderer accessors are omitted from the 3.8.8 bundled declarations.
      const blend = sprite as Sprite & { srcBlendFactor: gfx.BlendFactor; dstBlendFactor: gfx.BlendFactor };
      blend.srcBlendFactor = gfx.BlendFactor.SRC_ALPHA;
      blend.dstBlendFactor = gfx.BlendFactor.ONE;
    }
    return sprite;
  }
  private showPedestal(visible: boolean): void {
    // Set before activation so the logo's onEnable already honours low-effects mode.
    this.logoAnim.setReducedMotion(this.preferences.lowEffects);
    this.pedestal.active = visible;
    const moving = visible && !this.preferences.lowEffects;
    this.scan.node.active = moving;
    if (moving && !this.pedestalMotion) {
      const clock = { phase: 0 };
      const update = () => {
        // Pulse brightness without scaling the ring away from the painted rim.
        const pulse = Math.sin(2 * Math.PI * clock.phase);
        this.ringsOpacity.opacity = Math.round(RING_OPACITY + 28 * pulse);
        this.scan.node.setPosition(0,140 * clock.phase,0);
        this.scanOpacity.opacity = Math.round(255 * (1 - clock.phase));
      };
      update();
      this.pedestalMotion = tween(clock).repeatForever(tween<{ phase: number }>().to(2.4,{ phase: 1 },{ onUpdate: update }).set({ phase: 0 })).start();
    } else if (!moving && this.pedestalMotion) {
      this.pedestalMotion.stop(); this.pedestalMotion = null;
      this.ringsOpacity.opacity = RING_OPACITY;
    }
  }
  private lobby(game: Game, time: number): void {
    const viewport = this.combatControls.viewport;
    const { left, right, width, bottom, titleY, settings, help } = lobbyLayout(viewport,this.rightMargin);
    const rightX = right - width;
    this.lobbyTime = time;
    this.rect(Math.min(-this.sideSpace,viewport.left)-30,Math.min(0,viewport.bottom),Math.max(1340+2*this.sideSpace,viewport.right-viewport.left+60),Math.max(720,viewport.top)-Math.min(0,viewport.bottom),color(P.bg,74));
    const theme=game.run.chapter==='garden'?'#79F3CA':P.cyan;
    const tY=Math.min(627,titleY-12), moving=!this.preferences.lowEffects;
    const clock=moving?time:0;
    // Fade the side aisles into the original gate, leaving the altar unobscured.
    const edge=Math.min(viewport.left,-this.sideSpace)-30;
    const band=(left+width+50-edge)/16;
    for(let i=0;i<16;i++){
      const shade=color('#061422',Math.round(198*(1-(i/16)**3)));
      this.rect(edge+i*band,viewport.bottom,band+.5,viewport.top-viewport.bottom,shade);
      this.rect(1280-edge-(i+1)*band,viewport.bottom,band+.5,viewport.top-viewport.bottom,shade);
    }
    this.polygon(left+15,tY,14,4,color(theme,45),0,P.gold);
    this.polygon(left+15,tY,6,4,theme,0);
    this.picture('title',left+159,tY,274,65);
    if(!this.frames.has('title'))this.text('四色割草',left+42,tY,42,P.text,width-42,true,'left',58);
    this.text('P R I S M    E X P E D I T I O N',left+2,tY-45,15,P.gold,width,true,'left',22);
    this.line(left,tY-73,left+width*.88,tY-73,color(theme,82),1);
    this.currencyBadge('point',settings.x-166,settings.y+settings.width/2,148,`${game.profile.points} 永久点`,17);
    this.systemButton('settings',settings.x,settings.y,settings.width,'设置',()=>{this.settingsOpen=true;});
    this.systemButton('help',help.x,help.y,help.width,'帮助',()=>{this.help=true;});

    const progress = game.profile.chapters[game.run.chapter];
    const high=progress.highestWave,waves=game.chapter.waves;
    const bosses=this.lobbyBosses(game);
    const nextBoss=bosses.find(n=>n>high);
    this.polygon(left+7,472,6,4,theme,0);
    this.text(`CHAPTER   ${String(game.chapter.number).padStart(2,'0')}`,left+26,472,18,theme,width-26,true);
    this.text(game.chapter.name,left,416,50,P.text,width,true,'left',68);
    this.text(`最高纪录   ${high} / ${waves} 波`,left,354,19,P.text,width-78,true);
    this.text(`${Math.round(100*high/waves)}%`,left+width-76,354,21,theme,76,true,'right');
    this.bar(left+5,319,width-10,5,high/waves,theme);
    for(const wave of bosses)this.polygon(left+5+(width-10)*wave/waves,321,6,4,wave<=high?P.gold:'#122B40',0,wave===nextBoss?theme:'#819BA9');
    this.bevel(left,224,204,54,'#142F41','#518798',10);
    this.text('选择章节   ›',left,251,20,P.text,204,true,'center');
    this.boxes.push({x:left,y:224,w:204,h:54,enabled:true,action:()=>{this.chapterOpen=true;this.chapterPick=null;}});
    const goalY=bottom+62;
    this.line(left,goalY-48,left,goalY+49,P.gold,3);
    this.text(nextBoss?'下一目标':'章节完成',left+19,goalY+32,17,P.gold,width-20,true);
    this.text(nextBoss?`第 ${nextBoss} 波 · 首领挑战`:`已通关 ${progress.clears} 次`,left+19,goalY,22,P.text,width-20,true);
    const reward=EQUIPMENT_IDS.find(id=>EQUIPMENT[id].wave===nextBoss && game.profile.highestWave<EQUIPMENT[id].wave);
    this.text(!nextBoss?'全部首领已击败':reward?`解锁装备 · ${EQUIPMENT[reward].name}`:'首通额外获得 5 回响精华',left+19,goalY-33,16,P.muted,width-20);

    const [a,b]=game.profile.build.equipment;
    const linked=a&&b&&gearStars(game.profile,a)>0&&gearStars(game.profile,b)>0;
    const ratio=game.ratio,black=isBlack(ratio);
    const primary=COLORS.reduce((p,c)=>ratio[c]>ratio[p]?c:p);
    const hues=['#FF7080','#60E5AB','#76ABFF','#FFF1CE','#C38EFF','#FFC65A'];
    const orbit=linked?[hues[EQUIPMENT_IDS.indexOf(a)],hues[EQUIPMENT_IDS.indexOf(b)]]:[black?'#BC8CFF':HEX[primary],theme];
    this.lobbyOrbit(clock,orbit,black,game.run.chapter==='garden');
    this.boxes.push({x:478,y:220,w:324,h:316,enabled:true,action:()=>{this.colorOpen=true;}});
    const base=bottom+8;
    this.text(linked?this.gearPairLabel(game).split(' · ')[0]:`${COLOR_NAMES[game.profile.mainColor]}色晶核  ›`,470,base+99,21,P.gold,340,true,'center',28);
    this.text(linked?`${EQUIPMENT[a].name} × ${EQUIPMENT[b].name}`:'初始主色',460,base+69,16,P.text,360,false,'center',22);
    this.boxes.push({x:472,y:base+51,w:336,h:65,enabled:true,action:()=>{this.colorOpen=true;}});
    this.ratioBar(ratio,488,base+40,304,true);

    const talents=availableTalents(game.profile);
    const canEnhance=!game.hasCheckpoint&&EQUIPMENT_IDS.some(id=>{
      const lv=gearLevel(game.profile,id),cost=gearCost(lv);
      return game.profile.highestWave>=EQUIPMENT[id].wave&&lv<30&&game.profile.gearShards>=cost.shards&&game.profile.gearEssence>=cost.essence;
    });
    const tabs=['growth','equipment','charm','talent'] as const;
    tabs.forEach((tab,i)=>{
      const y=bottom+450-i*82,cx=rightX+39,ink=[P.gold,'#FFAE73',theme,'#C4ACFF'][i];
      this.rect(rightX+38,y-33,width-38,66,color('#19364B',160));
      this.line(cx,y-33,right-6,y-33,color(ink,80),1);
      this.polygon(cx,y,34,4,'#0A1928',0,'#557287');
      if(i===0)this.icon('point',cx,y,38);
      else if(i===1)this.icon('build-ivoryPlating',cx,y,43);
      else if(i===2)this.icon('build-echoWard',cx,y,42);
      else for(const [dx,dy] of [[0,14],[-13,-9],[13,-9],[0,0]]){
        this.line(cx,y,cx+dx,y+dy,ink,2);this.polygon(cx+dx,y+dy,4,4,ink,0);
      }
      this.text(['永久成长','远征装备','战术符咒','远征天赋'][i],rightX+91,y,23,P.text,width-170,true);
      if(!game.hasCheckpoint && ((i===0&&game.profile.points>0)||(i===1&&canEnhance)))this.polygon(right-75,y,5,4,ink,0);
      if(i===3&&talents>0)this.text(`${talents} 点`,right-111,y,16,ink,66,true,'right');
      this.line(right-27,y+7,right-20,y,ink,2);this.line(right-20,y,right-27,y-7,ink,2);
      this.boxes.push({x:rightX,y:y-34,w:width,h:68,enabled:true,action:()=>{
        if(tab==='growth'){this.growthOpen=true;return;}
        this.gearFocus=null;this.gearHelp=false;this.loadoutFocus=null;this.buildTab=tab;this.buildOpen=true;
      }});
    });
    this.expeditionButton(rightX,bottom+26,width,72,game.hasCheckpoint?`继续远征 · 第 ${game.run.completed+1} 波`:'开始远征',time);
    this.text(game.hasCheckpoint?'本局进度已保留 · 构筑暂锁定':`${game.chapter.name} · ${waves} 波`,rightX,bottom,15,P.muted,width,false,'center');
  }
  private readonly bossNodes=new Map<string,number[]>();
  private lobbyBosses(game:Game):number[]{
    const chapter=game.run.chapter;
    let nodes=this.bossNodes.get(chapter);
    if(!nodes){
      nodes=[];
      for(let n=1;n<=game.chapter.waves;n++)if(waveConfig(n,chapter).boss)nodes.push(n);
      this.bossNodes.set(chapter,nodes);
    }
    return nodes;
  }
  private lobbyOrbit(time:number,hues:string[],black:boolean,garden:boolean):void {
    const radius=206+Math.sin(time*1.8)*3;
    for(let i=0;i<2;i++){
      const start=time*(garden?.24:.18)+i*Math.PI+.3;
      const tint=black&&i===0?'#CE94FF':hues[i];
      for(let j=0;j<=20;j++){
        const a=start+j*.064,x=640+radius*Math.cos(a),y=406+radius*Math.sin(a);
        if(j)this.line(640+radius*Math.cos(a-.064),406+radius*Math.sin(a-.064),x,y,color(tint,28+j*6),1.4);
        if(j===20||j===13)this.polygon(x,y,j===20?5:3,4,j===20?P.gold:tint,0);
      }
    }
  }
  private awakeningFrame(x:number,w:number,tint:string,cy:number,r:number):void {
    const cx=x+w/2;
    this.bevel(x,183,w,310,'#0B1C2E',undefined,12);
    this.bevel(x,183,w,310,color(tint,12),color(tint,105),12);
    this.circle(cx,cy,r,color(tint,17),true);
    this.circle(cx,cy,r,color(tint,92),false,1.4);
    for(const side of [-1,1])this.polygon(cx+side*(r+9),cy,3.5,4,color(tint,155),0);
  }
  private awakeningAction(x:number,w:number,tint:string,label:string,enabled:boolean,action:()=>void):void {
    this.bevel(x+12,195,w-24,43,enabled?tint:'#172D3E',enabled?undefined:'#2F4659',8);
    this.text(label,x+12,216.5,w<200?17:18,enabled?'#071829':'#9BAEBF',w-24,true,'center',25);
    this.boxes.push({x:x+12,y:195,w:w-24,h:43,enabled,action});
  }
  private growthModal(game: Game): void {
    this.panel(48,62,390,554,P.line,false);
    this.text('永久成长',76,570,30,P.text,154,true,'left');
    this.text('局外觉醒 · 永久保留',230,570,17,P.gold,180,false,'right');
    this.growthStats(game);
    this.button(76,88,334,52,'返回大厅',()=>this.dismiss(),P.line);
    this.panel(464, 62, 768, 554, P.gold, false);
    this.icon('point', 501, 583, 34);
    this.text('晶 核 觉 醒', 530, 583, 28, P.text, 330, true);
    this.currencyBadge('point',1064,583,140,`${game.profile.points} 永久点`,17);
    this.tabs(486, 506, 720, this.upgradeTab, tab => { this.upgradeTab = tab; });
    const palette=['#FF7182','#49E6AA','#72ADFF','#C2AFED'];
    if (this.upgradeTab === 'attribute') {
      for (let i = 0; i < 3; i++) {
        const c=COLORS[i],x=486+i*244,tint=palette[i],level=game.profile.attributes[c];
        this.awakeningFrame(x,232,tint,432,47);
        this.icon(c,x+116,432,92);
        this.text(['赤焰之核','翠光之核','苍蓝之核'][i],x,363,23,tint,232,true,'center',30);
        this.text(`Lv. ${level}`,x,328,26,P.text,232,true,'center',30);
        this.text(`该色增伤 +${level*5}%`,x,292,18,P.text,232,false,'center',24);
        this.text('每级增伤 +5% · 权重 +1',x,262,15,P.muted,232,false,'center',21);
        this.awakeningAction(x,232,tint,'成长 +1  /  1 点',!game.hasCheckpoint && game.profile.points>=1,
          ()=>this.actions.upgrade({kind:'attribute',color:c}));
      }
    } else if (this.upgradeTab === 'skill') {
      for (let i = 0; i < 2; i++) {
        const key: SkillKey = i === 0 ? 'bomb' : 'pulse', x = 486 + i * 366, level = game.profile.skills[key];
        const tint=palette[i],cost=level<10?pricePermanentSkill(level):0;
        this.awakeningFrame(x,354,tint,432,47);
        this.icon(key,x+177,432,82);
        this.text(`${SKILLS[key].name} · 永久强化`,x,363,23,tint,354,true,'center',30);
        this.text(`等级 ${level} / 10`,x,328,24,P.text,354,true,'center',30);
        this.text('每级基础伤害 +12% · 范围 +4',x,292,17,P.text,354,false,'center',24);
        this.text('需在局内商店购买技能后才能释放',x,262,15,P.muted,354,false,'center',21);
        this.awakeningAction(x,354,tint,level>=10?'已满级':`强化  /  ${cost} 点`,!game.hasCheckpoint && level<10 && game.profile.points>=cost,
          ()=>this.actions.upgrade({kind:'skill',skill:key}));
      }
    } else {
      for (let i = 0; i < 4; i++) {
        const c: DamageColor = (['r', 'g', 'b', 'k'] as const)[i], x = 486 + i * 183;
        const offer = permanentOffer(game.profile, { kind: 'resistance', color: c });
        const tint=palette[i];
        this.awakeningFrame(x,171,tint,432,42);
        this.icon(c,x+85.5,432,76);
        this.text(`${COLOR_NAMES[c]}抗`,x,363,23,tint,171,true,'center',30);
        this.text(`${game.profile.resistanceLevels[c]*25}`,x,328,27,P.text,171,true,'center',31);
        this.text('每级抗性 +25',x,292,17,P.text,171,false,'center',24);
        this.text('总抗性上限 350',x,262,15,P.muted,171,false,'center',21);
        this.awakeningAction(x,171,tint,offer.capped?'已满级':'+25 / 2 点',!game.hasCheckpoint && !offer.capped && game.profile.points>=2,
          ()=>this.actions.upgrade({kind:'resistance',color:c}));
      }
    }
    this.text('三色共鸣', 486, 151, 17, P.gold, 130, true);
    this.ratioBar(game.ratio, 615, 153, 585);
    this.text(game.hasCheckpoint ? '征战中：当前构筑已锁定，结束试炼后可继续觉醒。' : '三色均衡，唤醒黑曜之力。永久成长于下次出战生效。', 486, 111, 18, P.muted, 722);
  }
  /** Left column of the permanent-growth popup: live totals (permanent + equipment), highlighting the section the open tab changes. */
  private growthStats(game:Game):void {
    const x=64,w=358,top=532,bottom=160,inner=x+18,innerW=w-36;
    const tab=this.upgradeTab,bonus=game.bonuses,res=game.resistance,mod=game.modifiers;
    const pct=(v:number):string=>{const r=Math.round(v*100);return `${r>0?'+':''}${r}%`;};
    const hint=(y:number,h:number,on:boolean):void=>{if(on)this.bevel(x+8,y,w-16,h,color(P.gold,20),color(P.gold,90),8);};
    this.bevel(x,bottom-4,w,top-bottom,'#020A13',undefined,14);
    this.bevel(x,bottom,w,top-bottom,color('#0C1B2B',240),'#52677D',14);

    const group=(y:number,title:string,active:boolean,colors:readonly DamageColor[],damage:boolean):void=>{
      hint(y,108,active);
      this.text(title,inner,y+87,16,active?P.gold:P.muted,innerW,true,'left',22);
      const cw=innerW/colors.length;
      colors.forEach((c,i)=>{
        const cx=inner+i*cw;
        const value=damage&&c!=='k'?pct(bonus.colorIncrease[c]):`${res[c]}`;
        this.text(value,cx,y+53,24,HEX[c],cw,true,'center',30);
        this.text(`${COLOR_NAMES[c]}${damage?'色':'抗'}`,cx,y+22,15,P.muted,cw,false,'center',20);
      });
    };
    group(414,'三色增伤',tab==='attribute',COLORS,true);
    group(298,'抗性 · 上限 350',tab!=='attribute'&&tab!=='skill',['r','g','b','k'],false);
    this.line(inner,290,inner+innerW,290,color(P.gold,100),1);

    hint(170,36,tab==='skill');
    const skillText=(key:SkillKey):string=>{const lv=game.profile.skills[key];return `Lv.${lv} +${lv*12}%`;};
    const rows:[string,string,string?][][]=[
      [['生命',`${game.maxHp}`],['承伤',pct(mod.damageTaken),mod.damageTaken>0?'#E58F91':undefined]],
      [['普攻速度',pct(mod.attackSpeed)],['全局增伤',pct(bonus.increase)]],
      [[SKILLS.bomb.name,skillText('bomb')],[SKILLS.pulse.name,skillText('pulse')]],
    ];
    const colW=innerW/2-12;
    rows.forEach((pair,row)=>pair.forEach((entry,col)=>{
      const ex=inner+col*(colW+24),ey=264-row*38;
      this.text(entry[0],ex,ey,16,P.muted,colW,false,'left',22);
      this.text(entry[1],ex,ey,16,entry[2]??P.text,colW,true,'right',22);
    }));
  }
  private drawSkillBurst(kind: SkillKey, x: number, y: number, range: number, t: number, accent: Color): void {
    const low = this.preferences.lowEffects;
    const fade = 1 - t;
    const ink = (hex: string, opacity: number): Color => color(hex, Math.round(opacity * fade));
    // Damage is immediate; mark the full footprint even before the moving front arrives.
    this.circle(x, y, range, ink(kind === 'bomb' ? '#FF9664' : '#57FFD0', 105), false, 1.5);
    if (kind === 'bomb') {
      const front = range * (1 - 0.82 * fade ** 4);
      const hot = ink('#FFF0AE', 255), ember = ink('#FF572F', 220);
      this.circle(x, y, front, ink('#FF421E', 58), true);
      this.circle(x, y, front, ember, false, 2 + 10 * fade ** 2);
      this.circle(x, y, front * 0.96, hot, false, 1 + 2 * fade);
      const flash = Math.max(0, 1 - t / 0.38);
      if (flash > 0) this.circle(x, y, front * 0.72, color('#FFF4CA', Math.round(215 * flash)), true);
      const count = low ? 6 : 16;
      for (let i = 0; i < count; i++) {
        const a = i * 2.4 + 0.23, dx = Math.cos(a), dy = Math.sin(a);
        const d = front * (0.59 + (i * 7 % 11) * 0.035);
        const tail = d * (1 - 0.74 * fade ** 2);
        const px = x + dx * d, py = y + dy * d;
        this.line(x + dx * tail, y + dy * tail, px, py, i % 2 ? hot : ember, 1 + 4 * fade);
        if (!low) this.polygon(px, py, 1 + (5 + i % 4) * fade, 3, i % 3 ? hot : accent, a + t * 5);
      }
      return;
    }

    // Delayed echoes trail the crest, all anchored at the original cast position.
    const front = range * (1 - 0.86 * fade ** 2);
    this.circle(x, y, front, ink('#19F5AE', 28), true);
    this.circle(x, y, front, ink('#00DEA8', 125), false, 4 + 13 * fade);
    this.circle(x, y, front, ink('#D4FFF3', 255), false, 2 + 2 * fade);
    for (let i = 1; i <= (low ? 1 : 2); i++) {
      const delay = i * 0.16;
      if (t <= delay) continue;
      const p = (t - delay) / (1 - delay);
      this.circle(x, y, range * (1 - (1 - p) ** 2), ink('#61FFCA', 220), false, 1 + 5 * fade);
    }
    if (low) return;
    const mint = ink('#ACFFDE', 245);
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4 + t * 0.85, dx = Math.cos(a), dy = Math.sin(a);
      const tip = front * 0.94, base = front * 0.83, wing = base * 0.085;
      for (const side of [-1, 1]) {
        this.line(x + dx * base - dy * wing * side, y + dy * base + dx * wing * side,
          x + dx * tip, y + dy * tip, mint, 1 + 2 * fade);
      }
      this.polygon(x + dx * front, y + dy * front, 2 + 4 * fade, 4, accent, a);
    }
  }

  private colorModal(game:Game):void {
    this.panel(134,112,1012,532,P.gold,false);
    this.text('初 始 主 色',164,602,30,P.text,790,true);
    this.text('未获得颜色属性时，使用所选初始色',164,558,18,P.muted,790);
    this.button(1050,582,62,42,'关闭',()=>this.dismiss(),P.line);
    const locked=game.hasCheckpoint||game.phase!=='lobby';
    for(let i=0;i<3;i++){
      const c=COLORS[i],x=164+i*322,selected=game.profile.mainColor===c;
      const tint=['#FF7182','#49E6AA','#72ADFF'][i],cx=x+152,cy=444;
      this.bevel(x,218,304,298,'#0B1C2E',undefined,14);
      this.bevel(x,218,304,298,color(HEX[c],selected?36:10),selected?tint:'#30485E',14);
      this.circle(cx,cy,55,color(tint,selected?28:13),true);
      this.circle(cx,cy,55,color(tint,selected?165:65),false,1.5);
      for(const side of [-1,1])this.polygon(cx+side*64,cy,4,4,color(tint,selected?235:125),0);
      this.icon(c,cx,cy,selected?110:100);
      this.text(['红 · 火力','绿 · 攻速','蓝 · 控制'][i],x+12,362,25,tint,280,true,'center',32);
      this.text(['提高该色伤害占比','提高普攻频率','命中降低敌人攻速'][i],x+12,324,18,P.muted,280,false,'center',26);
      const ink=selected?'#071829':locked?P.muted:tint;
      this.bevel(x+22,237,260,48,selected?tint:color(tint,locked?9:30),undefined,8);
      if(selected){
        this.line(cx-50,261,cx-45,256,ink,3);
        this.line(cx-45,256,cx-35,267,ink,3);
      }
      this.text(selected?'当前主色':locked?'远征锁定':'选择此色',x+22+(selected?12:0),261,19,ink,260,true,'center',26);
      this.boxes.push({x,y:218,w:304,h:298,enabled:!locked&&!selected,action:()=>this.actions.mainColor(c)});
    }
    this.text(game.hasCheckpoint?'进行中的远征已锁定初始色。':'加点或装备提供颜色属性后，攻击只按实际三色属性配比。',164,170,18,P.muted,948,false,'center');
  }
  private chapterModal(game: Game): void {
    const t = this.lobbyTime, X = 100, W = 1080, Y = 70, H = 580;
    this.panel(X, Y, W, H, P.gold);
    this.text('选择章节', X + 40, 612, 30, P.text, 400, true);
    const unlockedCount = CHAPTER_IDS.filter(id => chapterUnlocked(game.profile, id)).length;
    this.text(`已解锁 ${unlockedCount} / ${CHAPTER_IDS.length}`, X + W - 260, 612, 17, P.muted, 220, false, 'right');
    const pick = this.chapterPick ?? game.run.chapter;
    const cw = 250, ch = 290, gap = 20, cy = 292, areaL = X + 40, areaR = X + W - 40;
    const count = CHAPTER_IDS.length + 1, total = count * cw + (count - 1) * gap, view = areaR - areaL;
    this.chapterScroll = Math.max(Math.min(0, view - total), Math.min(0, this.chapterScroll));
    const base = total <= view ? areaL + (view - total) / 2 : areaL + this.chapterScroll;
    for (let i = 0; i < count; i++) {
      const x = base + i * (cw + gap);
      if (x < areaL - 1 || x + cw > areaR + 1) continue;
      if (i === CHAPTER_IDS.length) this.moreChapterCard(x, cy, cw, ch, t);
      else this.chapterCard(game, CHAPTER_IDS[i], x, cy, cw, ch, pick);
    }
    if (total > view) {
      if (this.chapterScroll < 0) this.text('‹', X + 8, cy + ch / 2, 40, SETTINGS_GOLD, 30, true, 'center');
      if (this.chapterScroll > view - total) this.text('›', X + W - 38, cy + ch / 2, 40, SETTINGS_GOLD, 30, true, 'center');
    }
    // Detail strip for the picked chapter.
    const c = CHAPTERS[pick], pr = game.profile.chapters[pick], ok = chapterUnlocked(game.profile, pick);
    this.bevel(X + 40, 158, W - 80, 112, '#0B1B2B', '#2F4C5E', 12);
    this.text(`${c.name}  ·  终局首领「${c.finalBossName}」  ${c.bossHint}`, X + 62, 246, 18, SETTINGS_CYAN, W - 124, true);
    this.text(`纪录 ${pr.highestWave}/${c.waves} 波 · 试炼 ${pr.trialClears} 次 · 远征 ${pr.clears} 次    15 波首通 +${c.trialBonus} 点 · 70 波结算 70 点 / 首通额外 +${c.firstClearBonus}`, X + 62, 212, 15, P.gold, W - 124);
    const status = !ok ? (c.unlock?.hint ?? '尚未解锁') : game.hasCheckpoint ? '检查点包含本章金币与购买；结束当前试炼后才能换章' : '永久成长跨章共享；金币与临时等级每轮重新开始';
    this.text(status, X + 62, 180, 15, P.muted, W - 124);
    if (t - this.moreShakeAt < 1.6) this.text('更多章节 · 敬请期待', X, 280, 16, SETTINGS_GOLD, W, true, 'center');
    const same = pick === game.run.chapter, canPick = ok && !game.hasCheckpoint && !same;
    this.button(X + W / 2 - 340, 86, 320, 50, '返回大厅', () => this.dismiss(), P.line);
    this.button(X + W / 2 + 20, 86, 320, 50, same ? '当前章节' : !ok ? '尚未解锁' : game.hasCheckpoint ? '结束试炼后可切换' : '确认选择',
      () => this.closePopup(() => { this.chapterOpen = false; this.actions.chapter(pick); }), P.gold, canPick, canPick);
  }
  private chapterCard(game: Game, id: typeof CHAPTER_IDS[number], x: number, y: number, w: number, h: number, pick: string): void {
    const c = CHAPTERS[id], pr = game.profile.chapters[id], unlocked = chapterUnlocked(game.profile, id);
    const current = game.run.chapter === id, picked = pick === id;
    const tint = current ? SETTINGS_GOLD : unlocked ? SETTINGS_CYAN : '#56687A';
    this.bevel(x, y - 5, w, h, '#02070D', undefined, 16);
    this.bevel(x, y, w, h, picked ? '#173246' : '#112334', undefined, 16);
    this.cornerFrame(x, y, w, h, 16, 40, tint, picked || current);
    if (picked) this.line(x + 24, y + 6, x + w - 24, y + 6, tint, 2);
    this.text(String(c.number).padStart(2, '0'), x + 20, y + h - 42, 44, unlocked ? tint : '#4A5A68', 120, true);
    if (current) { this.bevel(x + w - 80, y + h - 50, 60, 26, SETTINGS_GOLD, undefined, 6); this.text('当前', x + w - 80, y + h - 37, 15, '#2A1E0E', 60, true, 'center'); }
    this.text(c.name, x + 20, y + h - 96, 25, unlocked ? P.text : '#5B6B78', w - 40, true);
    this.text(c.subtitle, x + 20, y + h - 128, 15, unlocked ? P.muted : '#4A5A68', w - 40);
    if (unlocked) {
      this.bar(x + 20, y + 92, w - 40, 5, pr.highestWave / c.waves, tint);
      this.text(`${pr.highestWave} / ${c.waves} 波`, x + 20, y + 112, 15, P.muted, w - 40);
      this.text(`✦ 首通 +${c.trialBonus}    ◆ 通关 +${c.firstClearBonus}`, x + 20, y + 44, 15, P.gold, w - 40);
    } else {
      this.bevel(x, y, w, h, color('#000000', 120), undefined, 16);
      const lx = x + w / 2, ly = y + 96;
      // Shackle drawn as segments (arc rendered hidden under the body).
      this.line(lx - 9, ly + 8, lx - 9, ly + 20, '#8A9AA8', 3);
      this.line(lx + 9, ly + 8, lx + 9, ly + 20, '#8A9AA8', 3);
      this.line(lx - 9, ly + 20, lx - 5, ly + 25, '#8A9AA8', 3);
      this.line(lx + 9, ly + 20, lx + 5, ly + 25, '#8A9AA8', 3);
      this.line(lx - 5, ly + 25, lx + 5, ly + 25, '#8A9AA8', 3);
      this.roundBox(lx - 14, ly - 12, 28, 21, 4, '#8A9AA8');
      this.circle(lx, ly - 2, 3, '#1A2633', true);
      this.text(c.unlock?.hint ?? '尚未解锁', x + 16, y + 48, 15, '#9FB0BE', w - 32, false, 'center');
    }
    this.boxes.push({ x, y, w, h, enabled: true, action: () => { this.chapterPick = id; } });
  }
  private moreChapterCard(x: number, y: number, w: number, h: number, t: number): void {
    const s = t - this.moreShakeAt;
    x += s < .4 ? Math.sin(s * 60) * 5 * (1 - s / .4) : 0;
    const breath = this.preferences.lowEffects ? 1 : .6 + .4 * Math.sin(t * 1.6);
    this.bevel(x, y, w, h, '#0B1622', undefined, 16);
    const dash = (x1: number, y1: number, x2: number, y2: number) => {
      const n = Math.max(2, Math.floor(Math.hypot(x2 - x1, y2 - y1) / 12));
      for (let i = 0; i < n; i += 2) { const a = i / n, b = Math.min(1, (i + 1) / n); this.line(x1 + (x2 - x1) * a, y1 + (y2 - y1) * a, x1 + (x2 - x1) * b, y1 + (y2 - y1) * b, color(SETTINGS_CYAN, Math.round(150 * breath)), 1.6); }
    };
    const i = 8; dash(x + i, y + i, x + w - i, y + i); dash(x + i, y + h - i, x + w - i, y + h - i); dash(x + i, y + i, x + i, y + h - i); dash(x + w - i, y + i, x + w - i, y + h - i);
    const cx = x + w / 2, cy = y + h / 2 + 26;
    this.softGlow(cx, cy, 64, SETTINGS_CYAN, Math.round(46 * breath));
    this.polygon(cx, cy, 44, 4, '#1B2C3B', 0, '#3E5A6E');
    this.text('?', cx - 20, cy, 44, '#8FB8C8', 40, true, 'center');
    this.text('???', x + 20, y + h - 42, 30, '#6E8696', w - 40, true);
    this.text('新的遗迹正在苏醒', x + 16, y + 74, 17, '#8FB8C8', w - 32, false, 'center');
    this.text('更多章节 · 敬请期待', x + 16, y + 44, 14, P.muted, w - 32, false, 'center');
    this.boxes.push({ x, y, w, h, enabled: true, action: () => { this.moreShakeAt = this.lobbyTime; } });
  }
  private gearHelp = false;
  private gearWallet(game:Game):void {
    const y=622, helpX=972;
    if(this.gearHelp){
      this.bevel(412,595,528,54,'#091B2B','#36546B',8);
      this.text('晶核碎片',428,634,16,P.cyan,84,true,'left',21);
      this.text('每通过一个普通波，获得 3～6 个',524,634,16,P.text,404,false,'left',21);
      this.text('回响精华',428,610,16,P.gold,84,true,'left',21);
      this.text('首领波获得 1～3 个，每个首领波首通额外 +5',524,610,16,P.text,404,false,'left',21);
    }else{
      const badge=(x:number,shard:boolean,value:number):void=>{
        const tint=shard?P.cyan:P.gold;
        this.bevel(x,601,222,42,'#091B2B',color(tint,85),9);
        const cx=x+24;
        if(shard){
          this.polygon(cx,y,13,4,color(tint,75),0,tint);
          this.polygon(cx,y,7,4,tint,0);
        }else{
          this.polygon(cx,y,13,6,color(tint,65),Math.PI/6,tint);
          this.circle(cx,y,6,tint,true);
        }
        this.text(shard?'晶核碎片':'回响精华',x+46,y,16,tint,74,true,'left',22);
        const digits=String(value);
        this.text(digits,x+120,y,digits.length>7?14:19,P.text,88,true,'right',24);
      };
      badge(484,true,game.profile.gearShards);
      badge(718,false,game.profile.gearEssence);
    }
    const ink=this.gearHelp?P.gold:P.cyan;
    this.circle(helpX,y,15,color(ink,22),true);
    this.circle(helpX,y,15,color(ink,165),false,1.5);
    this.text(this.gearHelp?'×':'?',helpX-16,y,21,ink,32,true,'center',26);
    this.boxes.push({x:946,y:596,w:52,h:52,enabled:true,action:()=>{this.gearHelp=!this.gearHelp;}});
  }
  private gearPairLabel(game:Game):string {
    const [a,b]=game.profile.build.equipment;
    if(!a||!b)return '双槽各达一星可共鸣';
    const pair=GEAR_PAIRS.find(([l,r])=>(l===a&&r===b)||(r===a&&l===b));
    if(!pair)return '';
    return `${pair[2]} · ${gearStars(game.profile,a)&&gearStars(game.profile,b)?'共鸣生效':'需双一星'}`;
  }
  private gearPage(game:Game,id:EquipmentId):void {
    const profile=game.profile,spec=EQUIPMENT[id],unlocked=profile.highestWave>=spec.wave;
    const level=Math.max(1,gearLevel(profile,id)),stars=unlocked?gearStars(profile,id):0;
    const max=level>=30,locked=game.hasCheckpoint||game.phase!=='lobby';
    const cost=max?{shards:0,essence:0}:gearCost(level);
    const canPay=profile.gearShards>=cost.shards&&profile.gearEssence>=cost.essence;
    this.text('装备培养',132,622,29,P.text,290,true);
    this.gearWallet(game);
    this.button(1012,600,140,44,'返回装备',()=>{this.gearHelp=false;this.gearFocus=null;},P.line,true,false,18);
    this.line(132,582,1148,582,P.line,1);
    this.bevel(130,384,514,180,'#0D2032',undefined,10);
    this.circle(195,508,44,color(P.gold,13),true);
    this.circle(195,508,44,color(P.gold,90),false,1.5);
    this.icon(`build-${id}`,195,508,92,unlocked?255:140);
    this.text(spec.name,260,531,25,P.gold,169,true,'left',32);
    this.text(unlocked?`Lv.${level} / 30   ·   ${stars} 星`:`第 ${spec.wave} 波解锁`,430,531,17,P.text,190,true,'right',26);
    this.bar(260,494,356,6,unlocked?level/30:0,P.gold);
    for(let i=1;i<=3;i++)this.polygon(260+356*i/3,497,6,4,stars>=i?P.gold:'#63778A',0);
    this.text(unlocked?'当前':'初始',150,450,16,P.muted,60,true,'left',22);
    this.text(gearDescription(id,level),214,450,17,P.text,416,false,'left',24);
    this.text(max?'满级':'下级',150,412,16,max?P.gold:P.cyan,60,true,'left',22);
    this.text(max?'三星觉醒完成':gearDescription(id,level+1),214,412,17,max?P.gold:P.cyan,416,false,'left',24);
    this.sectionLabel(132,337,510,'专属被动','突破后装配生效',P.gold);
    GEAR_PASSIVES[id].forEach((line,i)=>{
      const y=310-i*44,active=i<stars;
      if(i<2)this.line(147,y-8,147,y-36,color(P.muted,75),1.5);
      this.polygon(147,y,6,4,active?P.gold:'#47617A',0);
      this.text(`${i+1} 星`,165,y,16,active?P.gold:P.muted,49,true,'left',22);
      this.text(line,216,y,16,active?P.text:P.muted,428,false,'left',24);
    });
    this.line(662,208,662,563,color(P.muted,65),1);
    this.sectionLabel(682,535,462,'双装共鸣','双一星 · 同时装配',P.cyan);
    GEAR_PAIRS.filter(([a,b])=>a===id||b===id).forEach(([a,b,name,detail],i)=>{
      const other=a===id?b:a,y=499-i*65;
      const ready=stars>0&&gearStars(profile,other)>0;
      const active=ready&&profile.build.equipment.includes(id)&&profile.build.equipment.includes(other);
      if(active)this.bevel(678,y-40,472,59,color(P.cyan,20),undefined,6);
      if(i<4)this.line(686,y-43,1144,y-43,color(P.muted,46),1);
      this.icon(`build-${other}`,711,y-11,51,ready?255:175);
      this.text(`${EQUIPMENT[other].name} · ${name}`,748,y,17,active?P.cyan:P.text,298,true,'left',22);
      this.text(active?'生效中':ready?'待装配':'未激活',1046,y,15,active?P.cyan:ready?P.gold:P.muted,98,true,'right',20);
      this.text(detail,748,y-25,15,P.muted,398,false,'left',21);
    });
    this.bevel(130,84,1020,102,'#091928',undefined,9);
    const price=`晶核碎片 ${cost.shards}`+(cost.essence?`   ·   回响精华 ${cost.essence}`:'');
    const title=!unlocked?`通关第 ${spec.wave} 波解锁`:max?'已达最高等级':`${cost.essence?'突破':'强化'}消耗    ${price}`;
    this.text(title,156,153,19,P.text,702,true,'left',26);
    const hint=locked?'结束当前远征后即可培养装备':'普通波掉落晶核碎片，首领波掉落回响精华，首通额外获得 5 精华';
    this.text(hint,156,116,15,P.muted,702,false,'left',22);
    const label=!unlocked?'未解锁':max?'已满级':locked?'远征锁定':!canPay?'材料不足':cost.essence?`突破至 ${stars+1} 星`:`强化至 Lv.${level+1}`;
    const enabled=unlocked&&!locked&&!max&&canPay;
    this.bevel(890,105,236,60,enabled?'#F3C668':'#192F42',enabled?'#FFE3A1':'#395266',9);
    this.text(label,890,135,21,enabled?'#30210E':'#B0C3D4',236,true,'center',30);
    if(enabled)this.boxes.push({x:890,y:105,w:236,h:60,enabled:true,action:()=>this.actions.upgradeGear(id)});
  }
  private gearFocus: EquipmentId | null = null;
  private buildModal(game: Game): void {
    this.panel(100,58,1080,604,P.gold,false);
    if(this.gearFocus){
      this.gearPage(game,this.gearFocus);
      return;
    }
    const loadout=this.buildTab!=='talent';
    const category=this.buildTab==='equipment'?'远征装备':this.buildTab==='charm'?'战术符咒':'远征天赋';
    const accent=this.buildTab==='charm'?P.cyan:P.gold;
    this.polygon(140,622,10,4,accent,0);
    this.text(category,164,622,29,P.text,484,true);
    if(loadout){
      if(this.buildTab==='equipment')this.gearWallet(game);
      this.button(1036,602,112,40,'关闭',()=>this.dismiss(),P.line,true,false,18);
    }else this.text(game.hasCheckpoint?'远征进行中 · 构筑已锁定':'固定效果 · 无随机品质或词条',674,618,18,P.muted,470,false,'right');
    this.bevel(122,546,1036,46,'#091827',undefined,7);
    (['equipment','charm','talent'] as const).forEach((tab,i)=>{
      const x=122+i*346, active=tab===this.buildTab;
      if(active){
        this.bevel(x,546,344,46,color(accent,22),undefined,6);
        this.line(x+96,547,x+248,547,accent,3);
      }
      this.text(['远征装备','战术符咒','天赋'][i],x,570,19,active?accent:P.muted,344,active,'center',26);
      this.boxes.push({x,y:546,w:344,h:46,enabled:true,action:()=>{this.gearHelp=false;this.buildTab=tab;}});
    });
    const locked = game.hasCheckpoint || game.phase !== 'lobby';
    if (this.buildTab === 'talent') this.talentPage(game,locked);
    else this.loadoutPage(game,locked);
  }
  private loadoutFocus: EquipmentId | CharmId | null = null;
  private loadoutPage(game:Game,locked:boolean):void {
    const kind=this.buildTab==='charm'?'charm':'equipment';
    const tint=kind==='equipment'?'#F4C45B':'#43DFD8';
    const ids=(kind==='equipment'?EQUIPMENT_IDS:CHARM_IDS) as readonly (EquipmentId|CharmId)[];
    const heading=kind==='equipment'?'装备库':'符咒库';
    const subtitle=kind==='equipment'?this.gearPairLabel(game):'同组符咒互斥';

    // Focus: the tapped item, else the item in the selected slot, else the first one.
    const slots=(kind==='equipment'?game.profile.build.equipment:game.profile.build.charms) as readonly (EquipmentId|CharmId|null|undefined)[];
    const slotItem=slots[this.loadoutSlot];
    let focus:EquipmentId|CharmId=ids[0];
    if(this.loadoutFocus&&ids.indexOf(this.loadoutFocus)>=0)focus=this.loadoutFocus;
    else if(slotItem&&ids.indexOf(slotItem)>=0)focus=slotItem;

    // Left column: two large slots + live effects. Right column: item grid + detail with a big action button.
    this.sectionLabel(122,504,340,'出战槽位',`已装配 ${slots.filter(Boolean).length} / 2`,tint);
    this.loadoutSlotCards(game,kind,122,292,340,200);
    this.loadoutEffectsPanel(game,kind,122,92,340,188,tint);

    this.sectionLabel(482,504,676,heading,subtitle,tint);
    const gap=12,tileW=(676-gap*2)/3,tileH=128,rowY=[364,224];
    ids.forEach((id,index)=>{
      const row=Math.floor(index/3),column=index%3;
      const rowCount=Math.min(3,ids.length-row*3);
      const offset=(3-rowCount)*(tileW+gap)/2;
      this.loadoutTile(game,kind,id,482+offset+column*(tileW+gap),rowY[row]??rowY[1],tileW,tileH,id===focus);
    });
    this.loadoutDetail(game,kind,focus,482,92,676,120,tint);
    if(locked)this.text('远征进行中 · 构筑已锁定',132,75,14,P.muted,1016,false,'center',18);
  }
  private talentPage(game:Game,locked:boolean):void {
    this.text(`可用天赋点 ${availableTalents(game.profile)} / 每章首次到达 15、40、70 波各得 1 点`,132,510,18,P.gold,1008);
    const branches:TalentId[][]=[['redFocus','coreArmor','prismHeart'],['greenTempo','skillResonance','voidDiscipline'],['blueControl','salvage']];
    branches.forEach((ids,col)=>ids.forEach((id,row)=>{
      const spec=TALENTS[id],x=132+col*344,y=364-row*100,active=game.profile.build.talents.includes(id),available=!locked&&canLearnTalent(game.profile,id),tint=HEX[COLORS[col]];
      if(row>0)this.line(x+166,y+88,x+166,y+100,color(active?P.gold:tint,130),2);
      this.card(x,y,332,86,active?P.gold:available?tint:P.line);
      this.icon(COLORS[col],x+30,y+55,30,active||available?255:100);
      this.text(spec.name,x+55,y+61,21,active?P.gold:available?P.text:P.muted,258,true);
      this.text(spec.description,x+16,y+34,15,P.muted,300);
      this.text(active?'◆ 已学习':available?'＋ 学习 · 1 天赋点':spec.requires?`前置：${TALENTS[spec.requires].name}`:'需天赋点',x+16,y+13,13,active?P.gold:available?tint:P.muted,300,false,'right',20);
      this.boxes.push({x,y,w:332,h:86,enabled:available,action:()=>this.actions.talent(id)});
    }));
    this.button(132,83,500,44,`重置已学天赋 / ${TALENT_RESET_COST} 永久点`,()=>{this.confirmReset=true;},P.gold,!locked&&game.profile.build.talents.length>0&&game.profile.points>=TALENT_RESET_COST);
    this.button(916,83,232,44,'返回大厅',()=>this.dismiss(),P.line);
  }
  private loadoutPanel(x:number,y:number,w:number,h:number,tint:string,title:string):void {
    this.softGlow(x+w/2,y+h/2,w*.46,tint,9);
    this.bevel(x,y-5,w,h,'#020A13',undefined,20);
    this.bevel(x,y,w,h,color(tint,24),tint,20);
    this.bevel(x+4,y+4,w-8,h-8,color('#091623',165),'#284251',17);
    this.text(title,x+18,y+h-12,16,tint,w-36,true,'center',20);
    this.line(x+28,y+9,x+w-28,y+9,color(tint,145),1.2);
  }
  private sectionLabel(x:number,y:number,w:number,title:string,caption:string,tint:string):void {
    this.line(x+2,y+6,x+2,y+25,tint,3);
    this.text(title,x+14,y+16,18,P.text,136,true,'left',24);
    this.text(caption,x+152,y+16,15,P.muted,w-154,false,'right',22);
  }
  private loadoutSlotCards(game:Game,kind:'equipment'|'charm',x:number,y:number,w:number,h:number):void {
    const slots=kind==='equipment'?game.profile.build.equipment:game.profile.build.charms;
    const tint=kind==='equipment'?'#F4C45B':'#43DFD8',gap=12,cardW=(w-gap)/2;
    const canPick=!game.hasCheckpoint&&game.phase==='lobby';
    for(const slot of [0,1] as const){
      const left=x+slot*(cardW+gap),itemId=slots[slot],selected=slot===this.loadoutSlot;
      const spec=itemId?(kind==='equipment'?EQUIPMENT[itemId as EquipmentId]:CHARMS[itemId as CharmId]):null;
      const cx=left+cardW/2,cy=y+111,active=selected&&canPick;
      this.bevel(left,y,cardW,h,active?color(tint,24):'#0C1D2E',active?tint:'#294158',10);
      this.text(`槽位 0${slot+1}`,left+14,y+h-22,15,active?tint:P.muted,cardW-28,true,'left',20);
      if(active)this.polygon(left+cardW-20,y+h-22,5,4,tint,0);
      this.circle(cx,cy,48,color(active?tint:P.cyan,45),false,1);
      this.circle(cx,cy,41,color(active?tint:P.cyan,14),true);
      if(itemId&&spec){
        this.icon(`build-${itemId}`,cx,cy,90);
        this.text(spec.name,left+8,y+44,18,P.text,cardW-16,true,'center',22);
      }else{
        const mark=canPick?tint:'#587289';
        this.line(cx-12,cy,cx+12,cy,mark,3);
        if(canPick)this.line(cx,cy-12,cx,cy+12,mark,3);
        this.text('空槽',left+8,y+44,18,P.muted,cardW-16,true,'center',22);
      }
      const status=canPick?(active?'当前选择':'切换槽位'):(itemId?'已装配':'未装配');
      this.text(status,left+8,y+20,14,active?tint:P.muted,cardW-16,false,'center',18);
      this.boxes.push({x:left,y,w:cardW,h,enabled:canPick,action:()=>{this.loadoutSlot=slot;this.loadoutFocus=null;}});
    }
  }
  private loadoutEffectsPanel(game:Game,kind:'equipment'|'charm',x:number,y:number,w:number,h:number,tint:string):void {
    this.bevel(x,y,w,h,'#0B1B2B',undefined,9);
    this.text('当前生效',x+16,y+h-20,16,tint,w-32,true,'left',20);
    this.line(x+14,y+h-38,x+w-14,y+h-38,color(tint,110),1.2);
    const entries:string[]=[];
    loadoutEffectLines(game.profile).forEach((line:string)=>line.replace(/^当前生效：\s*/,'').split('|').forEach((part:string)=>{const t=part.trim();if(t)entries.push(t);}));
    if(!entries.length)this.text('暂无装备 / 符咒加成',x+16,y+h-62,14,P.muted,w-32,false,'left',18);
    const colW=(w-32)/2,maxEntries=kind==='equipment'?6:8;
    entries.slice(0,maxEntries).forEach((entry,i)=>{
      const col=i%2,row=Math.floor(i/2),ex=x+16+col*colW,ey=y+h-58-row*24;
      this.polygon(ex+5,ey,4,4,tint,Math.PI/4);
      this.text(entry,ex+16,ey,14,P.text,colW-20,false,'left',20);
    });
    if(kind==='equipment'){
      this.line(x+14,y+66,x+w-14,y+66,color(P.line,120),1);
      this.ratioBar(game.ratio,x+16,y+50,w-32,true);
      const {r,g,b}=game.colorPoints;
      this.text(r+g+b?`实际配点：红 ${r} / 绿 ${g} / 蓝 ${b}`:'无配点，使用初始色',x+16,y+14,13,P.muted,w-32,false,'left',18);
    }
  }
  private loadoutTile(game:Game,kind:'equipment'|'charm',id:EquipmentId|CharmId,x:number,y:number,w:number,h:number,focused:boolean):void {
    const item=loadoutItem(kind,this.loadoutSlot,id),sessionLocked=game.hasCheckpoint||game.phase!=='lobby';
    const state=loadoutCard(game.profile,item,sessionLocked);
    const tint=kind==='equipment'?'#F4C45B':'#43DFD8';
    const duplicate=state.equippedSlot>=0&&!state.active;
    const equipped=state.active||duplicate;
    const ink=state.conflict?'#FF9997':equipped?P.cyan:P.muted;
    const cx=x+48,cy=y+h/2,tx=x+96,tw=w-104;
    const face=focused?color(tint,25):equipped?'#12313D':state.unlocked?'#192F44':'#0F2031';
    this.bevel(x,y,w,h,face,focused?tint:undefined,9);
    if(focused)this.line(x+2,y+34,x+2,y+h-34,tint,4);
    this.circle(cx,cy,37,color(focused?tint:P.cyan,state.unlocked?15:6),true);
    this.icon(`build-${id}`,cx,cy,76,state.unlocked?255:125);
    const status=!state.unlocked?`第 ${state.spec.wave} 波解锁`:state.conflict?'同组互斥':
      equipped?`已装配 · 槽 ${state.equippedSlot+1}`:'可装配';
    this.text(state.spec.name,tx,cy+14,18,focused?tint:state.unlocked?P.text:P.muted,tw,true,'left',24);
    this.text(status,tx,cy-15,14,ink,tw,false,'left',20);
    if(kind==='equipment'&&state.unlocked){
      const key=id as EquipmentId;
      this.text(`Lv.${gearLevel(game.profile,key)} · ${gearStars(game.profile,key)} 星`,tx,cy-40,14,tint,tw,false,'left',18);
    }
    if(kind==='charm'){
      const group=CHARM_GROUPS[CHARMS[id as CharmId].group];
      this.text(`${group}组`,tx,cy-40,13,P.muted,tw,false,'left',18);
    }
    this.boxes.push({x,y,w,h,enabled:true,action:()=>{this.loadoutFocus=id;}});
  }
  private loadoutDetail(game:Game,kind:'equipment'|'charm',id:EquipmentId|CharmId,x:number,y:number,w:number,h:number,tint:string):void {
    const item=loadoutItem(kind,this.loadoutSlot,id),sessionLocked=game.hasCheckpoint||game.phase!=='lobby';
    const state=loadoutCard(game.profile,item,sessionLocked);
    const duplicate=state.equippedSlot>=0&&!state.active;
    this.bevel(x,y,w,h,'#091928',undefined,9);
    this.line(x+12,y+h-1,x+w-12,y+h-1,color(tint,115),1.5);
    this.icon(`build-${id}`,x+58,y+h/2,90,state.unlocked?255:140);
    const tx=x+116,tw=w-326;
    this.text(state.spec.name,tx,y+89,23,state.unlocked?tint:P.muted,tw,true,'left',28);
    const desc=kind==='equipment'?gearDescription(id as EquipmentId,Math.max(1,gearLevel(game.profile,id as EquipmentId))):state.spec.description;
    this.text(desc,tx,y+57,16,P.text,tw,false,'left',22);
    const meta=kind==='equipment'?'固定属性':`${CHARM_GROUPS[CHARMS[id as CharmId].group]}组 · 同组互斥`;
    this.text(`${meta} · 第 ${state.spec.wave} 波解锁`,tx,y+27,14,P.muted,tw,false,'left',20);
    const label=sessionLocked?'远征锁定':!state.unlocked?`第 ${state.spec.wave} 波解锁`:state.active?'卸下':state.conflict?'同组互斥':duplicate?`已在槽 ${state.equippedSlot+1}`:`装入槽位 ${this.loadoutSlot+1}`;
    const gear=kind==='equipment', actionY=gear?y+65:y+32, actionH=gear?44:56;
    if(state.enabled)this.button(x+w-200,actionY,184,actionH,label,()=>this.actions.equip(state.action),tint,true,true,18);
    else this.text(label,x+w-200,actionY+actionH/2,17,P.muted,184,true,'center',24);
    if(gear)this.button(x+w-200,y+10,184,44,state.unlocked?'装备培养  ›':'培养预览  ›',()=>{
      this.gearHelp=false;this.gearFocus=id as EquipmentId;
    },P.cyan,true,false,18);
  }
  private ribbon(x:number,y:number,w:number,h:number,tint:string,label:string):void {
    this.bevel(x,y-2,w,h,'#030911',undefined,5);
    this.bevel(x,y,w,h,color(tint,70),tint,5);
    this.text(label,x+2,y+h/2,w<48?10:11,P.text,w-4,true,'center',h+1);
  }
  private hud(game: Game): void {
    const layout=this.combatControls, sx=layout.status.x-34, sy=layout.status.y-588;
    // Panel: top edge unchanged (Y+98); grown 14px downward so every row sits inside the frame.
    const X=34+sx, Y=588+sy, innerX=X+18, innerW=330;
    this.bevel(X,Y-14,366,112,color(P.bg,225),P.line,12);
    // Row 1: chapter title (left) + HP numbers (right), one baseline.
    this.text(game.chapter.name,innerX,Y+78,22,P.text,190,true);
    const hpRatio=game.maxHp>0?game.player.hp/game.maxHp:0;
    this.text(`生命 ${Math.ceil(game.player.hp)} / ${game.maxHp}`,innerX+innerW-172,Y+78,16,hpRatio<0.3?'#E58F91':P.text,172,false,'right');
    // Row 2: thicker framed HP bar, turns red when low.
    this.rect(innerX-1,Y+49,innerW+2,12,'#06101C','#2C4A5C');
    this.bar(innerX,Y+50,innerW,10,hpRatio,hpRatio<0.3?'#E58F91':'#70DFC1');
    this.line(innerX,Y+38,innerX+innerW,Y+38,color(P.line,90),1);
    // Row 3: colour ratio, visually distinct from the HP bar.
    this.hudRatio(game.ratio,innerX,Y-2,innerW);
    const w=layout.wave;
    this.wavePlaque(w.x,w.y,w.width,w.height);
    const titleSize=w.width<340?28:34;
    this.text(`第 ${game.run.wave} / ${game.chapter.waves} 波`,w.x+48,w.y+78,titleSize,'#F5DEA2',w.width-96,true,'center',46);
    if(w.width>=340){this.waveFlourish(w.x+56,w.y+79);this.waveFlourish(w.x+w.width-56,w.y+79);}
    const trackWidth=w.width-106,trackX=w.x+53,trackY=w.y+40;
    this.rect(trackX,trackY,trackWidth,8,'#2A5869');
    this.line(trackX,trackY,trackX+trackWidth,trackY,color('#5B91A0',90),1);
    this.line(trackX+4,trackY+7,trackX+trackWidth-4,trackY+7,color('#6FADB5',55),1);
    this.killProgress.node.setPosition(trackX+trackWidth/2,trackY+4,0);
    this.killProgress.node.getComponent(UITransform)!.setContentSize(trackWidth,7);
    this.killProgress.fillRange=killFillRange(game.run.waveKills,game.killQuota);
    this.killProgress.node.active=true;
    const tipX=trackX+trackWidth*this.killProgress.fillRange;
    this.softGlow(tipX,trackY+4,10,'#50F2EA',38);
    this.polygon(tipX,trackY+4,5,4,'#82FFF1',0);
    this.text(`${game.run.waveKills} / ${game.killQuota} 击杀`,w.x+24,w.y+20,18,'#ACCAD5',w.width-48,false,'center',28);
    const ready = game.run.stock?.cards.some(id => {
      if (!id) return false;
      const offer = shopOffer(game.run, SHOP_ITEMS[id], game.profile);
      return !offer.capped && game.run.money >= offer.price;
    });
    const shopIcon = ready && this.frames.has('combat-shop-ready') ? 'combat-shop-ready' : 'combat-shop';
    this.combatMenuButton(layout.shop,shopIcon,'商店',this.actions.openShop);
    this.combatMenuButton(layout.pause,'combat-pause','暂停',this.actions.pause);
    // Currency strip: 6px below the panel frame. Only run gold is shown in battle;
    // permanent points are a meta currency and stay on the out-of-battle screens.
    const currencyY = Y - 50;
    this.goldBadge(X,currencyY,150,true);
    const wave=waveConfig(game.run.wave,game.run.chapter);
    this.text(`阶段 ${wave.stage} · ${wave.title}`,370,layout.bottom+26,17,P.muted,540,false,'center');
  }
  private battleWorld(game: Game, time: number, joystick: JoystickState): void {
    const motion = this.playerMotion, t = game.totalSeconds, dt = t - motion.t;
    if (game.phase !== 'battle' || motion.t < 0 || dt < 0 || dt > .15) {
      motion.vx = motion.vy = 0;
    } else if (dt > 0) {
      motion.vx = (game.player.x - motion.x) / dt;
      motion.vy = (game.player.y - motion.y) / dt;
    }
    motion.x = game.player.x; motion.y = game.player.y; motion.t = t;
    const dx = VIEW_CENTER.x - game.player.x, dy = VIEW_CENTER.y - game.player.y;
    const shown = Object.create(game) as Game;
    shown.player = { ...game.player, ...VIEW_CENTER };
    shown.enemies = game.enemies.map(e => ({ ...e, x: e.x + dx, y: e.y + dy }));
    shown.projectiles = game.projectiles.map(s => ({ ...s, x: s.x + dx, y: s.y + dy }));
    if(game.resonance)shown.resonance={...game.resonance,x:game.resonance.x+dx,y:game.resonance.y+dy};
    shown.effects = game.effects.map(e => ({ ...e, x: e.x + dx, y: e.y + dy }));
    shown.numbers = game.numbers.map(n => ({ ...n, x: n.x + dx, y: n.y + dy }));
    this.battle(shown, joystick, time);
  }
  private battle(game: Game, joystick: JoystickState, time: number): void {
    if (game.phase === 'battle' && !this.blocking) this.drawAttackGuide(game);
    if (this.preferences.range === 'always' || (this.preferences.range === 'auto' && game.waveSeconds < 4)) {
      // The fixed combat viewport clips the world overlay under the HUD.
      const g = this.graphics; g.strokeColor = color(P.cyan, 85); g.lineWidth = 2;
      let started = false;
      for(let i=0;i<=128;i++) { const a=i*Math.PI/64,x=game.player.x+Math.cos(a)*360,y=game.player.y+Math.sin(a)*360;
        if(x<34||x>1246||y<36||y>580){started=false;continue;} if(!started){g.moveTo(x,y);started=true;}else g.lineTo(x,y);
      } g.stroke();
    }
    for (const effect of (this.preferences.lowEffects ? game.effects.filter(e=>e.kind==='bomb'||e.kind==='pulse'||e.kind==='hurt') : game.effects)) {
      const progress = 1 - effect.life / effect.duration;
      const col = isBlack(effect.ratio) ? color('#AFB6CA', Math.floor(190 * (1 - progress))) : ratioColor(effect.ratio, Math.floor(190 * (1 - progress)));
      if (effect.kind === 'bomb' || effect.kind === 'pulse') {
        this.drawSkillBurst(effect.kind, effect.x, effect.y, effect.radius, progress, col);
        continue;
      }
      const radius = effect.radius * progress;
      this.circle(effect.x, effect.y, radius, col, false, 2);
      if (effect.kind === 'shot') this.polygon(effect.x,effect.y,12*(1-progress),4,color('#FFF4DE',Math.floor(220*(1-progress))),Math.PI/4);
      if (effect.kind === 'hurt') {
        this.circle(effect.x,effect.y,28+progress*25,col,false,4*(1-progress)+1);
      }
      if (effect.kind === 'hit' || effect.kind === 'shatter') {
        const count=effect.kind==='hit'?6:12;
        for(let i=0;i<count;i++) {
          const a=i*Math.PI*2/count+0.3, reach=radius*(0.65+(i%3)*0.18);
          const x=effect.x+Math.cos(a)*reach,y=effect.y+Math.sin(a)*reach;
          this.line(x,y,x+Math.cos(a)*(8+12*(1-progress)),y+Math.sin(a)*(8+12*(1-progress)),col,effect.kind==='hit'?2:3);
          if(effect.kind==='shatter')this.polygon(x,y,4*(1-progress)+1,3,col,a+progress*4);
        }
        if(effect.kind==='hit')this.circle(effect.x,effect.y,7*(1-progress),color('#FFFFFF',Math.floor(220*(1-progress))),true);
      }
    }
    this.drawResonance(game);
    for (const enemy of game.enemies) {
      const tint = HEX[enemy.color];
      if (enemy.warning > 0 && enemy.boss) this.bossWarning(enemy.x, enemy.y, enemy.radius, enemy.chargeX, enemy.chargeY, enemy.warning, enemy.boss);
      else if (enemy.warning > 0) {
        if (enemy.kind === 'charger') {
          const dx = enemy.chargeX, dy = enemy.chargeY;
          const start = enemy.radius + 5, end = 340, half = enemy.radius;
          const urgent = Math.max(0, 1 - enemy.warning / 0.3);
          const edge = color('#FF995C', 140 + Math.round(85 * urgent));
          const arrow = color('#FFE3A3', 185 + Math.round(70 * urgent));
          const segment = (a:number, u:number, b:number, v:number, tint:Color, width:number):void => {
            this.line(enemy.x + dx*a - dy*u, enemy.y + dy*a + dx*u,
              enemy.x + dx*b - dy*v, enemy.y + dy*b + dx*v, tint, width);
          };
          segment(start,0,end,0,color('#FF693A', 26 + Math.round(24*urgent)),half*2);
          for (const side of [-half,half]) {
            segment(start,side,end,side,edge,1.5);
            segment(end-16,side,end,side,arrow,3);
          }
          const step = (end-start)/5;
          const phase = this.preferences.lowEffects ? 0.5 : (game.totalSeconds*2)%1;
          for (let i=0; i<5; i++) {
            const d = start + (i+phase)*step;
            if (d < start+10) continue;
            segment(d-9,-half*0.48,d,0,arrow,2.5);
            segment(d-9,half*0.48,d,0,arrow,2.5);
          }
        } else if (enemy.kind === 'boss' && enemy.attackStep % 2 === 1) this.line(enemy.x, enemy.y, enemy.x + enemy.chargeX * 340, enemy.y + enemy.chargeY * 340, color('#FFD78A', 170), 12);
        else if (enemy.kind === 'fan' || enemy.kind === 'boss') {
          const angle = enemy.kind === 'boss' ? Math.atan2(enemy.chargeY,enemy.chargeX) : Math.atan2(game.player.y-enemy.y,game.player.x-enemy.x);
          const config = waveConfig(game.run.wave, game.run.chapter);
          const count = config.fanCount;
          const spread = config.fanSpread;
          const offsets = enemy.kind === 'boss'
            ? bossVolleyOffsets(game.run.chapter, game.run.wave, enemy.hp < enemy.maxHp / 2)
            : Array.from({ length: count }, (_, i) => (i - (count - 1) / 2) * spread);
          for(const offset of offsets) this.line(enemy.x,enemy.y,enemy.x+Math.cos(angle+offset)*180,enemy.y+Math.sin(angle+offset)*180,color('#FFD78A',145),3);
        } else this.circle(enemy.x, enemy.y, enemy.radius + 8 + enemy.warning * 12, color(tint, 130), false, 2);
      }
      if (enemy.chargeTime > 0) {
        for(let i=1;i<=3;i++)this.line(enemy.x-enemy.chargeX*i*12,enemy.y-enemy.chargeY*i*12,enemy.x-enemy.chargeX*(i*12+10),enemy.y-enemy.chargeY*(i*12+10),color(tint,130-i*30),8-i*2);
      }
      if (enemy.kind === 'boss') {
        const action = enemy.boss
          ? (enemy.chargeTime > 0 ? '直线冲锋' : enemy.warning > 0 ? (enemy.boss.pending === 'dash' ? '冲锋预警' : '扇形预警') : '巡航')
          : enemy.warning > 0 ? (enemy.attackStep%2 ? '冲锋预警' : game.run.chapter === 'garden' ? '折射预警' : '扇形预警') : '准备攻击';
        this.text(`${waveConfig(game.run.wave, game.run.chapter).title} · ${enemy.hp < enemy.maxHp/2 ? '狂暴阶段' : '守卫阶段'} · ${action}`, 370, 553, 18, P.gold, 540, true, 'center');
      }
      if (enemy.elite) this.circle(enemy.x, enemy.y, enemy.radius + 6, P.gold, false, 2);
      if (enemy.color === 'k') this.circle(enemy.x, enemy.y, enemy.radius + 3, color(HEX.k,150), false, 2);
      if (enemy.immunity) this.text(`${COLOR_NAMES[enemy.immunity]}免疫`, enemy.x - 46, enemy.y + enemy.radius + 25, 14, tint, 92, true, 'center');
      this.rect(enemy.x - enemy.radius, enemy.y + enemy.radius + 10, enemy.radius * 2, 3, P.line);
      this.rect(enemy.x - enemy.radius, enemy.y + enemy.radius + 10, enemy.radius * 2 * Math.max(0, enemy.hp / enemy.maxHp), 3, tint);
      if (enemy.slow.amount > 0) this.circle(enemy.x, enemy.y, enemy.radius + 3, '#3A7AE2', false, 1);
    }
    for (const shot of game.projectiles) {
      const length = Math.hypot(shot.vx, shot.vy) || 1, nx=shot.vx/length, ny=shot.vy/length;
      const black = isBlack(shot.ratio), tint = ratioColor(shot.ratio);
      const remaining = shot.pierces ?? 0;
      const tail = shot.ally ? Math.min(shot.travelled, 24 + remaining * 7) : 18;
      const tx = shot.x - nx * tail, ty = shot.y - ny * tail;
      if (shot.ally) {
        const rim = black ? '#E6EDF9' : '#BAC5D8';
        if (tail > 0) {
          this.line(tx, ty, shot.x, shot.y, color(rim, black ? 220 : 110), 7 + remaining);
          this.line(tx, ty, shot.x, shot.y, tint, black ? 6 : 4);
        }
        this.polygon(shot.x, shot.y, 8, 4, tint, Math.atan2(ny,nx), rim);
      } else {
        this.line(tx,ty,shot.x,shot.y,black?color('#ABB7CE',190):ratioColor(shot.ratio,115),7);
        this.line(tx+nx*5,ty+ny*5,shot.x-nx*4,shot.y-ny*4,tint,black?4:2);
        this.polygon(shot.x,shot.y,7,3,tint,Math.atan2(ny,nx),black?'#ABB7CE':undefined);
      }
    }
    this.drawPlayerVisual(game, time);
    for (const number of (this.preferences.lowEffects ? [] : game.numbers)) {
      if (number.pooled && this.damageText.damageLabelPrefab) continue;
      const tint = number.black ? '#D6DAE4' : this.toHex(displayColor(number.ratio));
      this.text(number.amount === 0 ? '免疫' : `${number.black ? 'K ' : ''}${Math.max(1,Math.round(number.amount))}`, number.x - 42, number.y, number.black ? 23 : 18, tint, 84, true, 'center');
    }
    const s=this.combatControls.scale;
    const origin = joystick.active ? joystick.origin : this.combatControls.joystick;
    this.circle(origin.x, origin.y, 66*s, color('#070F19', 155), true);
    this.circle(origin.x, origin.y, 64*s, color(P.cyan, joystick.active ? 170 : 100), false, 2*s);
    this.circle(origin.x, origin.y, 48*s, color(P.cyan,35), false, s);
    for (let i=0;i<4;i++) {const a=i*Math.PI/2;this.line(origin.x+Math.cos(a)*53*s,origin.y+Math.sin(a)*53*s,origin.x+Math.cos(a)*59*s,origin.y+Math.sin(a)*59*s,color(P.cyan,130),2*s);}
    const dx = joystick.active ? joystick.current.x - origin.x : 0, dy = joystick.active ? joystick.current.y - origin.y : 0;
    const len = Math.hypot(dx, dy), factor = len > 40*s ? 40*s / len : 1;
    this.polygon(origin.x + dx * factor, origin.y + dy * factor, 26*s, 6, color('#BFE8DF', 210), Math.PI/6, P.cyan);
    this.text('拖动移动', origin.x - 65*s, origin.y - 84*s, 16*s, P.muted, 130*s, false, 'center',30*s);
    if (game.run.wave === 1 && game.waveSeconds < 6) this.text('左侧走位 · 按住右下普攻可拖动瞄准',355,285,18,P.cyan,600,false,'center');
    if (game.waveSeconds < 4 && game.lastMilestones.length > 0) {
      this.text(game.lastMilestones.join(' · '), 260, 510, 18, P.gold, 760, true, 'center');
    }
  }
  private playerMotion = { x: 0, y: 0, t: -1, vx: 0, vy: 0 };
  private visualRatio: RGB | null = null;
  private visualBlack = 0;
  private visualTime = -1;

  /** Points are local to the core; +X follows the actual aim direction. */
  private playerFacet(x: number, y: number, angle: number, scale: number, points: readonly number[], fill: Color, edge?: Color): void {
    const g = this.graphics, c = Math.cos(angle) * scale, s = Math.sin(angle) * scale;
    const trace = () => {
      for (let i = 0; i < points.length; i += 2) {
        const px = x + points[i] * c - points[i + 1] * s, py = y + points[i] * s + points[i + 1] * c;
        if (i === 0) g.moveTo(px, py); else g.lineTo(px, py);
      }
      g.close();
    };
    trace(); g.fillColor = fill; g.fill();
    if (edge) { trace(); g.strokeColor = edge; g.lineWidth = 1; g.stroke(); }
  }

  private drawResonance(game:Game):void {
    const cue=game.resonance;
    if(!cue)return;
    const elapsed=game.totalSeconds-cue.at;
    if(elapsed<0 || elapsed>=.88)return;
    const [a,b]=game.profile.build.equipment;
    if(!a||!b)return;
    const pair=GEAR_PAIRS.find(([l,r])=>(l===a&&r===b)||(l===b&&r===a));
    if(!pair)return;
    const palette:Record<EquipmentId,string>={rubyLens:'#FF586E',verdantRotor:'#41EEA3',sapphirePrism:'#62AEFF',ivoryPlating:'#FFF2C5',blackSeal:'#C592FF',echoCore:'#FFBE55'};
    const first=palette[pair[0]],second=palette[pair[1]];
    const low=this.preferences.lowEffects, t=Math.min(1,elapsed/.52), ease=1-(1-t)**3;
    const {mode}=cue, follow=mode==='ward'||mode==='surge';
    const x=follow?game.player.x:cue.x, y=follow?game.player.y:cue.y;
    const radius=mode==='void'?68-46*ease:mode==='ward'?34+12*ease:mode==='surge'?39+10*ease:18+55*ease;
    if(t<1){
      const alpha=Math.round(235*(1-t*t));
      const n=low?4:mode==='frost'||mode==='ward'?6:8;
      for(let i=0;i<n;i++){
        const angle=i*2*Math.PI/n+(mode==='surge'?3*t:mode==='void'?-2*t:.2);
        const dx=Math.cos(angle),dy=Math.sin(angle),ink=color(i%2?first:second,alpha);
        const px=x+radius*dx,py=y+radius*dy;
        if(mode==='ward'||mode==='surge'){
          const span=Math.PI*.75/n;
          this.line(x+radius*Math.cos(angle-span),y+radius*Math.sin(angle-span),px,py,ink,3);
          this.line(px,py,x+radius*Math.cos(angle+span),y+radius*Math.sin(angle+span),ink,3);
        }else{
          const length=mode==='burst'?24*(1-t):12;
          this.line(px,py,px-dx*length,py-dy*length,ink,2.5);
          if(!low)this.polygon(px,py,(mode==='frost'?6:4)*(1-t)+1,mode==='frost'?4:3,ink,angle+t);
        }
      }
    }
    // One compact cue, offset above the hero and below the boss telegraph header.
    const opacity=Math.min(1,(.88-elapsed)/.24);
    const cx=game.player.x,cy=game.player.y+87+(low?0:8*ease);
    this.bevel(cx-70,cy-14,140,28,color('#071727',Math.round(205*opacity)),undefined,6);
    this.polygon(cx-55,cy,5,4,color(first,Math.round(255*opacity)),0);
    this.polygon(cx+55,cy,5,4,color(second,Math.round(255*opacity)),0);
    this.text(pair[2],cx-48,cy,16,P.text,96,true,'center',22);
  }

  private drawPlayerVisual(game: Game, time: number): void {
    const { x, y, recoil, hitTime, facing } = game.player, ratio = game.ratio;
    const low = this.preferences.lowEffects, black = isBlack(ratio);
    const target = game.autoAttack ? game.basicAttackTarget : null;
    const angle = game.manualAimAngle ?? (target && (target.x !== x || target.y !== y)
      ? Math.atan2(target.y - y, target.x - x) : facing);
    const dt = time - this.visualTime;
    const snap = low || !this.visualRatio || this.visualTime < 0 || dt < 0 || dt > .25;
    this.visualTime = time;
    const blend = snap ? 1 : 1 - Math.exp(-dt * 16);
    this.visualRatio ??= { ...ratio };
    for (const c of COLORS) this.visualRatio[c] += (ratio[c] - this.visualRatio[c]) * blend;
    this.visualBlack += (Number(black) - this.visualBlack) * blend;
    const violet = '#BE8AFF', cyan = '#C8FAFF', palette = ['#FF3B5C', '#2EE68A', '#3B82F6'];
    // Swept plates leave the central hitbox clear, even at maximum share.
    const shell = [10, 1, 1, 15, -9, 18, -3, 6, -3, -8, 2, -13];
    const facet = [9, 1, 1, 14, -6, 16, 1, 7];
    const fracture = [7, 1, 0, 6, 2, 1, -2, -5, 4, 0];
    const prism = [12, 0, -8, 10, -5, 0, -8, -10];
    const kick = low ? 0 : 4 * Math.max(0, Math.sin(Math.PI * recoil / .12));
    const rgbAlpha = 1 - this.visualBlack;
    const { vx, vy } = this.playerMotion;
    const speed = Math.hypot(vx, vy);
    // Motion streaks are visual only: this game has no player dash action.
    if (!low && game.phase === 'battle' && speed >= RULES.playerSpeed * .88) {
      for (let i = 3; i >= 1; i--) {
        this.playerFacet(x - vx / speed * i * 15, y - vy / speed * i * 15, angle, 1 - i * .08,
          prism, color(black ? violet : cyan, 42 - i * 9), color(black ? violet : cyan, 116 - i * 27));
      }
    }
    this.circle(x, y, RULES.playerRadius, color(black ? violet : cyan, 124), false, 1.2);
    for (let i = 0; i < 4; i++) {
      const a = Math.PI * i / 2, r = RULES.playerRadius;
      this.line(x + Math.cos(a) * (r - 2), y + Math.sin(a) * (r - 2), x + Math.cos(a) * (r + 2), y + Math.sin(a) * (r + 2), color(cyan, 145), 1);
    }
    const bx = x - Math.cos(angle) * kick, by = y - Math.sin(angle) * kick;
    const pulse = low ? 1 : 1 + Math.sin(time * 8) * .035;
    for (let i = 0; i < COLORS.length; i++) {
      const a = angle + [2 * Math.PI / 3, 0, -2 * Math.PI / 3][i];
      const share = this.visualRatio[COLORS[i]];
      const size = share < 1 / 3 ? .75 + .25 * Math.max(0, (share - .15) / (1 / 3 - .15))
        : 1 + .35 * Math.min(1, (share - 1 / 3) / (.6 - 1 / 3));
      const reach = 20 + (size - 1) * 9;
      if (rgbAlpha > .01) {
        const ox = bx + Math.cos(a) * reach, oy = by + Math.sin(a) * reach, tint = palette[i];
        this.playerFacet(ox, oy, a, size, shell, color(tint, Math.round(rgbAlpha * (115 + size * 75))), color(tint, Math.round(255 * rgbAlpha)));
        this.playerFacet(ox, oy, a, size, facet, color('#F3FEFF', Math.round(rgbAlpha * 90)));
      }
      if (this.visualBlack > .01) {
        const ox = bx + Math.cos(a) * 21 * pulse, oy = by + Math.sin(a) * 21 * pulse;
        this.playerFacet(ox, oy, a, 1.12 * pulse, shell, color('#21182F', Math.round(255 * this.visualBlack)), color(violet, Math.round(230 * this.visualBlack)));
        this.playerFacet(ox, oy, a, 1.12 * pulse, facet, color('#6618A5', Math.round(163 * this.visualBlack)));
        this.playerFacet(ox, oy, a, 1.12 * pulse, fracture, color('#E3B6FF', Math.round(225 * this.visualBlack)));
      }
    }
    this.playerFacet(bx, by, angle, 1, prism, color(black ? '#281B42' : '#43889A'), color(black ? violet : cyan));
    this.playerFacet(bx, by, angle, .65, prism, color(black ? '#C27DFF' : '#EAFFFF'));
    const nose = 47 + kick * 1.5;
    this.playerFacet(bx + Math.cos(angle) * nose, by + Math.sin(angle) * nose, angle, 1,
      [7, 0, -6, 8, -3, 0, -6, -8], color(black ? violet : cyan));
    if(game.gearShield>0){
      this.circle(x,y,35,color(P.cyan,175),false,2);
      this.text(`护盾 ${Math.ceil(game.gearShield)}`,x-60,y-61,14,P.cyan,120,true,'center',18);
    }
    if(game.gearOverdrive>0)this.circle(x,y,39,color('#43F6A8',175),false,2);
    // Screen feedback from the existing damage timer, not a damage-absorbing shield.
    if (hitTime > 0) {
      const f = Math.min(1, hitTime / .22);
      this.circle(x, y, RULES.playerRadius + 3, color('#FF737D', Math.round(220 * f)), false, 2);
      if (!low) for (let i = 0; i < 7; i++) {
        const a = i * Math.PI * 2 / 7 + .3, r = 17 + (1 - f) * 32;
        this.playerFacet(x + Math.cos(a) * r, y + Math.sin(a) * r, a + 1 - f, .5 + .5 * f,
          [8, 0, 1, 4, -5, 1, 0, -4], color(i % 3 === 0 ? '#FF737D' : cyan, Math.round(204 * f)));
      }
    }
  }

  private drawAttackGuide(game: Game): void {
    const { x, y, attackRange } = game.player;
    const angle = game.manualAimAngle;
    if (angle !== null) {
      const dx = Math.cos(angle), dy = Math.sin(angle);
      const endX = x + dx * attackRange, endY = y + dy * attackRange;
      if (!this.preferences.lowEffects) this.line(x + dx * 29, y + dy * 29, endX, endY, color(ATTACK_ORANGE, 48), 7);
      this.line(x + dx * 29, y + dy * 29, endX, endY, color(ATTACK_ORANGE, 190), 2);
      this.circle(endX, endY, 4, ATTACK_ORANGE, false, 1.5);
    } else if (game.autoAttack) {
      const target = game.basicAttackTarget;
      if (!target) return;
      const dx = target.x - x, dy = target.y - y, distance = Math.hypot(dx, dy);
      const end = distance - target.radius;
      for (let from = 29; from < end; from += 15) {
        const to = Math.min(from + 8, end);
        this.line(x + dx * from / distance, y + dy * from / distance,
          x + dx * to / distance, y + dy * to / distance, color(ATTACK_CYAN, 165), 2);
      }
    }
  }
  private drawAttackButton(game: Game, time: number): void {
    if (game.phase !== 'battle' || this.blocking) return;
    const { attack: a } = this.combatControls;
    const angle = game.manualAimAngle;
    const held = angle !== null;
    const auto = game.autoAttack && !held;
    const frame = this.frames.get(held ? ATTACK_ART.manualFrame : ATTACK_ART.goldFrame);
    const shard = this.frames.get(ATTACK_ART.shard);
    if (!frame || !shard) {
      this.attackButton.active = false;
      const tint = held ? ATTACK_ORANGE : '#F5C242';
      this.circle(a.x,a.y,a.radius,color('#0A1726',230),true);
      this.circle(a.x,a.y,a.radius,tint,false,2);
      if (auto || held) this.circle(a.x,a.y,a.radius*1.25,auto ? ATTACK_CYAN : tint,false,2);
      this.polygon(a.x,a.y,a.radius*.33,4,'#FFF0CF',0);
      return;
    }
    this.attackButton.active = true;
    this.attackButton.setPosition(a.x,a.y,0);
    const apply = (sprite: Sprite, art: SpriteFrame | undefined, size: number, rotation = 0) => {
      sprite.node.active = !!art;
      if (!art) return;
      sprite.spriteFrame = art;
      sprite.node.getComponent(UITransform)!.setContentSize(size,size);
      sprite.node.angle = rotation;
    };
    // Register all crops to the same source scale (230 px visible base diameter).
    const unit = 2 * a.radius / 230;
    apply(this.attackLayers[0],auto ? this.frames.get(ATTACK_ART.autoOrbit) : undefined,336*unit,
      this.preferences.lowEffects ? 0 : (time*18)%360);
    apply(this.attackLayers[1],held ? this.frames.get(ATTACK_ART.manualOrbit) : undefined,336*unit,
      held ? angle*180/Math.PI - 45 : 0);
    apply(this.attackLayers[2],frame,256*unit);
    apply(this.attackLayers[3],shard,128*unit);
    this.attackLayers[3].color = color(held ? '#FFD2AC' : '#FFFFFF');
  }
  private battleSkills(game: Game, time: number): void {
    const layout=this.combatControls,a=layout.attack,s=layout.scale;
    this.skillButton(game,'bomb',layout.bomb.x,layout.bomb.y,HEX.r,'1',time,layout.bomb.radius);
    this.skillButton(game,'pulse',layout.pulse.x,layout.pulse.y,'#53E6E0','2',time,layout.pulse.radius);
    this.drawAttackButton(game,time);
    if(this.skillHint && time<this.skillHint.until && game.phase==='battle'){
      const hintY=layout.bomb.y+layout.bomb.radius+14;
      this.bevel(a.x-260*s,hintY,334*s,36*s,color('#0A1928',235),'#486474',8);
      this.text(`${SKILLS[this.skillHint.key].name}未解锁 · 请在随机商店购买`,a.x-254*s,hintY+18*s,16*s,P.text,322*s,false,'center',28*s);
    }
  }
  private skillButton(game: Game, key: SkillKey, x: number, y: number, tint: string, shortcut: string, time: number, radius: number): void {
    const level = game.run.skills[key], cd = game.cooldowns[key], s=this.combatControls.scale;
    const enabled = game.phase === 'battle' && level > 0 && cd <= 0;
    const rim=level===0?'#657D90':enabled?'#72CBCB':'#516B7D';
    if(enabled)this.softGlow(x,y,radius+8*s,tint,20);
    this.circle(x,y-4*s,radius+2*s,'#030C16',true);
    this.discGradient(x,y,radius,rim,'#283E51');
    this.circle(x,y,radius-4*s,'#152739',true);
    this.circle(x,y,radius-7*s,color(rim,190),false,1.5*s);
    this.discGradient(x,y,radius-10*s,'#243546','#101E30');
    this.arcStroke(x,y,radius-2*s,0.5,2.65,color('#A3BDCD',100),1.2*s);
    if(key==='pulse')this.pulseGlyph(x,y+7*s,level===0?'#6AAFB3':cd>0?'#52868E':'#89EFE5',s);
    else this.icon(key,x,y+7*s,radius*1.13,level===0?130:cd>0?100:255);
    if(cd>0){const g=this.graphics;g.moveTo(x,y);g.arc(x,y,radius-4*s,Math.PI/2,Math.PI/2+Math.PI*2*cd/game.skillCooldowns[key],false);g.close();g.fillColor=color(P.bg,185);g.fill();}
    if(cd>0)this.text(`${cd.toFixed(1)}s`,x-radius,y+5*s,20*s,P.text,radius*2,true,'center',38*s);
    this.text(SKILLS[key].name,x-radius,y-22*s,17*s,level===0?'#C2D0D9':'#E8EEE9',radius*2,false,'center',26*s);
    if(level===0)this.lockBadge(x+radius-6*s,y-radius+9*s);
    this.boxes.push({x:x-radius,y:y-radius,w:radius*2,h:radius*2,shape:'circle',enabled:game.phase==='battle'&&(level===0||enabled),action:()=>{
      if(level===0)this.skillHint={key,until:time+2};else this.actions.skill(key);
    }});
  }
  private lockBadge(x:number,y:number):void {
    this.circle(x,y-1,11,'#07131F',true);
    this.discGradient(x,y,10,'#74899A','#384E61');
    this.circle(x,y,8,'#16293A',true);
    const g=this.graphics;g.arc(x,y+2,3.4,0,Math.PI,false);g.strokeColor=color('#BCCBD5');g.lineWidth=2;g.stroke();
    this.roundBox(x-4.5,y-5,9,7,1.5,'#BCCBD5');
    this.circle(x,y-1,1.2,'#23384A',true);this.line(x,y-1,x,y-3,'#23384A',1.2);
  }
  private shop(game: Game): void {
    this.shopFrame();
    this.shopCrate(234,610);
    this.text('局内商店 · 随机补给',282,612,35,'#AEFCF7',465,true);
    this.goldBadge(778,612,146);
    this.bevel(936,590,146,44,'#0B2534','#4CA5B4',11);
    this.text(`第 ${game.run.wave} / ${game.chapter.waves} 波`,944,612,20,'#B1ECFA',130,true,'center');
    this.line(217,568,1082,568,color(SHOP_CYAN,64),1);

    const stock = game.run.stock;
    stock?.cards.forEach((id, slot) => this.shopCard(game,id,slot));
    this.text('每波更换商品。本波再次打开时保留当前货架。',220,169,17,P.muted,840,false,'center');

    const refresh = game.canRefreshShop;
    this.shopButton(220,85,264,56,'utility',refresh,this.actions.refreshShop);
    const refreshTint = refresh ? '#B2F0F1' : '#859AAE';
    this.shopRefreshGlyph(259,113,refreshTint);
    this.text('刷新',280,113,21,refreshTint,60,true,'center');
    if (stock) {
      const price = refreshPrice(stock);
      this.icon('coin-small',390,113,24,refresh?255:125);
      this.text(`${price}`,408,113,22,refresh?SHOP_GOLD:refreshTint,44,true,'left');
      if (game.run.money < price) this.text('金币不足',220,70,13,refreshTint,264,false,'center');
    }

    this.shopButton(505,81,270,64,'primary',true,()=>this.dismiss());
    this.text('继续战斗',515,113,30,'#332312',250,true,'center');
    this.shopButton(796,85,264,56,'utility',game.canRebirth,() => { this.confirmRebirth = true; });
    if (!game.canRebirth) {
      this.lockBadge(829,113);
      this.text(`第 ${RULES.rebirthWave} 波解锁转生`,846,113,19,'#A8B7C7',192,true,'center');
    } else {
      this.icon('point-small',829,113,26);
      this.text(`转生 +${game.run.completed} 点`,846,113,21,SHOP_GOLD,192,true,'center');
    }
  }
  private shopFrame(): void {
    const x=153, y=43, w=974, h=634;
    this.bevel(x-4,y-4,w+8,h+8,color('#22A6C4',38),undefined,32);
    this.bevel(x,y,w,h,color('#0A1828',237),'#459AAE',29);
    this.bevel(x+7,y+7,w-14,h-14,color('#192D43',90),'#284B60',24);
    this.bevel(x+21,y+h-102,w-42,81,color('#1C3952',95),undefined,14);
    this.bevel(x+22,y+17,w-44,90,color('#0B1625',130),undefined,13);
    for (const side of [-1,1]) for (const vertical of [-1,1]) {
      const edge = side < 0 ? x : x+w, tip = vertical < 0 ? y : y+h;
      const g = this.graphics;
      for (const [width,alpha] of [[8,35],[2.6,255]]) {
        g.moveTo(edge,tip-vertical*76);
        g.lineTo(edge,tip-vertical*29);
        g.lineTo(edge-side*29,tip);
        g.lineTo(edge-side*86,tip);
        g.strokeColor=color(SHOP_GOLD,alpha); g.lineWidth=width; g.stroke();
      }
      this.line(edge-side*96,tip,edge-side*195,tip,color(SHOP_CYAN,175),1.5);
      this.line(edge,tip-vertical*86,edge,tip-vertical*168,color(SHOP_CYAN,148),1.5);
      this.polygon(edge-side*99,tip-vertical*7,3,4,SHOP_GOLD);
    }
    this.line(540,y+h-7,740,y+h-7,color(SHOP_CYAN,190),2);
    this.polygon(640,y+h-7,5,4,SHOP_GOLD);
  }
  private shopCrate(x: number, y: number): void {
    this.softGlow(x,y,39,SHOP_GOLD,110);
    this.bevel(x-24,y-22,48,35,'#433322',SHOP_GOLD,7);
    this.bevel(x-27,y+4,54,14,'#835C30','#FFE2A1',5);
    this.line(x-17,y+3,x-17,y-17,'#BE8C50',2);
    this.line(x+16,y+3,x+16,y-17,'#BE8C50',2);
    this.bevel(x-10,y-12,20,13,'#2D7F89',SHOP_CYAN,3);
    this.polygon(x,y-5,3,4,'#D5FFFB');
    this.bevel(x+13,y+9,25,25,'#193A4B','#D9FDF8',5);
    for (const offset of [-6,0,6]) this.circle(x+25+offset,y+21+offset,2,'#FFDE98',true);
  }
  private shopCard(game: Game, id: ShopItemId | null, slot: number): void {
    const x=220+slot*287, y=192, w=266, h=340, cx=x+w/2;
    const item = id ? SHOP_ITEMS[id] : null;
    const key = item?.kind === 'skill' ? item.skill : item?.color;
    const tint = item ? SHOP_TINT[item.kind === 'skill' ? (item.skill === 'bomb' ? 'r' : 'g') : item.color] : '#5D748D';
    this.bevel(x-3,y-3,w+6,h+6,color(tint,item?47:20),undefined,19);
    this.bevel(x,y,w,h,'#0D1A2B',tint,16);
    this.bevel(x+6,y+6,w-12,h-12,color(tint,item?23:9),undefined,12);
    this.softGlow(cx,452,103,tint,item?103:32);
    this.line(x+23,y+h,x+73,y+h,tint,2.4);
    this.line(x+w-73,y+h,x+w-23,y+h,tint,2.4);
    this.line(x+24,y+6,x+63,y+6,color(tint,170),1.7);
    this.line(x+w-63,y+6,x+w-24,y+6,color(tint,170),1.7);
    this.shopSocket(cx,441,tint,item !== null);

    if (!item) {
      this.line(cx-15,442,cx-4,431,'#7991A5',3);
      this.line(cx-4,431,cx+16,451,'#7991A5',3);
      this.text('本波已购买',x+13,353,25,'#BCCBDA',w-26,true,'center');
      this.text('刷新后可更换货架',x+12,281,16,'#8D9FAF',w-24,false,'center');
      this.shopButton(x+13,y+19,w-26,47,'purchase',false);
      this.text('已购买',x+13,y+42,19,'#8397A9',w-26,true,'center');
      return;
    }

    if (key && this.frames.has(key)) this.icon(key,cx,441,85);
    else this.polygon(cx,441,25,item.kind === 'resistance' ? 6 : 4,color(tint,108),Math.PI/2,tint);
    const offer = shopOffer(game.run,item,game.profile);
    const level = item.kind === 'skill' ? game.run.skills[item.skill]
      : item.kind === 'attribute' ? game.run.attributes[item.color] : game.run.resistanceLevels[item.color];
    const title = item.kind === 'skill' ? `${SKILLS[item.skill].name} · 核心技能`
      : `${COLOR_NAMES[item.color]}色${item.kind === 'attribute' ? '属性' : '抗性'}`;
    const description = item.kind === 'skill' ? '取得后启用永久技能强化'
      : item.kind === 'attribute' ? '伤害 +3% · 改变三色占比'
        : `抗性 +25 · 减少${item.color === 'k' ? '黑化' : `${COLOR_NAMES[item.color]}色`}伤害`;
    this.text(title,x+12,353,26,'#F3F1F8',w-24,true,'center');
    this.bevel(cx-84,304,168,29,color(tint,42),tint,10);
    this.text(offer.capped?`本局 Lv.${level}`:`本局 Lv.${level} → Lv.${level+1}`,cx-80,318.5,16,'#E2E6F4',160,true,'center');
    this.text(description,x+10,279,17,'#D6E2ED',w-20,false,'center');

    const affordable = game.run.money >= offer.price;
    const enabled = !offer.capped && affordable;
    this.shopButton(x+13,y+19,w-26,47,'purchase',enabled,() => this.actions.buy(slot));
    if (offer.capped) this.text('已满级',x+13,y+42,20,'#A0B4C6',w-26,true,'center');
    else if (!affordable) {
      this.icon('coin-small',x+54,y+42,23,128);
      this.text(`金币不足 / 需 ${offer.price}`,x+71,y+42,17,'#A3B5C6',w-95,true,'left');
    } else {
      this.icon('coin-small',cx-24,y+42,30);
      this.text(`${offer.price}`,cx-6,y+42,24,'#322317',65,true,'left');
    }
  }
  private shopSocket(x: number, y: number, tint: string, active: boolean): void {
    this.circle(x,y,53,'#0B1526',true);
    this.circle(x,y,53,color(tint,65),false,5);
    this.circle(x,y,49,color(tint,190),false,1.3);
    this.circle(x,y,42,color(tint,82),false,1);
    for (const start of [0,Math.PI/2,Math.PI,Math.PI*1.5]) {
      const edge = start+.19, end = start+1.24;
      this.arcStroke(x,y,59,edge,end,color(tint,82),5);
      this.arcStroke(x,y,59,edge,end,tint,1.7);
      this.arcStroke(x,y,48,start+.23,start+.63,active?SHOP_CYAN:'#5D748D',2.2);
      const dx=Math.cos(start), dy=Math.sin(start);
      this.line(x+dx*56,y+dy*56,x+dx*65,y+dy*65,active?SHOP_CYAN:tint,2);
    }
    this.line(x-94,y,x-69,y,color(tint,120),1);
    this.line(x+69,y,x+94,y,color(tint,120),1);
    this.polygon(x-96,y,2.5,4,tint);
    this.polygon(x+96,y,2.5,4,tint);
  }
  private shopButton(x: number, y: number, w: number, h: number, kind: 'purchase' | 'primary' | 'utility', enabled: boolean, action?: () => void): void {
    const gold = enabled && kind !== 'utility';
    const cut = kind === 'primary' ? 15 : 11;
    if (gold) this.bevel(x-3,y-3,w+6,h+6,color(SHOP_GOLD,47),undefined,cut+2);
    this.bevel(x,y,w,h,gold?'#BD823D':enabled?'#17384A':'#132333',gold?'#FFE5A0':enabled?'#538F9D':'#486173',cut);
    if (gold) {
      // Draw the amber face as a vertical gradient inside its clipped corners.
      const top=color('#FFE291'), bottom=color('#B57B36'), g=this.graphics;
      for (let row=0;row<18;row++) {
        const lo=3+(h-6)*row/18, hi=3+(h-6)*(row+1)/18, t=(row+.5)/18;
        const l=Math.max(3,cut+2-lo,cut+2-(h-lo)), u=Math.max(3,cut+2-hi,cut+2-(h-hi));
        g.moveTo(x+l,y+lo); g.lineTo(x+w-l,y+lo); g.lineTo(x+w-u,y+hi); g.lineTo(x+u,y+hi); g.close();
        g.fillColor=new Color(bottom.r+(top.r-bottom.r)*t,bottom.g+(top.g-bottom.g)*t,bottom.b+(top.b-bottom.b)*t); g.fill();
      }
      this.line(x+17,y+h-3,x+w-17,y+h-3,'#FFF0B8',1.7);
      for (const side of [-1,1]) {
        const edge=side<0?x:x+w;
        this.line(edge,y+cut,edge,y+h-cut,SHOP_CYAN,2);
        this.line(edge,y+h-cut,edge-side*cut,y+h,SHOP_CYAN,1.8);
        this.line(edge,y+cut,edge-side*cut,y,SHOP_CYAN,1.8);
      }
    } else this.line(x+15,y+h-4,x+w-15,y+h-4,color(SHOP_CYAN,enabled?106:33),1.2);
    if (action) this.boxes.push({x,y,w,h,action,enabled});
  }
  private shopRefreshGlyph(x: number, y: number, tint: string): void {
    // Trace the long arc explicitly so angle wrapping cannot select the short gap.
    const g = this.graphics, radius = 11, steps = 24;
    g.strokeColor = color(tint);
    g.lineWidth = 3;
    g.moveTo(x + radius, y);
    for (let i = 1; i <= steps; i++) {
      const a = -i * (5 * Math.PI / 3) / steps;
      g.lineTo(x + radius * Math.cos(a), y + radius * Math.sin(a));
    }
    g.lineTo(x + 4, y + 3);
    g.moveTo(x + 5.5, y + 9.53);
    g.lineTo(x - 1, y + 11);
    g.stroke();
  }
  private paused(game: Game): void {
    // Panel 150..570 (centred on 360). Buttons share a 16px gap and a 47px bottom margin.
    this.panel(382, 150, 516, 420, P.cyan, false);
    this.text('已暂停', 420, 522, 36, P.text, 440, true, 'center');
    this.text(`第 ${game.run.wave}/${game.chapter.waves} 波 · 可从最近的检查点恢复`, 422, 476, 18, P.muted, 436, false, 'center');
    this.button(422, 380, 436, 60, '继续战斗', () => this.dismiss(), P.gold, true, true);
    this.button(422, 319, 210, 45, '返回大厅', () => this.closePopup(this.actions.home), P.line);
    this.button(648, 319, 210, 45, game.canRebirth ? `转生 +${game.run.completed} 点` : '完成 5 波可转生', () => { this.confirmRebirth = true; }, P.gold, game.canRebirth);
    this.button(422, 258, 210, 45, '玩法说明', () => { this.help = true; }, P.line);
    this.button(648, 258, 210, 45, '放弃试炼', () => { this.confirmAbandon = true; }, P.line);
    this.button(422, 197, 436, 45, '声音 / 显示设置', () => { this.settingsOpen = true; }, P.line);
  }
  private result(game: Game): void {
    const win = game.phase === 'victory';
    this.backdrop(0);
    this.panel(270, 73, 740, 550, win ? P.gold : HEX.r);
    this.orbit(640,466,86,0);
    this.icon(win ? 'point' : 'k',640,466,100);
    this.text(win ? `${CHAPTERS[game.lastChapter].name} · 已贯穿` : '本次试炼结束', 310, 327, 36, P.text, 660, true, 'center');
    this.text(win ? `完成 ${CHAPTERS[game.lastChapter].waves} 波 · 已结算 ${game.lastReward} 永久属性点` : '死亡结算 0 点 · 已有永久成长全部保留', 310, 265, 23, win ? P.gold : P.muted, 660, false, 'center');
    this.text(win ? `含远征首通奖励 ${game.lastFirstClearBonus} 点 · 重复通关每次 ${CHAPTERS[game.lastChapter].waves} 点` : '已领取的里程碑、装备解锁与天赋全部保留。', 310, 212, 18, P.muted, 660, false, 'center');
    this.button(362, 97, 266, 70, '永久成长', () => { this.actions.home(); this.growthOpen = true; }, P.gold, true, true);
    this.button(650, 97, 266, 70, '再试一次', this.actions.start, P.line);
  }
  private settingsModal(audioStatus: string): void {
    this.bevel(140,52,1000,620,color('#378F9B',32),undefined,27);
    this.bevel(146,58,988,608,color('#102236',244),'#396E85',23);
    this.bevel(152,64,976,596,color('#112538',55),'#3F6176',19);
    this.bevel(154,563,972,95,color('#275069',44),undefined,16);
    for (const side of [-1,1]) for (const vertical of [-1,1]) {
      const x = 640 + side*494, y = 362 + vertical*304, cut = 23;
      const g = this.graphics;
      for (const [width, alpha] of [[8,32],[2.4,235]]) {
        g.moveTo(x-side*56,y); g.lineTo(x-side*cut,y); g.lineTo(x,y-vertical*cut); g.lineTo(x,y-vertical*56);
        g.strokeColor = color(SETTINGS_GOLD,alpha); g.lineWidth = width; g.stroke();
      }
    }
    this.line(146,116,146,608,color(SETTINGS_CYAN,164),1.6);
    this.line(1134,116,1134,608,color(SETTINGS_CYAN,164),1.6);
    this.line(186,565,1094,565,'#3C6677',1.2);
    this.line(186,565,390,565,SETTINGS_CYAN,2);
    this.line(390,565,416,565,SETTINGS_GOLD,2);
    if (this.frames.has('system-settings')) this.icon('system-settings',216,611,50);
    else this.text('⚙',194,611,38,SETTINGS_CYAN,44,true,'center');
    this.text('系统设置 · 声音与显示',252,611,32,SETTINGS_CYAN,730,true);
    this.settingsAction(1042,587,48,48,'',()=>this.dismiss());
    this.line(1059,604,1073,618,SETTINGS_CYAN,2.2);
    this.line(1059,618,1073,604,SETTINGS_CYAN,2.2);

    this.settingsVolume('music','背景音乐');
    this.settingsVolume('effects','战斗音效');
    this.settingsAction(1016,394,78,44,'试听',this.actions.previewSound,false,18);

    this.bevel(186,223,440,130,'#0B1B2B','#3A6176',12);
    this.bevel(646,223,448,130,'#0B1B2B','#3A6176',12);
    this.text('攻击范围指示',206,324,23,P.text,394,true);
    this.text('画质与特效',666,324,23,P.text,400,true);
    this.bevel(204,242,404,48,'#0D2031','#38576B',9);
    (['auto','always','off'] as const).forEach((range,i)=>{
      const x=205+i*134, selected=this.preferences.range===range;
      if(selected){
        this.bevel(x+1,243,131,46,color(SETTINGS_CYAN,24),SETTINGS_CYAN,8);
        this.line(x+15,287,x+118,287,SETTINGS_GOLD,2);
      } else if(i>0 && !(i===1 && this.preferences.range==='auto')) this.line(x-1,252,x-1,280,'#37576C',1);
      this.text(['开场显示','始终显示','关闭'][i],x,266,19,selected?'#E4FFFA':P.muted,134,selected,'center');
      this.boxes.push({x,y:242,w:134,h:48,enabled:true,action:()=>this.actions.settings({range})});
    });
    const low=this.preferences.lowEffects;
    this.text('低特效模式',666,266,20,P.text,272);
    this.roundBox(950,246,122,40,20,low?'#154045':'#132738',low?SETTINGS_CYAN:'#5A7988',1.5);
    this.circle(low?1050:972,266,14,low?SETTINGS_CYAN:'#647E8D',true);
    this.text(low?'开启':'关闭',low?963:991,266,17,low?'#D9FFFB':P.muted,64,true,'center');
    this.boxes.push({x:664,y:242,w:412,h:48,enabled:true,action:()=>this.actions.settings({lowEffects:!low})});

    this.bevel(186,169,908,34,'#0B1928','#233F53',7);
    this.text(`音频诊断：${audioStatus || '等待音频状态'}`,202,186,15,'#87A9B9',876,false,'left',30);
    this.settingsAction(186,86,440,62,'重看新手引导',()=>this.closePopup(()=>{this.settingsOpen=false;this.tutorialPage=0;this.tutorial=true;}));
    this.settingsAction(646,86,448,62,'确认并返回',()=>this.dismiss(),true,25);
  }
  private settingsAction(x:number,y:number,w:number,h:number,title:string,action:()=>void,primary=false,size=23):void {
    const edge=primary?SETTINGS_GOLD:'#5CBFC8';
    this.bevel(x-3,y-3,w+6,h+6,color(edge,30),undefined,11);
    this.bevel(x,y,w,h,primary?'#B6752F':'#132838',edge,10);
    this.bevel(x+3,y+3,w-6,h-6,primary?'#F0BD67':'#102233',primary?'#EFA654':'#2C5265',8);
    if(primary){
      this.bevel(x+5,y+h*.48,w-10,h*.52-5,'#FFD98D',undefined,6);
      this.line(x+14,y+h-4,x+w-14,y+h-4,'#FFF1C1',2);
    }
    if(title)this.text(title,x+8,y+h/2,size,primary?'#38230F':P.text,w-16,true,'center');
    this.boxes.push({x,y,w,h,enabled:true,action});
  }
  private settingsVolume(key:VolumeChannel,title:string):void {
    const y=VOLUME_TRACK[key], {left,right}=VOLUME_TRACK;
    const value=this.preferences[key], thumb=left+(right-left)*value;
    const tint=value>0?SETTINGS_CYAN:'#7E9CA9';
    this.bevel(186,y-29,908,58,color('#081624',138),'#2B475C',9);
    this.settingsAction(196,y-22,46,44,'',()=>this.toggleVolume(key));
    this.settingsVolumeGlyph(key,219,y,tint,value===0);
    this.text(title,252,y,23,P.text,145,true);
    this.bevel(left-5,y-9,right-left+10,18,'#081321','#446D7C',5);
    if(value>0){
      const a=color('#2CE9E2'), b=color('#FFD16F'), width=thumb-left, steps=Math.max(1,Math.ceil(width/8));
      this.line(left,y,thumb,y,color(SETTINGS_CYAN,45),13);
      for(let i=0;i<steps;i++){
        // Cyan to warm gold across the active fill; fewer segments when nearly muted.
        const t=i/Math.max(1,steps-1);
        const mix=(l:number,r:number)=>Math.round(l+(r-l)*t);
        const x=left+width*i/steps;
        this.rect(x,y-4,width/steps+.15,8,new Color(mix(a.r,b.r),mix(a.g,b.g),mix(a.b,b.b)));
      }
      this.line(left,y+3,thumb,y+3,color('#EBFFEF',160),1);
    }
    this.polygon(thumb,y,15,4,color(tint,52),0);
    this.polygon(thumb,y,10,4,tint,0);
    this.polygon(thumb,y,6,4,'#FFF5D0',0);
    this.text(`${Math.round(value*100)}%`,936,y,24,tint,70,true,'center');
  }
  private settingsVolumeGlyph(key:VolumeChannel,x:number,y:number,tint:string,muted:boolean):void {
    if(key==='music'){
      this.circle(x-6,y-7,4.5,tint,true);
      this.circle(x+6,y-4,4.5,tint,true);
      this.line(x-2,y-7,x-2,y+10,tint,2.5);
      this.line(x+10,y-4,x+10,y+13,tint,2.5);
      this.line(x-2,y+9,x+10,y+12,tint,3.5);
    }else{
      const g=this.graphics;
      g.moveTo(x-12,y-4); g.lineTo(x-7,y-4); g.lineTo(x,y-10); g.lineTo(x,y+10); g.lineTo(x-7,y+4); g.lineTo(x-12,y+4); g.close();
      g.fillColor=color(tint); g.fill();
      if(!muted)for(const r of [7,12]) this.arcStroke(x-1,y,r,-.65,.65,tint,1.8);
    }
    if(muted){this.line(x-13,y+13,x+13,y-13,'#112333',5);this.line(x-13,y+13,x+13,y-13,SETTINGS_GOLD,2);}
  }
  private tutorialModal(): void {
    const pages = [
      ['移动与普攻','左侧拖动摇杆；默认自动接敌与开火，移动优先。\n右下普攻点按单发，按住可拖动瞄准。\n松手恢复自动索敌。'],
      ['危险与战技','金色方向线表示危险：及时横向离开。\n右上角商店可随时暂停战斗，从随机货架选购，或用金币刷新。\n当局抽到炸弹或波，才能使用右侧技能按钮。'],
      ['成长与检查点','完成击杀配额自动前进，并回复最多 15% 生命。\n第 15 波仅为试炼节点；两章均以 70 波结束远征。\n过 5 波可在暂停页转生；死亡不结算本局点数。'],
    ]; const page=pages[this.tutorialPage];
    this.panel(260,170,760,380,P.gold);
    this.text(`新手引导 ${this.tutorialPage+1} / 3 · ${page[0]}`,300,495,30,P.gold,680,true);
    this.text(page[1],300,379,23,P.text,680,false,'left',145);
    this.button(300,202,245,52,'跳过',()=>this.dismiss(),P.line);
    this.button(565,202,415,52,this.tutorialPage===2?'开始体验':'下一步',()=>{if(this.tutorialPage===2)this.dismiss();else this.tutorialPage++;},P.gold,true,true);
  }
  private storageStatus(storage: StorageState): void {
    if (!storage.text) return;
    // Reserve the error strip rather than drawing it on top of skill/control captions.
    for(let i=0;i<this.used;i++)if(this.labels[i].node.position.y<49)this.labels[i].node.active=false;
    this.rect(0,0,1280,38,'#392D1E');
    this.text(storage.text,16,19,14,P.gold,1010);
    if (storage.canRecover) this.button(1048, 1, 216, 28, '恢复上一份备份', () => { this.confirmRecover = true; }, P.gold);
    else if (storage.failed && storage.writable) this.button(1120, 1, 144, 28, '重试保存', this.actions.retrySave, P.gold);
  }
  private helpModal(): void {
    this.panel(236, 116, 808, 510, P.gold);
    this.text('用颜色理解战场', 270, 577, 32, P.text, 730, true);
    const rows = [
      ['R / 红', '弹色对应属性配比，按色结算抗性；标记免疫的精英完全挡住该色。', HEX.r],
      ['G / 绿', '按玩家绿占比提升普攻频率，不影响技能冷却。', HEX.g],
      ['B / 蓝', '命中减目标攻速 2 秒；取最高并刷新，不降低移动速度。', HEX.b],
      ['K / 黑', '仅 1:1:1 变黑、走黑抗；越接近等比，能穿过的敌人越多。', HEX.k],
    ];
    rows.forEach((row, i) => {
      this.text(row[0], 270, 505 - i * 56, 21, row[2], 105, true);
      this.text(row[1], 391, 505 - i * 56, 18, P.text, 615);
    });
    this.text('左摇杆移动 · 右下普攻点按 / 长按 / 拖动瞄准\n松手恢复自动索敌；普攻射程 360，蓝色只降低攻速\n桌面：WASD / 方向键移动，空格普攻，1 / 2 技能，Esc 暂停\n连续七十波 · 第 5 波后可在暂停页转生 · 死亡不结本局点数', 270, 259, 17, P.muted, 730, false, 'left', 110);
    this.button(774, 137, 234, 53, '明白了', () => this.dismiss(), P.cyan, true, true);
  }
  private abandonModal(): void {
    this.panel(362, 231, 556, 270, HEX.r);
    this.text('放弃这次试炼？', 396, 449, 31, P.text, 488, true, 'center');
    this.text('本局钱和临时成长会清空，不获得属性点。\n已有永久属性点不会损失。', 396, 376, 20, P.muted, 488, false, 'center', 70);
    this.button(396, 257, 235, 60, '继续试炼', () => this.dismiss(), P.cyan);
    this.button(649, 257, 235, 60, '确认放弃', () => this.closePopup(() => { this.confirmAbandon = false; this.actions.abandon(); }), HEX.r);
  }
  private rebirthModal(game:Game):void {
    this.panel(342,204,596,320,P.gold);
    this.text('结 算 转 生',378,474,30,P.gold,524,true,'center');
    this.text(`已完成 ${game.run.completed} 波 → +${game.run.completed} 永久点`,378,411,24,P.text,524,true,'center');
    this.text('本局金币、临时成长与技能将清空。\n已领取的试炼首通和里程碑奖励不会重复发放。',378,354,18,P.muted,524,false,'center',66);
    this.button(378,230,248,56,'继续远征',()=>this.dismiss(),P.line);
    this.button(644,230,258,56,'确认转生',()=>this.closePopup(()=>{this.confirmRebirth=false;this.actions.rebirth();}),P.gold,game.canRebirth,true);
  }
  private resetModal(game:Game):void {
    this.panel(342,204,596,320,P.gold);
    this.text('重置天赋？',378,474,30,P.text,524,true,'center');
    this.text(`花费 ${TALENT_RESET_COST} 永久点，退还全部已学天赋点。\n装备、符咒与永久属性不受影响。`,378,386,21,P.muted,524,false,'center',80);
    this.button(378,230,248,56,'保留天赋',()=>this.dismiss(),P.line);
    this.button(644,230,258,56,'确认重置',()=>this.closePopup(()=>{this.confirmReset=false;this.actions.resetTalents();}),P.gold,!game.hasCheckpoint&&game.profile.points>=TALENT_RESET_COST,true);
  }
  private recoverModal():void {
    this.panel(342,204,596,320,P.gold);
    this.text('恢复上一份备份？',378,474,30,P.text,524,true,'center');
    this.text('仅在备份有效时替换当前本地记录。\n确认前请保留当前异常存档，不会清空进度。',378,386,21,P.muted,524,false,'center',80);
    this.button(378,230,248,56,'取消',()=>this.dismiss(),P.line);
    this.button(644,230,258,56,'确认恢复',()=>this.closePopup(()=>{this.confirmRecover=false;this.actions.recover();}),P.gold,true,true);
  }
  private drawPopup(name: string, alpha: number, draw: () => void, dismiss: () => void, centerY = 360): void {
    let popup = this.popups.get(name);
    if (!popup) {
      const makeNode = (name: string, parent: Node): Node => {
        const node = new Node(name);
        node.layer = Layers.Enum.UI_2D;
        node.parent = parent;
        return node;
      };
      const node = makeNode(name, this.root);
      node.active = false;
      const maskNode = makeNode('Mask_Bg', node);
      maskNode.addComponent(UITransform);
      this.bindPopupInput(maskNode);
      maskNode.addComponent(BlockInputEvents);
      const mask = maskNode.addComponent(Graphics);
      const content = makeNode('Panel_Content', node);
      content.addComponent(UITransform).setContentSize(1280, 720);
      content.setPosition(640, centerY, 0);
      const layout = makeNode('PopupLayout', content);
      layout.setPosition(-640, -centerY, 0);
      const graphics = makeNode('Panels', layout).addComponent(Graphics);
      const anim = node.addComponent(PopupAnim);
      anim.maskNode = maskNode;
      anim.contentNode = content;
      popup = { anim, mask, graphics, art: makeNode('UIArtwork', layout), words: makeNode('UIWords', layout), dismiss };
      this.popups.set(name, popup);
    }
    popup.dismiss = dismiss;
    this.popupStack.push(popup);
    popup.anim.node.setSiblingIndex(this.root.children.length - 1);
    const { left, right, top, bottom } = this.combatControls.viewport;
    const width = right - left, height = top - bottom;
    const maskNode = popup.mask.node;
    maskNode.setPosition((left + right) / 2, (top + bottom) / 2, 0);
    maskNode.getComponent(UITransform)!.setContentSize(width, height);
    popup.mask.clear();
    popup.mask.fillColor = color('#04050A');
    popup.mask.rect(-width / 2, -height / 2, width, height);
    popup.mask.fill();
    popup.anim.maskOpacity = alpha;
    popup.anim.reducedMotion = this.preferences.lowEffects;
    popup.anim.node.active = true;
    this.boxes = [];
    this.killProgress.node.active = false;
    this.skillHint = null;
    this.drawingPopup = popup;
    this.graphics = popup.graphics;
    this.graphics.clear();
    draw();
    this.graphics = this.baseGraphics;
    this.drawingPopup = null;
  }
  private tabs(x: number, y: number, width: number, selected: string, choose: (tab: 'attribute' | 'skill' | 'resistance') => void): void {
    const tabs = [['attribute', '晶核'], ['skill', '战技'], ['resistance', '抗性']] as const;
    tabs.forEach(([tab, title], i) => {
      const left=x+i*width/3, w=width/3-8, active=tab===selected;
      if(active)this.bevel(left,y,w,44,'#244252',P.gold,9);
      else this.line(left+16,y+2,left+w-16,y+2,P.line,1);
      this.text(title,left+8,y+23,21,active?P.gold:P.muted,w-16,true,'center');
      if(active)this.polygon(left+w/2,y-3,5,4,P.gold,0);
      this.boxes.push({x:left,y,w,h:44,enabled:true,action:()=>choose(tab)});
    });
  }
  private ratioBar(ratio: RGB, x: number, y: number, width: number, compact = false): void {
    let at = x;
    for (const c of COLORS) { if (ratio[c] > 0) this.rect(at, y, width * ratio[c], 5, HEX[c]); at += width * ratio[c]; }
    const black = isBlack(ratio), targets = 1 + projectilePierceCount(ratio);
    // Crystal marker for the current bullet colour (reads as status, not a checkbox).
    const mx = x + width - 9, my = y - 17;
    const rc = ratioColor(ratio);
    this.polygon(mx, my, 11, 4, new Color(rc.r, rc.g, rc.b, 60), 0);
    this.polygon(mx, my, 7.5, 4, rc, 0, black ? SETTINGS_GOLD : '#E8FFFE');
    const detail = `R${Math.round(ratio.r * 100)}% G${Math.round(ratio.g * 100)}% B${Math.round(ratio.b * 100)}%`;
    this.text(`${detail} · ${black ? '黑化' : '未黑化'} · ${targets}目标`, x, y - 17, compact ? 14 : 16, black ? P.text : P.muted, width - 23);
  }
  /** Battle-HUD colour ratio: bar + crystal on one row, readable detail/status row above it. */
  private hudRatio(ratio: RGB, x: number, y: number, width: number): void {
    const black = isBlack(ratio), targets = 1 + projectilePierceCount(ratio);
    const barW = width - 26;
    this.rect(x, y, barW, 6, '#06101C');
    let at = x;
    for (const c of COLORS) { const w = barW * ratio[c]; if (w > 0) this.rect(at, y, w, 6, HEX[c]); at += w; }
    const rc = ratioColor(ratio), mx = x + width - 9, my = y + 3;
    this.polygon(mx, my, 11, 4, new Color(rc.r, rc.g, rc.b, 60), 0);
    this.polygon(mx, my, 7.5, 4, rc, 0, black ? SETTINGS_GOLD : '#E8FFFE');
    const detail = `R${Math.round(ratio.r * 100)}%  G${Math.round(ratio.g * 100)}%  B${Math.round(ratio.b * 100)}%`;
    this.text(detail, x, y + 18, 14, P.muted, barW * 0.56, false, 'left', 24);
    this.text(`${black ? '黑化' : '未黑化'} · ${targets} 目标`, x + barW * 0.44, y + 18, 14, black ? SETTINGS_GOLD : P.muted, barW * 0.56, black, 'right', 24);
  }
  private card(x: number, y: number, w: number, h: number, tint: string): void {
    this.bevel(x, y-4, w, h, '#02070C', undefined, 13);
    this.bevel(x, y, w, h, '#142537', '#375266', 13);
    this.line(x+15,y+h-2,x+w-15,y+h-2,color(tint,180),2);
    this.line(x+12,y+62,x+12,y+h-18,color(tint,65),2);
    for(let i=0;i<3;i++)this.line(x+w-30+i*6,y+65,x+w-25+i*6,y+73,color(tint,100),2);
  }
  private systemButton(kind: 'settings' | 'help', x: number, y: number, size: number, label: string, action: () => void): void {
    const glyph = `system-${kind}`;
    if (!this.frames.has('system-frame') || !this.frames.has(glyph)) {
      this.button(x, y, size, size, label, action, P.line, true, false, 17);
      return;
    }
    const cx = x + size / 2, cy = y + size / 2;
    this.icon('system-frame', cx, cy, size);
    this.icon(glyph, cx, cy, size * 0.78);
    this.boxes.push({ x, y, w: size, h: size, enabled: true, action });
  }
  private combatMenuButton({x,y,width:w,height:h}: ControlRect, icon:string, label:string, action:()=>void):void {
    if (!this.frames.has(icon)) {
      this.button(x,y,w,h,label,action,P.line,true,false,17);
      return;
    }
    this.picture(icon,x+w/2,y+h/2,w,h);
    this.boxes.push({x,y,w,h,action,enabled:true});
  }
  private expeditionButton(x:number,y:number,w:number,h:number,title:string,time:number):void {
    this.expeditionFrame(x,y,w,h,time);
    if (this.frames.has('expedition-face')) this.picture('expedition-face',x+w/2,y+h/2,w,h);
    else this.bevel(x,y,w,h,'#D5A04E','#F9DD86',11);
    this.text(title,x+w*.07,y+h/2,27,'#4B2E12',w*.74,true,'center',h-6);
    this.boxes.push({x,y,w,h,action:this.actions.start,enabled:true});
  }
  private expeditionFrame(x:number,y:number,w:number,h:number,time:number):void {
    this.bevel(x-4,y-5,w+8,h+10,'#3B3128','#827753',13);
    const g = this.graphics, cut = 15;
    const trace = (left:number,bottom:number,right:number,top:number) => {
      g.moveTo(left+cut,bottom); g.lineTo(right-cut,bottom); g.lineTo(right,bottom+cut);
      g.lineTo(right,top-cut); g.lineTo(right-cut,top); g.lineTo(left+cut,top);
      g.lineTo(left,top-cut); g.lineTo(left,bottom+cut); g.close();
    };
    const rim = '#54EEE4';
    const low = this.preferences.lowEffects;
    const pulse = low ? 1 : .97+.03*Math.cos(time*2.1);
    for (const [weight,alpha] of (low ? [[1.2,67]] : [[12,10],[5,24],[1.2,67]])) {
      trace(x-6,y-7,x+w+6,y+h+6);
      g.strokeColor = color(rim,Math.round(alpha*pulse)); g.lineWidth = weight; g.stroke();
    }
    // Brighter diagonal brackets frame the four corners without tinting the gold face.
    for (const side of [-1,1]) for (const vertical of [-1,1]) {
      const edge = side < 0 ? x-6 : x+w+6, tip = vertical < 0 ? y-7 : y+h+6;
      const bracket = () => {
        g.moveTo(edge,tip-vertical*27); g.lineTo(edge,tip-vertical*cut);
        g.lineTo(edge-side*cut,tip); g.lineTo(edge-side*32,tip);
      };
      if (!low) {
        bracket(); g.strokeColor = color(rim,Math.round(73*pulse)); g.lineWidth = 8; g.stroke();
      }
      bracket(); g.strokeColor = color('#5AE9E5',Math.round(251*pulse)); g.lineWidth = 2.8; g.stroke();
    }
    for (const edge of [x-6,x+w+6]) {
      if (!low) this.line(edge,y+14,edge,y+h-14,color(rim,62),8);
      this.line(edge,y+14,edge,y+h-14,color('#58ECE8',244),3.2);
    }
  }
  private button(x: number, y: number, w: number, h: number, title: string, action: () => void, tint: string, enabled = true, selected = false, fontSize = 20): void {
    const primary=selected && tint===P.gold && h>=48 && w>=200;
    this.bevel(x, y-4, w, h, '#02070C', undefined, Math.min(13,h/4));
    this.bevel(x, y, w, h, enabled ? primary ? '#D4AA62' : selected ? '#244654' : '#162B3C' : '#12202C', enabled ? primary ? '#FFE9AA' : selected ? tint : '#426277' : '#304552', Math.min(13,h/4));
    if(enabled){this.line(x+14,y+h-5,x+w-14,y+h-5,color(primary?'#FFF1C8':tint,primary?210:95),2);}
    const pressed = enabled && !primary && this.isPressed(x, y, w, h);
    if (pressed) this.bevel(x, y, w, h, color('#000000', 70), undefined, Math.min(13, h / 4));
    if (enabled && !primary) {
      const inset = pressed && !this.preferences.lowEffects ? 3 : 0;
      this.cornerFrame(x + inset, y + inset, w - 2 * inset, h - 2 * inset, Math.min(13, h / 4), Math.min(20, w / 4), pressed ? '#FFF1C8' : SETTINGS_GOLD, pressed);
    }
    if(primary){this.bevel(x+5,y+5,w-10,h/2-5,'#BF914E',undefined,5);this.polygon(x+27,y+h/2,8,3,'#45331D',0);this.polygon(x+w-27,y+h/2,8,3,'#45331D',0);}
    this.text(title, x + (primary?38:8), y + h / 2, primary ? 27 : title.includes('\n') ? 18 : fontSize, enabled ? primary ? '#231E16' : selected ? P.text : tint === P.line ? P.text : tint : '#718593', w - (primary?76:16), true, 'center', h - 6);
    this.boxes.push({ x, y, w, h, action, enabled });
  }
  destroy(): void {
    for (const popup of this.popups.values()) {
      popup.anim.node.active = false;
      popup.anim.node.destroy();
    }
    this.damageText.clear(); this.damageText.node.destroy();
    this.destroyed = true; this.pedestalMotion?.stop(); this.goldFly.clear(); this.goldFly.node.destroy(); this.killProgressFrame.destroy();
    for (const frame of this.frames.values()) frame.destroy();
  }
  private icon(name:string,x:number,y:number,size:number,alpha=255):void {
    const frame=this.frames.get(name); if(!frame)return;
    const parent = this.drawingPopup?.art ?? this.iconLayer;
    let sprite=this.icons[this.iconUsed++];
    if(!sprite){const n=new Node('Icon');n.layer=Layers.Enum.UI_2D;parent.addChild(n);sprite=n.addComponent(Sprite);sprite.sizeMode=Sprite.SizeMode.CUSTOM;this.icons.push(sprite);}
    if (sprite.node.parent !== parent) sprite.node.parent = parent;
    sprite.node.active=true;sprite.spriteFrame=frame;sprite.color=new Color(255,255,255,alpha);sprite.node.setPosition(x,y,0);sprite.node.getComponent(UITransform)!.setContentSize(size,size);
  }
  private createLabel(name: string): Label {
    const node = new Node(name); node.layer = Layers.Enum.UI_2D; this.textLayer.addChild(node);
    node.addComponent(UITransform);
    const label = node.addComponent(Label); label.fontFamily = 'Arial'; label.useSystemFont = true;
    label.cacheMode = Label.CacheMode.NONE; label.overflow = Label.Overflow.SHRINK; label.enableWrapText = false;
    return label;
  }
  private text(value: string, x: number, y: number, size: number, tint: string, width: number, bold = false, align: 'left' | 'center' | 'right' = 'left', height = 38): void {
    let label = this.labels[this.used];
    if (!label) {
      label = this.createLabel('Text');
      this.labels.push(label);
    }
    this.used++;
    const parent = this.drawingPopup?.words ?? this.textLayer;
    if (label.node.parent !== parent) label.node.parent = parent;
    label.node.active = true;
    label.node.setPosition(x + width / 2, y, 0);
    label.node.getComponent(UITransform)!.setContentSize(width, value.includes('\n') ? Math.max(height, value.split('\n').length * (size + 8) + 4) : Math.max(height, size + 10));
    if (label.string !== value) label.string = value;
    label.fontSize = size; label.lineHeight = size + 8; label.isBold = bold;
    label.color = color(tint); label.horizontalAlign = align === 'left' ? Label.HorizontalAlign.LEFT : align === 'right' ? Label.HorizontalAlign.RIGHT : Label.HorizontalAlign.CENTER;
    label.verticalAlign = Label.VerticalAlign.CENTER;
  }
  private picture(name: string, x: number, y: number, width: number, height: number): void {
    this.icon(name,x,y,width);
    if(this.frames.has(name))this.icons[this.iconUsed-1].node.getComponent(UITransform)!.setContentSize(width,height);
  }
  /** HUD-only primitives: do not alter the shared components used by protected panels. */
  private roundBox(x:number,y:number,w:number,h:number,r:number,fill:string|Color,stroke?:string,width=1):void {
    const g=this.graphics;g.roundRect(x,y,w,h,r);g.fillColor=typeof fill==='string'?color(fill):fill;g.fill();
    if(stroke){g.roundRect(x,y,w,h,r);g.strokeColor=color(stroke);g.lineWidth=width;g.stroke();}
  }
  private softGlow(x:number,y:number,radius:number,tint:string,alpha:number):void {
    for(let i=10;i>=1;i--)this.circle(x,y,radius*(.55+.45*i/10),color(tint,Math.round(alpha*(11-i)/50)),true);
  }
  private discGradient(x:number,y:number,radius:number,top:string,bottom:string):void {
    const a=color(bottom),b=color(top),g=this.graphics,steps=64;
    for(let i=0;i<steps;i++){
      const lo=-radius+2*radius*i/steps,hi=-radius+2*radius*(i+1)/steps;
      const l=Math.sqrt(Math.max(0,radius*radius-lo*lo)),h=Math.sqrt(Math.max(0,radius*radius-hi*hi)),t=(i+.5)/steps;
      g.moveTo(x-l,y+lo);g.lineTo(x+l,y+lo);g.lineTo(x+h,y+hi);g.lineTo(x-h,y+hi);g.close();
      g.fillColor=new Color(Math.round(a.r+(b.r-a.r)*t),Math.round(a.g+(b.g-a.g)*t),Math.round(a.b+(b.b-a.b)*t));g.fill();
    }
  }
  private arcStroke(x:number,y:number,r:number,start:number,end:number,tint:string|Color,width:number):void {
    const g=this.graphics;g.arc(x,y,r,start,end,false);g.strokeColor=typeof tint==='string'?color(tint):tint;g.lineWidth=width;g.stroke();
  }
  private pulseGlyph(x:number,y:number,tint:string,s=1):void {
    this.circle(x,y,4.5*s,tint,false,1.8*s);this.circle(x,y,9.5*s,tint,false,1.8*s);
    for(const radius of [14.5*s,19*s])for(const start of [.15,Math.PI+.15]){
      this.arcStroke(x,y,radius,start,start+Math.PI-.45,color(tint,40),5*s);
      this.arcStroke(x,y,radius,start,start+Math.PI-.45,tint,1.8*s);
    }
  }
  private boltGlyph(x:number,y:number,tint:string):void {
    const g=this.graphics;g.moveTo(x+2,y+8);g.lineTo(x-5,y-1);g.lineTo(x-1,y-1);g.lineTo(x-3,y-8);g.lineTo(x+5,y+2);g.lineTo(x+1,y+2);g.close();g.fillColor=color(tint);g.fill();
  }
  private wavePlaque(x:number,y:number,w:number,h:number):void {
    const g=this.graphics;
    const path=(pad=0,dy=0)=>{g.moveTo(x+52+pad,y+pad+dy);g.lineTo(x+w-52-pad,y+pad+dy);g.lineTo(x+w-pad,y+h-24+dy);g.lineTo(x+w-16-pad,y+h-pad+dy);g.lineTo(x+16+pad,y+h-pad+dy);g.lineTo(x+pad,y+h-24+dy);g.close();};
    path(0,-3);g.fillColor=color('#020B13',120);g.fill();
    const steps=24,a=color('#173344'),b=color('#203F50');
    const inset=(v:number)=>v<h-24?52*(1-v/(h-24)):16*(v-h+24)/24;
    for(let i=0;i<steps;i++){
      const lo=h*i/steps,hi=h*(i+1)/steps,l=inset(lo),u=inset(hi),t=i/steps;
      g.moveTo(x+l,y+lo);g.lineTo(x+w-l,y+lo);g.lineTo(x+w-u,y+hi);g.lineTo(x+u,y+hi);g.close();
      g.fillColor=new Color(Math.round(a.r+(b.r-a.r)*t),Math.round(a.g+(b.g-a.g)*t),Math.round(a.b+(b.b-a.b)*t),233);g.fill();
    }
    path();g.strokeColor=color('#57798B');g.lineWidth=2;g.stroke();
    path(3);g.strokeColor=color('#7CA5B7',75);g.lineWidth=1;g.stroke();
    for(const yy of [y+1,y+h-1])for(let i=0;i<24;i++){
      const t=(i+.5)/24,fade=Math.sin(Math.PI*t)**2,left=x+w*(.22+.56*i/24),right=x+w*(.22+.56*(i+1)/24);
      for(const [width,alpha]of [[12,6],[7,15],[3,50],[1.2,225]] as const)this.line(left,yy,right,yy,color('#72FFF0',Math.round(alpha*fade)),width);
    }
    for(const side of [-1,1]){
      const edge=side<0?x+3:x+w-3;
      this.line(edge,y+h-40,edge-side*33,y+17,color('#73E4DF',45),6);
      this.line(edge,y+h-40,edge-side*33,y+17,'#75D3D2',2.4);
    }
  }
  private waveFlourish(x:number,y:number):void {
    const g=this.graphics;
    for(const [width,alpha]of [[5,26],[2.4,235]] as const){
      for(let i=0;i<=32;i++){const xx=x-23+i*46/32,yy=y+Math.sin(i*Math.PI*3/32)*3.5*Math.sin(i*Math.PI/32);if(i===0)g.moveTo(xx,yy);else g.lineTo(xx,yy);}
      g.strokeColor=color('#7CE3DF',alpha);g.lineWidth=width;g.stroke();
    }
  }
  private bevel(x:number,y:number,w:number,h:number,fill:string|Color,stroke?:string|Color,cut=10):void {
    if(w<=0||h<=0)return;
    cut=Math.min(cut,w/3,h/3);
    const g=this.graphics;g.moveTo(x+cut,y);g.lineTo(x+w-cut,y);g.lineTo(x+w,y+cut);g.lineTo(x+w,y+h-cut);g.lineTo(x+w-cut,y+h);g.lineTo(x+cut,y+h);g.lineTo(x,y+h-cut);g.lineTo(x,y+cut);g.close();
    g.fillColor=typeof fill==='string'?color(fill):fill;g.fill();
    if(stroke){g.strokeColor=typeof stroke==='string'?color(stroke):stroke;g.lineWidth=1.2;g.stroke();}
  }
  private panel(x:number,y:number,w:number,h:number,tint:string,accent=true):void {
    this.bevel(x,y-6,w,h,'#02070D',undefined,20);
    this.bevel(x,y,w,h,P.panel,undefined,20);
    // Straight edges only between the gold corner arms, so nothing is stroked twice.
    const arm=Math.min(48,w/2-4,h/2-4);
    this.line(x+arm,y,x+w-arm,y,P.line,1.2); this.line(x+arm,y+h,x+w-arm,y+h,P.line,1.2);
    this.line(x,y+arm,x,y+h-arm,P.line,1.2); this.line(x+w,y+arm,x+w,y+h-arm,P.line,1.2);
    // Decorative top-left accent stripe; centred-title popups opt out because it reads as a stray line.
    if(accent){
      this.line(x+24,y+h-9,x+w*.36,y+h-9,color(tint,170),2);
      this.line(x+w*.36,y+h-9,x+w*.36+20,y+h-9,SETTINGS_GOLD,2);
    }
    this.cornerFrame(x,y,w,h,20,48);
  }
  private lobbyTime=0;
  /** Shared settings-style chamfered gold corner brackets with a faint outer glow. */
  private cornerFrame(x:number,y:number,w:number,h:number,cut=20,arm=48,tint:string=SETTINGS_GOLD,glow=true):void {
    cut=Math.min(cut,w/3,h/3); arm=Math.max(cut+4,Math.min(arm,w/2-4,h/2-4));
    const g=this.graphics;
    const breath=this.preferences.lowEffects?1:.82+.18*Math.sin(this.lobbyTime*2.2+x*.01);
    for(const side of [-1,1])for(const vertical of [-1,1]){
      const cx=side<0?x:x+w, cy=vertical<0?y:y+h;
      for(const [width,alpha] of (glow?[[7,32],[2.2,235]]:[[2,220]])){
        g.moveTo(cx-side*arm,cy);g.lineTo(cx-side*cut,cy);g.lineTo(cx,cy-vertical*cut);g.lineTo(cx,cy-vertical*arm);
        g.strokeColor=color(tint,Math.round(alpha*breath));g.lineWidth=width;g.stroke();
      }
    }
  }
  private updateDamageText(game: Game): void {
    const hits = game.drainEnemyDamageEvents();
    if (game.phase !== 'battle' || this.blocking || this.preferences.lowEffects) {
      this.damageText.clear();
      return;
    }
    if (!hits.length || !this.damageText.damageLabelPrefab) return;
    const transform = this.root.getComponent(UITransform)!;
    for (const hit of hits) {
      const point = new Vec3(hit.x + VIEW_CENTER.x - game.player.x, hit.y + VIEW_CENTER.y - game.player.y, 0);
      DamageTextManager.instance?.showDamage(transform.convertToWorldSpaceAR(point), hit.amount,
        damageElement(hit.ratio, hit.black), hit.isCrit);
    }
  }
  private updateGold(game: Game): void {
    const inRun = game.phase === 'battle' || game.phase === 'shop' || game.phase === 'paused';
    const visible = inRun && !this.blocking;
    const drops = game.drainGoldDrops();
    this.goldLabel.node.active = visible;
    this.goldIcon.node.active = visible && game.phase !== 'shop' && !!this.goldIcon.spriteFrame;
    if (!inRun || this.goldRun !== game.run) {
      this.goldFly.clear();
      this.goldRun = inRun ? game.run : null;
      if (inRun) this.goldRoller.setImmediate(game.run.money);
      return;
    }

    if (game.phase !== 'battle' || !visible || this.preferences.lowEffects || !this.goldFly.goldCoinPrefab || !this.goldIcon.node.active) {
      // Settle interrupted flights before presenting a new balance in the shop or pause menu.
      const wasFlying = this.goldFly.isFlying;
      this.goldFly.clear();
      if (wasFlying && game.phase !== 'battle') this.goldRoller.setImmediate(game.run.money);
      this.goldRoller.rollTo(game.run.money);
      return;
    }

    if (drops.length) {
      const transform = this.root.getComponent(UITransform)!;
      const onFirstArrive = () => this.goldRoller.rollTo(game.run.money);
      for (const drop of drops) {
        const center = new Vec3(drop.x + VIEW_CENTER.x - game.player.x, drop.y + VIEW_CENTER.y - game.player.y, 0);
        const enemyWorldPos = transform.convertToWorldSpaceAR(center);
        const count = drop.elite ? math.randomRangeInt(6, 9) : math.randomRangeInt(2, 4);
        GoldFlyManager.instance?.playGoldFly(enemyWorldPos, count, onFirstArrive);
      }
    }
    if (!this.goldFly.isFlying) this.goldRoller.rollTo(game.run.money);
  }
  private goldBadge(x: number, y: number, width: number, battleHud = false): void {
    const height = this.currencyBadgeFace('coin',x,y,width,battleHud);
    if (battleHud) {
      this.goldIcon.spriteFrame = this.frames.get('coin-small') ?? this.frames.get('coin') ?? null;
      this.goldIcon.node.setPosition(x+width*.196,y,0);
      this.goldIcon.node.getComponent(UITransform)!.setContentSize(height*.79,height*.79);
    }
    this.goldLabel.node.parent = this.drawingPopup?.words ?? this.textLayer;
    this.goldLabel.node.setPosition(x+width*.65,y,0);
    this.goldLabel.node.getComponent(UITransform)!.setContentSize(width*.56, height*.72);
  }
  private currencyBadge(kind: Currency, x: number, y: number, width: number, title: string, fontSize = 19): void {
    const height = this.currencyBadgeFace(kind,x,y,width);
    this.text(title,x+width*.37,y,fontSize,'#BAF7F4',width*.56,true,'center',height*.72);
  }
  private currencyBadgeFace(kind: Currency, x: number, y: number, width: number, separateIcon = false): number {
    const height = width * 200 / 504;
    const name = separateIcon ? 'coin-badge-hud' : `${kind}-badge`;
    const tint = kind === 'coin' ? '#FFE19A' : '#BAF7F4';
    if (this.frames.has(name)) this.picture(name,x+width/2,y,width,height);
    else {
      this.bevel(x+3,y-height*.43,width-6,height*.86,'#0D1925',tint,8);
      if (!separateIcon) {
        const small = `${kind}-small`;
        this.icon(this.frames.has(small) ? small : kind,x+width*.22,y,height*.8);
      }
    }
    return height;
  }
  private chip(x:number,y:number,w:number,h:number,title:string,tint:string):void {
    this.bevel(x,y,w,h,'#081320',P.line,10);this.polygon(x+18,y+h/2,5,4,tint,0);
    this.text(title,x+30,y+h/2,20,tint,w-40,true,'center');
  }
  private backdrop(time:number):void {
    this.rect(-this.sideSpace-30,0,1340+this.sideSpace*2,720,color(P.bg,this.background.node.active?110:255));
    for(let i=0;i<9;i++) {
      const x=48+(i*173)%1210,y=90+(i*97)%550;
      this.line(x,y,x+70,y+140,color(i%2?HEX.b:HEX.g,12),1);
      this.polygon(x,y+Math.sin(time*.45+i)*9,3+i%3,3,color(HEX[COLORS[i%3]],50),time*.04+i);
    }
    this.line(48,698,438,698,'#324C5A',1);
    for(let i=0;i<3;i++)this.polygon(225+i*16,698,3,4,HEX[COLORS[i]],0);
    this.line(486,650,990,650,'#213B4A',1);
    this.text('晶 核 遗 迹',485,674,15,P.muted,500);
  }
  private orbit(x:number,y:number,r:number,time:number):void {
    const g=this.graphics;
    for(let i=0;i<3;i++){
      const a=time*.16+i*Math.PI*2/3;
      g.strokeColor=color(HEX[COLORS[i]],75);g.lineWidth=1.4;g.arc(x,y,r,a,a+1.35,false);g.stroke();
      this.polygon(x+Math.cos(a)*r,y+Math.sin(a)*r,4,4,HEX[COLORS[i]],0);
    }
  }
  private bar(x:number,y:number,width:number,height:number,ratio:number,tint:string):void {
    this.rect(x,y,width,height,'#06101C');this.rect(x,y,width*Math.max(0,Math.min(1,ratio)),height,tint);
  }
  private rect(x: number, y: number, w: number, h: number, fill: string | Color, stroke?: string): void {
    if (w <= 0 || h <= 0) return;
    const g = this.graphics; g.fillColor = typeof fill === 'string' ? color(fill) : fill; g.rect(x, y, w, h); g.fill();
    if (stroke) { g.strokeColor = color(stroke); g.lineWidth = 1; g.rect(x, y, w, h); g.stroke(); }
  }
  private line(x1: number, y1: number, x2: number, y2: number, tint: string | Color, width: number): void {
    const g = this.graphics; g.strokeColor = typeof tint === 'string' ? color(tint) : tint; g.lineWidth = width; g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
  }
  private circle(x: number, y: number, r: number, tint: string | Color, fill: boolean, width = 1): void {
    const g = this.graphics; g.circle(x, y, Math.max(0.1, r));
    if (fill) { g.fillColor = typeof tint === 'string' ? color(tint) : tint; g.fill(); }
    else { g.strokeColor = typeof tint === 'string' ? color(tint) : tint; g.lineWidth = width; g.stroke(); }
  }
  private polygon(x: number, y: number, r: number, sides: number, fill: string | Color, angle = 0, stroke?: string): void {
    const g = this.graphics;
    for (let i = 0; i < sides; i++) {
      const a = angle + i * Math.PI * 2 / sides, px = x + Math.cos(a) * r, py = y + Math.sin(a) * r;
      if (i === 0) g.moveTo(px, py); else g.lineTo(px, py);
    }
    g.close(); g.fillColor = typeof fill === 'string' ? color(fill) : fill; g.fill();
    if (stroke) { g.strokeColor = color(stroke); g.lineWidth = 2; g.stroke(); }
  }
  /** 第一章首领预警：扇射为渐浓扇区（外层色），冲锋为矩形通道（内核色）。 */
  private bossWarning(x: number, y: number, radius: number, dirX: number, dirY: number, warning: number, brain: NonNullable<Game['enemies'][number]['boss']>): void {
    const p = brain.profile, fan = brain.pending === 'fan';
    const progress = 1 - Math.max(0, Math.min(1, warning / Math.max(0.001, brain.warnTotal)));
    const angle = dirX || dirY ? Math.atan2(dirY, dirX) : 0, g = this.graphics;
    if (brain.special) {
      const beat = brain.beat ?? 0, tint = BOSS_TINT[p.colors[beat % p.colors.length]];
      const reach = Math.max(540, Math.hypot(640-x, 360-y)+220);
      const ray = color(tint, Math.round(95+115*progress));
      for (const delta of brain.special.beats[beat]) {
        const dx = Math.cos(angle+delta), dy = Math.sin(angle+delta);
        this.line(x+dx*radius,y+dy*radius,x+dx*reach,y+dy*reach,ray,1.6);
        const d = radius + 14 + 34*progress;
        this.polygon(x+dx*d,y+dy*d,4,4,ray,angle+delta);
      }
      this.circle(x,y,radius+6+20*(1-progress),ray,false,2);
      this.text(`${brain.special.name}  ${beat+1}/${brain.special.beats.length}`,510,525,17,P.text,260,true,'center',22);
      return;
    }
    const tint = BOSS_TINT[fan ? p.colors[0] : p.colors[p.colors.length - 1]];
    if (fan) {
      const half = p.fanSpreadDeg * Math.PI / 360, reach = 520, steps = 24;
      g.moveTo(x, y);
      for (let i = 0; i <= steps; i++) {
        const a = angle - half + half * 2 * i / steps;
        g.lineTo(x + Math.cos(a) * reach, y + Math.sin(a) * reach);
      }
    } else {
      const length = p.dashDistance + radius, w = 32, px = -Math.sin(angle) * w, py = Math.cos(angle) * w;
      const ex = x + Math.cos(angle) * length, ey = y + Math.sin(angle) * length;
      g.moveTo(x + px, y + py); g.lineTo(ex + px, ey + py); g.lineTo(ex - px, ey - py); g.lineTo(x - px, y - py);
    }
    g.close();
    g.fillColor = color(tint, Math.round(25 + 60 * progress)); g.fill();
    g.strokeColor = color(tint, 210); g.lineWidth = 2.5; g.stroke();
  }
  private toHex(values: readonly number[]): string { return '#' + values.map(n => n.toString(16).padStart(2, '0')).join(''); }
}

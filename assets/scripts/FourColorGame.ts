import { _decorator, Camera, Canvas, Color, Component, EventKeyboard, EventTouch, Game as CocosGame,
  Input, KeyCode, Layers, Node, ResolutionPolicy, UITransform, Vec3, game as cocosGame, input, view } from 'cc';
import { PREVIEW } from 'cc/env';
import { Game } from './core/simulation';
import { combatLayout, containsControl, joystickOrigin, makeCombatViewport, movementArea } from './core/controls';
import { PermanentItem, freshSave, newRun } from './core/progression';
import { ChapterId, isChapterId } from './core/chapters';
import { ColorKey } from './core/color';
import { SkillKey } from './core/balance';
import { BuildItem, TalentId } from './core/builds';
import { SaveRepository } from './core/save';
import { CloudSaveSync } from './network/CloudSaveSync';
import { NetManager } from './network/NetManager';
import { WeChatPlatform } from './platform/WeChatPlatform';
import { WorldView3D } from './presentation/WorldView3D';
import { GameView, JoystickState, StorageState } from './ui/GameView';
import { Preferences, loadPreferences, savePreferences } from './core/preferences';
import { FourColorAudio } from './audio/FourColorAudio';
import { BattleFeedbackManager } from './vfx/BattleFeedbackManager';

const { ccclass } = _decorator;

@ccclass('FourColorGame')
export class FourColorGame extends Component {
  private model!: Game;
  private renderer!: GameView;
  private world!: WorldView3D;
  private feedback!: BattleFeedbackManager;
  private audio!: FourColorAudio;
  private previewFixture = false;
  private preferences!: Preferences;
  private safeMargin = 140;
  private combatControls = combatLayout();
  private combatScreen: ReturnType<WeChatPlatform['combatScreen']> = null;
  private combatSizeKey = '';
  private platform!: WeChatPlatform;
  private saves!: SaveRepository;
  private storage: StorageState = { text: '', writable: true, canRecover: false, failed: false };
  private content!: Node;
  private canvasNode!: Node;
  private camera!: Camera;
  private readonly keys = new Set<KeyCode>();
  private readonly joystick: JoystickState = { origin: { x: 135, y: 240 }, current: { x: 135, y: 240 }, active: false };
  private touchId: number | null = null;
  private attackTouch: { id: number; origin: { x: number; y: number } } | null = null;
  private touchButtons = new Map<number, { x: number; y: number; phase: string }>();
  private readonly volumeTouches = new Map<number, 'music' | 'effects'>();
  private pendingPreferences = false;
  private unsubscribePlatform = (): void => {};
  private savedRevision = -1;
  private cloudSync: CloudSaveSync | null = null;
  private elapsed = 0;
  private uiClock = 0;
  private drawnAudioStatus = '';
  private dirty = true;

  onLoad(): void {
    this.platform = new WeChatPlatform();
    this.preferences = loadPreferences(this.platform);
    this.saves = new SaveRepository(this.platform);
    const loaded = this.saves.load();
    this.model = new Game(loaded.data);
    // Creator preview-only fixtures never load into or write over the player's progress.
    if (PREVIEW) {
      const search = (globalThis as unknown as { location?: { search: string } }).location?.search ?? '';
      const params = new URLSearchParams(search);
      const wave = Number(params.get('qaWave'));
      const chapter = params.get('qaChapter');
      if (Number.isInteger(wave) && wave >= 1 && wave <= 70) {
        this.previewFixture = true;
        const fixture = freshSave(); fixture.profile.attributes = {r:20,g:20,b:20};
        if (chapter === 'garden') {
          fixture.profile.chapters.corridor = { highestWave: 15, trialClears: 1, clears: 0 };
          fixture.profile.highestWave = 15; fixture.profile.selectedChapter = chapter;
        }
        if (params.get('qaBuild') === '1') {
          for (const id of ['corridor', 'garden'] as const) fixture.profile.chapters[id] = { highestWave: 70, trialClears: 1, clears: 1 };
          fixture.profile.highestWave = 70; fixture.profile.clears = 2; fixture.profile.points = 12;
        }
        fixture.checkpoint = params.get('qaLobby') === '1' ? null : {...newRun(isChapterId(chapter) ? chapter : 'corridor'), wave:wave-1, completed:wave-1, money:100, skills:{bomb:1,pulse:1}};
        this.model = new Game(fixture); this.preferences = {...this.preferences,tutorialSeen:true};
      }
    }
    const audioNode = new Node('Audio'); this.node.addChild(audioNode); this.audio = audioNode.addComponent(FourColorAudio);
    this.audio.configure(this.preferences.music, this.preferences.effects);
    this.storage = { text: loaded.message, writable: loaded.writable, canRecover: loaded.backupAvailable, failed: false };
    this.savedRevision = this.model.revision;
    this.startCloudSync();
    this.setupCanvas();
    this.world = new WorldView3D(this.node);
    this.safeMargin = this.platform.rightSafeMargin();
    this.combatScreen = this.platform.combatScreen();
    this.renderer = new GameView(this.content, {
      start: () => this.perform(() => this.model.resumeCheckpoint() || this.model.startRun()), openShop: () => this.perform(() => this.model.openShop()),
      closeShop: () => this.perform(() => this.model.closeShop()), refreshShop: () => this.perform(() => this.model.refreshShop()),
      rebirth: () => this.perform(() => this.model.rebirth()), home: () => this.perform(() => this.model.returnToLobby()),
      abandon: () => this.perform(() => this.model.abandon()), pause: () => this.perform(() => this.model.pause()),
      resume: () => this.perform(() => this.model.resume()), skill: key => this.perform(() => this.model.cast(key)),
      buy: (slot: number) => this.perform(() => this.model.buy(slot)),
      upgrade: (item: PermanentItem) => this.perform(() => this.model.upgrade(item)),
      chapter: (key: ChapterId) => this.perform(() => this.model.chooseChapter(key)),
      equip: (item: BuildItem) => this.perform(() => this.model.equipBuild(item)),
      upgradeGear: id => this.perform(() => this.model.upgradeGear(id)),
      talent: (id: TalentId) => this.perform(() => this.model.learnTalent(id)),
      resetTalents: () => this.perform(() => this.model.resetTalents()),
      mainColor: (key: ColorKey) => this.perform(() => this.model.chooseMainColor(key)),
      settings: (change, persist = true) => {
        Object.assign(this.preferences, change);
        this.pendingPreferences = true;
        if (persist) this.flushPreferences();
        this.audio.configure(this.preferences.music, this.preferences.effects); this.dirty = true;
      },
      previewSound: () => this.audio.playCues(['purchase']),
      recover: () => this.recover(), retrySave: () => { this.persist(true); this.dirty = true; },
    }, () => { this.dirty = true; }, this.preferences, mask => {
      // Route mask touches through the same controls while BlockInputEvents stops propagation.
      mask.on(Node.EventType.TOUCH_START, this.onTouchStart, this);
      mask.on(Node.EventType.TOUCH_MOVE, this.onTouchMove, this);
      mask.on(Node.EventType.TOUCH_END, this.onTouchEnd, this);
      mask.on(Node.EventType.TOUCH_CANCEL, this.onTouchCancel, this);
    });
    this.feedback = this.canvasNode.addComponent(BattleFeedbackManager);
    this.feedback.shakeTargetNode = this.world.shakeTargetNode;
    // Creator converts desktop mouse gestures into touch events too.
    input.on(Input.EventType.TOUCH_START, this.onTouchStart, this);
    input.on(Input.EventType.TOUCH_MOVE, this.onTouchMove, this);
    input.on(Input.EventType.TOUCH_END, this.onTouchEnd, this);
    input.on(Input.EventType.TOUCH_CANCEL, this.onTouchCancel, this);
    input.on(Input.EventType.KEY_DOWN, this.onKeyDown, this);
    input.on(Input.EventType.KEY_UP, this.onKeyUp, this);
    cocosGame.on(CocosGame.EVENT_HIDE, this.onHide, this);
    cocosGame.on(CocosGame.EVENT_SHOW, this.onShow, this);
    view.on('canvas-resize', this.onResize, this);
    this.unsubscribePlatform = this.platform.listen(() => this.onHide(), () => this.onShow());
    this.draw();
  }
  private setupCanvas(): void {
    view.setDesignResolutionSize(1280, 720, ResolutionPolicy.SHOW_ALL);
    this.canvasNode = new Node('GameCanvas'); this.canvasNode.layer = Layers.Enum.UI_2D;
    this.node.addChild(this.canvasNode);
    this.canvasNode.setPosition(640, 360, 0);
    this.canvasNode.addComponent(UITransform).setContentSize(1280, 720);
    const canvas = this.canvasNode.addComponent(Canvas);
    // Let Canvas update camera height when the preview/device aspect changes.
    // A fixed orthoHeight crops the 1280-wide UI on portrait or rotated previews.
    canvas.alignCanvasWithScreen = true;
    const cameraNode = new Node('UICamera'); this.node.addChild(cameraNode); cameraNode.setPosition(640, 360, 1000);
    this.camera = cameraNode.addComponent(Camera);
    this.camera.projection = Camera.ProjectionType.ORTHO;
    this.camera.orthoHeight = 360; this.camera.near = 0; this.camera.far = 2000;
    this.camera.visibility = Layers.Enum.UI_2D;
    this.camera.priority = 10;
    this.camera.clearFlags = Camera.ClearFlag.DEPTH_ONLY;
    this.camera.clearColor = new Color(11, 11, 16, 255);
    canvas.cameraComponent = this.camera;
    this.content = new Node('ProceduralGame'); this.content.layer = Layers.Enum.UI_2D;
    this.canvasNode.addChild(this.content); this.content.setPosition(-640, -360, 0);
    const transform = this.content.addComponent(UITransform); transform.setContentSize(1280, 720); transform.setAnchorPoint(0, 0);
  }
  update(dt: number): void {
    this.elapsed += Math.min(dt, 0.1);
    this.uiClock += dt;
    this.resizeWorld();
    this.refreshCombatControls();
    const phase = this.model.phase;
    if ((phase !== 'battle' || this.renderer.blocking) && (this.joystick.active || this.keys.size || this.attackTouch)) this.clearInput();
    if (phase === 'battle' && !this.renderer.blocking) {
      this.model.setAttackHeld(this.keys.has(KeyCode.SPACE));
      if (this.joystick.active) this.model.setMovement((this.joystick.current.x - this.joystick.origin.x) / this.combatControls.travel, (this.joystick.current.y - this.joystick.origin.y) / this.combatControls.travel);
      else this.model.setMovement(
        Number(this.keys.has(KeyCode.KEY_D) || this.keys.has(KeyCode.ARROW_RIGHT)) - Number(this.keys.has(KeyCode.KEY_A) || this.keys.has(KeyCode.ARROW_LEFT)),
        Number(this.keys.has(KeyCode.KEY_W) || this.keys.has(KeyCode.ARROW_UP)) - Number(this.keys.has(KeyCode.KEY_S) || this.keys.has(KeyCode.ARROW_DOWN)),
      );
      this.model.advance(dt);
    }
    this.audio.playCues(this.model.drainAudioCues());
    if (this.model.phase !== phase) { this.clearInput(); this.dirty = true; }
    this.updateBattleFeedback();
    this.world.render(this.model, phase === 'lobby' ? this.elapsed : this.model.totalSeconds, this.preferences.lowEffects);
    this.persist();
    const diagnosticsChanged = this.renderer.showingSettings && this.drawnAudioStatus !== this.audio.statusText;
    if (this.dirty || diagnosticsChanged || this.model.phase === 'battle' || (this.model.phase === 'lobby' && this.uiClock >= 1 / 30)) this.draw();
  }
  private resizeWorld(): void {
    const halfHeight = this.camera.orthoHeight;
    const frame = view.getFrameSize();
    this.world.resize(halfHeight);
    this.model.setViewport(halfHeight * frame.width / Math.max(1, frame.height), halfHeight);
  }
  private refreshCombatControls(): void {
    const frame = view.getFrameSize(), screen = this.combatScreen;
    const key = `${frame.width}/${frame.height}/${this.camera.orthoHeight}`;
    if (key === this.combatSizeKey) return;
    this.combatSizeKey = key;
    const halfHeight = this.camera.orthoHeight;
    this.combatControls = combatLayout(makeCombatViewport(screen?.width ?? frame.width, screen?.height ?? frame.height,
      halfHeight, screen?.insets, screen?.menu));
    this.feedback.resizeVignette(2 * halfHeight * frame.width / Math.max(1, frame.height), 2 * halfHeight);
  }
  private draw(): void {
    this.refreshCombatControls();
    const frame = view.getFrameSize();
    const halfWidth = this.camera.orthoHeight * frame.width / Math.max(1, frame.height);
    const sideSpace = Math.max(0, halfWidth - 640 - 24);
    this.drawnAudioStatus = this.audio.statusText;
    this.renderer.render(this.model, this.joystick, this.storage, this.safeMargin, this.elapsed, sideSpace, this.drawnAudioStatus, this.combatControls);
    this.dirty = false; this.uiClock = 0;
  }
  private updateBattleFeedback(): void {
    const events = this.model.drainBattleFeedbackEvents();
    const feedback = BattleFeedbackManager.instance;
    if (!feedback) return;
    if (this.model.phase !== 'battle' || this.renderer.blocking) {
      feedback.reset();
      return;
    }
    feedback.lowEffects = this.preferences.lowEffects;
    for (const event of events) {
      if (event.kind === 'hit') feedback.shakeScreen(event.heavy ? 15 : 7, event.heavy ? 0.24 : 0.16);
      feedback.updatePlayerHpState(event.currentHp, event.maxHp);
    }
    // Checkpoint restoration replaces the player without emitting a damage or heal event.
    feedback.updatePlayerHpState(this.model.player.hp, this.model.maxHp);
  }
  private perform(action: () => unknown): void {
    const phase = this.model.phase;
    action();
    if (this.model.phase !== phase) this.clearInput();
    this.updateBattleFeedback();
    this.persist(); this.dirty = true;
  }
  private persist(force = false): void {
    if (this.previewFixture) return;
    if (!this.saves.writable || (!force && (this.storage.failed || this.savedRevision === this.model.revision))) return;
    try {
      this.saves.save(this.model.getSave()); this.savedRevision = this.model.revision;
      this.cloudSync?.schedule();
      if (this.storage.failed) { this.storage.failed = false; this.storage.text = ''; this.dirty = true; }
    } catch {
      this.storage.failed = true; this.storage.text = '保存失败，进度仅保留在内存。请释放存储空间后重试。'; this.dirty = true;
    }
  }
  /** 本地优先：先用本地存档开局，后台登录并与云端合并；网络失败不影响游戏 */
  private startCloudSync(): void {
    if (this.previewFixture || !this.platform.isWeChat) return;
    this.cloudSync = new CloudSaveSync(this.platform, NetManager.ins, {
      getSave: () => this.model.getSave(),
      canSync: () => !this.previewFixture && this.saves.writable,
      applyCloudSave: data => {
        // 只在大厅且无未完成检查点时替换，避免打断战斗
        if (!this.saves.writable || this.model.phase !== 'lobby' || this.model.hasCheckpoint) return false;
        try {
          this.saves.save(data);
          this.model = new Game(data);
          this.savedRevision = this.model.revision; this.clearInput(); this.dirty = true;
          return true;
        } catch { return false; }
      },
    });
    this.cloudSync.start().then(r => console.warn('[CloudSave] 同步结果', r)).catch(e => console.warn('[CloudSave] 同步异常', e));
  }
  private recover(): void {
    try {
      this.model = new Game(this.saves.recoverBackup());
      this.storage = { text: '', writable: true, canRecover: false, failed: false };
      this.savedRevision = this.model.revision; this.clearInput(); this.dirty = true;
    } catch {
      this.storage.text = '恢复失败，原数据未覆盖。请检查本地存储后重试。'; this.dirty = true;
    }
  }
  private pointer(x: number, y: number): { x: number; y: number } {
    // Input is in framebuffer pixels. Follow the actual camera projection so
    // letterboxing, device pixel ratios and preview rotation cannot offset clicks.
    const world = this.camera.screenToWorld(new Vec3(x, y, 0));
    const local = this.content.getComponent(UITransform)!.convertToNodeSpaceAR(world);
    return { x: local.x, y: local.y };
  }
  private flushPreferences(): void {
    if (!this.pendingPreferences) return;
    this.pendingPreferences = false;
    if (!this.previewFixture && !savePreferences(this.platform, this.preferences)) console.warn('[Preferences] settings could not be saved');
  }
  private onTouchStart(event: EventTouch): void {
    this.audio.unlock();
    const p = event.getLocation(), point = this.pointer(p.x, p.y), id = event.getID();
    if (id === null || this.renderer.popupInputLocked) return;
    const volume = this.renderer.volumeControlAt(point);
    if (volume) {
      // Keep a single owner for each slider, even when two fingers land together.
      if (![...this.volumeTouches.values()].includes(volume)) {
        this.volumeTouches.set(id, volume);
        this.renderer.dragVolume(volume, point.x);
      }
      return;
    }
    const combat = this.model.phase === 'battle' && !this.renderer.blocking;
    if (combat && containsControl(point, this.combatControls.attack, 6 * this.combatControls.scale)) {
      if (!this.attackTouch) {
        this.attackTouch = { id, origin: point };
        this.model.setAttackTouch(true);
        this.model.requestAttack();
      }
    } else if (combat && movementArea(point, this.combatControls) && this.touchId === null && !this.renderer.hitTest(point)) {
      this.touchId = id; this.joystick.active = true; this.joystick.origin = joystickOrigin(point, this.combatControls); this.joystick.current = point;
    } else {
      this.touchButtons.set(id, { ...point, phase: this.model.phase });
      this.renderer.press(point); this.dirty = true;
    }
  }
  private onTouchMove(event: EventTouch): void {
    const id = event.getID();
    if (id === null) return;
    const volume = this.volumeTouches.get(id);
    if (volume) {
      const p = event.getLocation();
      this.renderer.dragVolume(volume, this.pointer(p.x, p.y).x);
      return;
    }
    if (id === this.attackTouch?.id) {
      const p = event.getLocation(), point = this.pointer(p.x, p.y);
      const dx = point.x - this.attackTouch.origin.x, dy = point.y - this.attackTouch.origin.y;
      const deadZone = 8 * this.combatControls.scale;
      this.model.setAttackTouch(true, Math.hypot(dx, dy) >= deadZone ? Math.atan2(dy, dx) : null);
    } else if (id === this.touchId && this.joystick.active) {
      const point = event.getLocation();
      this.joystick.current = this.pointer(point.x, point.y);
    } else if (this.touchButtons.has(id)) {
      const p = event.getLocation();
      const pt = this.pointer(p.x, p.y);
      this.renderer.drag(pt); this.renderer.press(pt); this.dirty = true;
    }
  }
  private onTouchEnd(event: EventTouch): void {
    this.audio.unlock();
    const id = event.getID();
    if (id === null) return;
    const volume = this.volumeTouches.get(id);
    if (volume) {
      const p = event.getLocation();
      this.renderer.dragVolume(volume, this.pointer(p.x, p.y).x);
      this.volumeTouches.delete(id);
      this.flushPreferences();
      return;
    }
    if (id === this.attackTouch?.id) { this.attackTouch = null; this.model.setAttackTouch(false); return; }
    if (id === this.touchId) { this.touchId = null; this.joystick.active = false; this.model.setMovement(0, 0); return; }
    const start = this.touchButtons.get(id); this.touchButtons.delete(id);
    if (start) { this.renderer.release(); this.dirty = true; }
    if (!start || start.phase !== this.model.phase) return;
    const p = event.getLocation(), end = this.pointer(p.x, p.y);
    if (Math.hypot(start.x - end.x, start.y - end.y) < 26) {
      this.renderer.click(end);
      if (this.renderer.blocking) this.clearInput();
      this.dirty = true;
    }
  }
  private onTouchCancel(event: EventTouch): void {
    const id = event.getID();
    if (id === null) return;
    if (this.volumeTouches.delete(id)) this.flushPreferences();
    if (this.touchButtons.delete(id)) { this.renderer.release(); this.dirty = true; }
    if (id === this.attackTouch?.id) { this.attackTouch = null; this.model.clearAttackInput(); }
    if (id === this.touchId) { this.touchId = null; this.joystick.active = false; this.model.setMovement(0, 0); }
  }
  private onKeyDown(event: EventKeyboard): void {
    this.audio.unlock();
    if (this.keys.has(event.keyCode)) return;
    this.keys.add(event.keyCode);
    if (event.keyCode === KeyCode.ESCAPE) {
      if (this.renderer.dismiss()) this.clearInput();
      else if (this.model.phase === 'battle') this.perform(() => this.model.pause());
    }
    if (this.renderer.blocking) return;
    if (event.keyCode === KeyCode.DIGIT_1) this.cast('bomb');
    if (event.keyCode === KeyCode.DIGIT_2) this.cast('pulse');
    if (event.keyCode === KeyCode.SPACE && this.model.phase === 'battle') this.model.requestAttack();
    this.dirty = true;
  }
  private cast(key: SkillKey): void { if (!this.renderer.blocking) this.perform(() => this.model.cast(key)); }
  private onKeyUp(event: EventKeyboard): void { this.keys.delete(event.keyCode); }
  private clearInput(): void {
    this.flushPreferences(); this.volumeTouches.clear();
    this.keys.clear(); this.touchButtons.clear(); this.touchId = null; this.attackTouch = null; this.joystick.active = false;
    this.model.clearAttackInput();
    this.model.setMovement(0, 0);
  }
  private onHide(): void { this.clearInput(); this.model.pause(); this.feedback.reset(); this.audio.pauseForBackground(); this.persist(true); this.cloudSync?.flush(); this.dirty = true; }
  private onShow(): void { this.refreshScreenInfo(); this.clearInput(); this.audio.resumeAfterBackground(); this.dirty = true; }
  private refreshScreenInfo(): void {
    this.safeMargin = this.platform.rightSafeMargin(); this.combatScreen = this.platform.combatScreen();
    this.combatSizeKey = ''; this.refreshCombatControls();
  }
  private onResize(): void { this.refreshScreenInfo(); this.clearInput(); this.model.pause(); this.dirty = true; }
  onDestroy(): void {
    this.flushPreferences();
    this.renderer.destroy(); this.world.destroy();
    this.unsubscribePlatform();
    input.off(Input.EventType.TOUCH_START, this.onTouchStart, this);
    input.off(Input.EventType.TOUCH_MOVE, this.onTouchMove, this);
    input.off(Input.EventType.TOUCH_END, this.onTouchEnd, this);
    input.off(Input.EventType.TOUCH_CANCEL, this.onTouchCancel, this);
    input.off(Input.EventType.KEY_DOWN, this.onKeyDown, this);
    input.off(Input.EventType.KEY_UP, this.onKeyUp, this);
    cocosGame.off(CocosGame.EVENT_HIDE, this.onHide, this);
    cocosGame.off(CocosGame.EVENT_SHOW, this.onShow, this);
    view.off('canvas-resize', this.onResize, this);
    this.persist(true);
  }
}

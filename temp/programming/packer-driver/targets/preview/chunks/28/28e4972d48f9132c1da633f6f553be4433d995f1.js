System.register(["__unresolved_0", "cc", "cc/env", "__unresolved_1", "__unresolved_2", "__unresolved_3", "__unresolved_4", "__unresolved_5", "__unresolved_6", "__unresolved_7", "__unresolved_8", "__unresolved_9", "__unresolved_10"], function (_export, _context) {
  "use strict";

  var _reporterNs, _cclegacy, __checkObsolete__, __checkObsoleteInNamespace__, _decorator, Camera, Canvas, Color, Component, CocosGame, Input, KeyCode, Layers, Node, ResolutionPolicy, UITransform, Vec3, cocosGame, input, view, PREVIEW, Game, combatLayout, containsControl, joystickOrigin, makeCombatViewport, movementArea, freshSave, newRun, isChapterId, SaveRepository, WeChatPlatform, WorldView3D, GameView, loadPreferences, savePreferences, FourColorAudio, _dec, _class, _crd, ccclass, FourColorGame;

  function _extends() { _extends = Object.assign ? Object.assign.bind() : function (target) { for (var i = 1; i < arguments.length; i++) { var source = arguments[i]; for (var key in source) { if (Object.prototype.hasOwnProperty.call(source, key)) { target[key] = source[key]; } } } return target; }; return _extends.apply(this, arguments); }

  function _reportPossibleCrUseOfGame(extras) {
    _reporterNs.report("Game", "./core/simulation", _context.meta, extras);
  }

  function _reportPossibleCrUseOfcombatLayout(extras) {
    _reporterNs.report("combatLayout", "./core/controls", _context.meta, extras);
  }

  function _reportPossibleCrUseOfcontainsControl(extras) {
    _reporterNs.report("containsControl", "./core/controls", _context.meta, extras);
  }

  function _reportPossibleCrUseOfjoystickOrigin(extras) {
    _reporterNs.report("joystickOrigin", "./core/controls", _context.meta, extras);
  }

  function _reportPossibleCrUseOfmakeCombatViewport(extras) {
    _reporterNs.report("makeCombatViewport", "./core/controls", _context.meta, extras);
  }

  function _reportPossibleCrUseOfmovementArea(extras) {
    _reporterNs.report("movementArea", "./core/controls", _context.meta, extras);
  }

  function _reportPossibleCrUseOfPermanentItem(extras) {
    _reporterNs.report("PermanentItem", "./core/progression", _context.meta, extras);
  }

  function _reportPossibleCrUseOffreshSave(extras) {
    _reporterNs.report("freshSave", "./core/progression", _context.meta, extras);
  }

  function _reportPossibleCrUseOfnewRun(extras) {
    _reporterNs.report("newRun", "./core/progression", _context.meta, extras);
  }

  function _reportPossibleCrUseOfChapterId(extras) {
    _reporterNs.report("ChapterId", "./core/chapters", _context.meta, extras);
  }

  function _reportPossibleCrUseOfisChapterId(extras) {
    _reporterNs.report("isChapterId", "./core/chapters", _context.meta, extras);
  }

  function _reportPossibleCrUseOfColorKey(extras) {
    _reporterNs.report("ColorKey", "./core/color", _context.meta, extras);
  }

  function _reportPossibleCrUseOfSkillKey(extras) {
    _reporterNs.report("SkillKey", "./core/balance", _context.meta, extras);
  }

  function _reportPossibleCrUseOfBuildItem(extras) {
    _reporterNs.report("BuildItem", "./core/builds", _context.meta, extras);
  }

  function _reportPossibleCrUseOfTalentId(extras) {
    _reporterNs.report("TalentId", "./core/builds", _context.meta, extras);
  }

  function _reportPossibleCrUseOfSaveRepository(extras) {
    _reporterNs.report("SaveRepository", "./core/save", _context.meta, extras);
  }

  function _reportPossibleCrUseOfWeChatPlatform(extras) {
    _reporterNs.report("WeChatPlatform", "./platform/WeChatPlatform", _context.meta, extras);
  }

  function _reportPossibleCrUseOfWorldView3D(extras) {
    _reporterNs.report("WorldView3D", "./presentation/WorldView3D", _context.meta, extras);
  }

  function _reportPossibleCrUseOfGameView(extras) {
    _reporterNs.report("GameView", "./ui/GameView", _context.meta, extras);
  }

  function _reportPossibleCrUseOfJoystickState(extras) {
    _reporterNs.report("JoystickState", "./ui/GameView", _context.meta, extras);
  }

  function _reportPossibleCrUseOfStorageState(extras) {
    _reporterNs.report("StorageState", "./ui/GameView", _context.meta, extras);
  }

  function _reportPossibleCrUseOfPreferences(extras) {
    _reporterNs.report("Preferences", "./core/preferences", _context.meta, extras);
  }

  function _reportPossibleCrUseOfloadPreferences(extras) {
    _reporterNs.report("loadPreferences", "./core/preferences", _context.meta, extras);
  }

  function _reportPossibleCrUseOfsavePreferences(extras) {
    _reporterNs.report("savePreferences", "./core/preferences", _context.meta, extras);
  }

  function _reportPossibleCrUseOfFourColorAudio(extras) {
    _reporterNs.report("FourColorAudio", "./audio/FourColorAudio", _context.meta, extras);
  }

  return {
    setters: [function (_unresolved_) {
      _reporterNs = _unresolved_;
    }, function (_cc) {
      _cclegacy = _cc.cclegacy;
      __checkObsolete__ = _cc.__checkObsolete__;
      __checkObsoleteInNamespace__ = _cc.__checkObsoleteInNamespace__;
      _decorator = _cc._decorator;
      Camera = _cc.Camera;
      Canvas = _cc.Canvas;
      Color = _cc.Color;
      Component = _cc.Component;
      CocosGame = _cc.Game;
      Input = _cc.Input;
      KeyCode = _cc.KeyCode;
      Layers = _cc.Layers;
      Node = _cc.Node;
      ResolutionPolicy = _cc.ResolutionPolicy;
      UITransform = _cc.UITransform;
      Vec3 = _cc.Vec3;
      cocosGame = _cc.game;
      input = _cc.input;
      view = _cc.view;
    }, function (_ccEnv) {
      PREVIEW = _ccEnv.PREVIEW;
    }, function (_unresolved_2) {
      Game = _unresolved_2.Game;
    }, function (_unresolved_3) {
      combatLayout = _unresolved_3.combatLayout;
      containsControl = _unresolved_3.containsControl;
      joystickOrigin = _unresolved_3.joystickOrigin;
      makeCombatViewport = _unresolved_3.makeCombatViewport;
      movementArea = _unresolved_3.movementArea;
    }, function (_unresolved_4) {
      freshSave = _unresolved_4.freshSave;
      newRun = _unresolved_4.newRun;
    }, function (_unresolved_5) {
      isChapterId = _unresolved_5.isChapterId;
    }, function (_unresolved_6) {
      SaveRepository = _unresolved_6.SaveRepository;
    }, function (_unresolved_7) {
      WeChatPlatform = _unresolved_7.WeChatPlatform;
    }, function (_unresolved_8) {
      WorldView3D = _unresolved_8.WorldView3D;
    }, function (_unresolved_9) {
      GameView = _unresolved_9.GameView;
    }, function (_unresolved_10) {
      loadPreferences = _unresolved_10.loadPreferences;
      savePreferences = _unresolved_10.savePreferences;
    }, function (_unresolved_11) {
      FourColorAudio = _unresolved_11.FourColorAudio;
    }],
    execute: function () {
      _crd = true;

      _cclegacy._RF.push({}, "4f962QPyVRguWebnEkYUiwB", "FourColorGame", undefined);

      __checkObsolete__(['_decorator', 'Camera', 'Canvas', 'Color', 'Component', 'EventKeyboard', 'EventTouch', 'Game', 'Input', 'KeyCode', 'Layers', 'Node', 'ResolutionPolicy', 'UITransform', 'Vec3', 'game', 'input', 'view']);

      ({
        ccclass
      } = _decorator);

      _export("FourColorGame", FourColorGame = (_dec = ccclass('FourColorGame'), _dec(_class = class FourColorGame extends Component {
        constructor() {
          super(...arguments);
          this.model = void 0;
          this.renderer = void 0;
          this.world = void 0;
          this.audio = void 0;
          this.previewFixture = false;
          this.preferences = void 0;
          this.safeMargin = 140;
          this.combatControls = (_crd && combatLayout === void 0 ? (_reportPossibleCrUseOfcombatLayout({
            error: Error()
          }), combatLayout) : combatLayout)();
          this.combatScreen = null;
          this.combatSizeKey = '';
          this.platform = void 0;
          this.saves = void 0;
          this.storage = {
            text: '',
            writable: true,
            canRecover: false,
            failed: false
          };
          this.content = void 0;
          this.canvasNode = void 0;
          this.camera = void 0;
          this.keys = new Set();
          this.joystick = {
            origin: {
              x: 135,
              y: 240
            },
            current: {
              x: 135,
              y: 240
            },
            active: false
          };
          this.touchId = null;
          this.attackTouch = null;
          this.touchButtons = new Map();

          this.unsubscribePlatform = () => {};

          this.savedRevision = -1;
          this.elapsed = 0;
          this.uiClock = 0;
          this.dirty = true;
        }

        onLoad() {
          this.platform = new (_crd && WeChatPlatform === void 0 ? (_reportPossibleCrUseOfWeChatPlatform({
            error: Error()
          }), WeChatPlatform) : WeChatPlatform)();
          this.preferences = (_crd && loadPreferences === void 0 ? (_reportPossibleCrUseOfloadPreferences({
            error: Error()
          }), loadPreferences) : loadPreferences)(this.platform);
          this.saves = new (_crd && SaveRepository === void 0 ? (_reportPossibleCrUseOfSaveRepository({
            error: Error()
          }), SaveRepository) : SaveRepository)(this.platform);
          var loaded = this.saves.load();
          this.model = new (_crd && Game === void 0 ? (_reportPossibleCrUseOfGame({
            error: Error()
          }), Game) : Game)(loaded.data); // Creator preview-only fixtures never load into or write over the player's progress.

          if (PREVIEW) {
            var _location$search, _location;

            var search = (_location$search = (_location = globalThis.location) == null ? void 0 : _location.search) != null ? _location$search : '';
            var params = new URLSearchParams(search);
            var wave = Number(params.get('qaWave'));
            var chapter = params.get('qaChapter');

            if (Number.isInteger(wave) && wave >= 1 && wave <= 70) {
              this.previewFixture = true;
              var fixture = (_crd && freshSave === void 0 ? (_reportPossibleCrUseOffreshSave({
                error: Error()
              }), freshSave) : freshSave)();
              fixture.profile.attributes = {
                r: 20,
                g: 20,
                b: 20
              };

              if (chapter === 'garden') {
                fixture.profile.chapters.corridor = {
                  highestWave: 15,
                  trialClears: 1,
                  clears: 0
                };
                fixture.profile.highestWave = 15;
                fixture.profile.selectedChapter = chapter;
              }

              if (params.get('qaBuild') === '1') {
                for (var id of ['corridor', 'garden']) fixture.profile.chapters[id] = {
                  highestWave: 70,
                  trialClears: 1,
                  clears: 1
                };

                fixture.profile.highestWave = 70;
                fixture.profile.clears = 2;
                fixture.profile.points = 12;
              }

              fixture.checkpoint = params.get('qaLobby') === '1' ? null : _extends({}, (_crd && newRun === void 0 ? (_reportPossibleCrUseOfnewRun({
                error: Error()
              }), newRun) : newRun)((_crd && isChapterId === void 0 ? (_reportPossibleCrUseOfisChapterId({
                error: Error()
              }), isChapterId) : isChapterId)(chapter) ? chapter : 'corridor'), {
                wave: wave - 1,
                completed: wave - 1,
                money: 100,
                skills: {
                  bomb: 1,
                  pulse: 1
                }
              });
              this.model = new (_crd && Game === void 0 ? (_reportPossibleCrUseOfGame({
                error: Error()
              }), Game) : Game)(fixture);
              this.preferences = _extends({}, this.preferences, {
                tutorialSeen: true
              });
            }
          }

          var audioNode = new Node('Audio');
          this.node.addChild(audioNode);
          this.audio = audioNode.addComponent(_crd && FourColorAudio === void 0 ? (_reportPossibleCrUseOfFourColorAudio({
            error: Error()
          }), FourColorAudio) : FourColorAudio);
          this.audio.configure(this.preferences.music, this.preferences.effects);
          this.storage = {
            text: loaded.message,
            writable: loaded.writable,
            canRecover: loaded.backupAvailable,
            failed: false
          };
          this.savedRevision = this.model.revision;
          this.setupCanvas();
          this.world = new (_crd && WorldView3D === void 0 ? (_reportPossibleCrUseOfWorldView3D({
            error: Error()
          }), WorldView3D) : WorldView3D)(this.node);
          this.safeMargin = this.platform.rightSafeMargin();
          this.combatScreen = this.platform.combatScreen();
          this.renderer = new (_crd && GameView === void 0 ? (_reportPossibleCrUseOfGameView({
            error: Error()
          }), GameView) : GameView)(this.content, {
            start: () => this.perform(() => this.model.resumeCheckpoint() || this.model.startRun()),
            openShop: () => this.perform(() => this.model.openShop()),
            closeShop: () => this.perform(() => this.model.closeShop()),
            refreshShop: () => this.perform(() => this.model.refreshShop()),
            rebirth: () => this.perform(() => this.model.rebirth()),
            home: () => this.perform(() => this.model.returnToLobby()),
            abandon: () => this.perform(() => this.model.abandon()),
            pause: () => this.perform(() => this.model.pause()),
            resume: () => this.perform(() => this.model.resume()),
            skill: key => this.perform(() => this.model.cast(key)),
            toggleAttack: () => {
              this.model.setAutoAttack(!this.model.autoAttack);
              this.clearInput();
              this.dirty = true;
            },
            buy: slot => this.perform(() => this.model.buy(slot)),
            upgrade: item => this.perform(() => this.model.upgrade(item)),
            chapter: key => this.perform(() => this.model.chooseChapter(key)),
            equip: item => this.perform(() => this.model.equipBuild(item)),
            talent: id => this.perform(() => this.model.learnTalent(id)),
            resetTalents: () => this.perform(() => this.model.resetTalents()),
            mainColor: key => this.perform(() => this.model.chooseMainColor(key)),
            settings: change => {
              Object.assign(this.preferences, change);
              if (!this.previewFixture && !(_crd && savePreferences === void 0 ? (_reportPossibleCrUseOfsavePreferences({
                error: Error()
              }), savePreferences) : savePreferences)(this.platform, this.preferences)) console.warn('[Preferences] settings could not be saved');
              this.audio.configure(this.preferences.music, this.preferences.effects);
              this.dirty = true;
            },
            previewSound: () => this.audio.playCues(['purchase']),
            recover: () => this.recover(),
            retrySave: () => {
              this.persist(true);
              this.dirty = true;
            }
          }, () => {
            this.dirty = true;
          }, this.preferences); // Creator converts desktop mouse gestures into touch events too.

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

        setupCanvas() {
          view.setDesignResolutionSize(1280, 720, ResolutionPolicy.SHOW_ALL);
          this.canvasNode = new Node('GameCanvas');
          this.canvasNode.layer = Layers.Enum.UI_2D;
          this.node.addChild(this.canvasNode);
          this.canvasNode.setPosition(640, 360, 0);
          this.canvasNode.addComponent(UITransform).setContentSize(1280, 720);
          var canvas = this.canvasNode.addComponent(Canvas); // Let Canvas update camera height when the preview/device aspect changes.
          // A fixed orthoHeight crops the 1280-wide UI on portrait or rotated previews.

          canvas.alignCanvasWithScreen = true;
          var cameraNode = new Node('UICamera');
          this.node.addChild(cameraNode);
          cameraNode.setPosition(640, 360, 1000);
          this.camera = cameraNode.addComponent(Camera);
          this.camera.projection = Camera.ProjectionType.ORTHO;
          this.camera.orthoHeight = 360;
          this.camera.near = 0;
          this.camera.far = 2000;
          this.camera.visibility = Layers.Enum.UI_2D;
          this.camera.priority = 10;
          this.camera.clearFlags = Camera.ClearFlag.DEPTH_ONLY;
          this.camera.clearColor = new Color(11, 11, 16, 255);
          canvas.cameraComponent = this.camera;
          this.content = new Node('ProceduralGame');
          this.content.layer = Layers.Enum.UI_2D;
          this.canvasNode.addChild(this.content);
          this.content.setPosition(-640, -360, 0);
          var transform = this.content.addComponent(UITransform);
          transform.setContentSize(1280, 720);
          transform.setAnchorPoint(0, 0);
        }

        update(dt) {
          this.elapsed += Math.min(dt, 0.1);
          this.uiClock += dt;
          this.resizeWorld();
          this.refreshCombatControls();
          var phase = this.model.phase;
          if ((phase !== 'battle' || this.renderer.blocking) && (this.joystick.active || this.keys.size || this.attackTouch)) this.clearInput();

          if (phase === 'battle' && !this.renderer.blocking) {
            this.model.setAttackHeld(this.keys.has(KeyCode.SPACE));
            if (this.joystick.active) this.model.setMovement((this.joystick.current.x - this.joystick.origin.x) / this.combatControls.travel, (this.joystick.current.y - this.joystick.origin.y) / this.combatControls.travel);else this.model.setMovement(Number(this.keys.has(KeyCode.KEY_D) || this.keys.has(KeyCode.ARROW_RIGHT)) - Number(this.keys.has(KeyCode.KEY_A) || this.keys.has(KeyCode.ARROW_LEFT)), Number(this.keys.has(KeyCode.KEY_W) || this.keys.has(KeyCode.ARROW_UP)) - Number(this.keys.has(KeyCode.KEY_S) || this.keys.has(KeyCode.ARROW_DOWN)));
            this.model.advance(dt);
          }

          this.audio.playCues(this.model.drainAudioCues());

          if (this.model.phase !== phase) {
            this.clearInput();
            this.dirty = true;
          }

          this.world.render(this.model, phase === 'lobby' ? this.elapsed : this.model.totalSeconds, this.preferences.lowEffects);
          this.persist();
          if (this.dirty || this.model.phase === 'battle' || this.model.phase === 'lobby' && this.uiClock >= 1 / 30) this.draw();
        }

        resizeWorld() {
          var halfHeight = this.camera.orthoHeight;
          var frame = view.getFrameSize();
          this.world.resize(halfHeight);
          this.model.setViewport(halfHeight * frame.width / Math.max(1, frame.height), halfHeight);
        }

        refreshCombatControls() {
          var _screen$width, _screen$height;

          var frame = view.getFrameSize(),
              screen = this.combatScreen;
          var key = frame.width + "/" + frame.height + "/" + this.camera.orthoHeight;
          if (key === this.combatSizeKey) return;
          this.combatSizeKey = key;
          this.combatControls = (_crd && combatLayout === void 0 ? (_reportPossibleCrUseOfcombatLayout({
            error: Error()
          }), combatLayout) : combatLayout)((_crd && makeCombatViewport === void 0 ? (_reportPossibleCrUseOfmakeCombatViewport({
            error: Error()
          }), makeCombatViewport) : makeCombatViewport)((_screen$width = screen == null ? void 0 : screen.width) != null ? _screen$width : frame.width, (_screen$height = screen == null ? void 0 : screen.height) != null ? _screen$height : frame.height, this.camera.orthoHeight, screen == null ? void 0 : screen.insets, screen == null ? void 0 : screen.menu));
        }

        draw() {
          this.refreshCombatControls();
          var frame = view.getFrameSize();
          var halfWidth = this.camera.orthoHeight * frame.width / Math.max(1, frame.height);
          var sideSpace = Math.max(0, halfWidth - 640 - 24);
          this.renderer.render(this.model, this.joystick, this.storage, this.safeMargin, this.elapsed, sideSpace, this.audio.statusText, this.combatControls);
          this.dirty = false;
          this.uiClock = 0;
        }

        perform(action) {
          var phase = this.model.phase;
          action();
          if (this.model.phase !== phase) this.clearInput();
          this.persist();
          this.dirty = true;
        }

        persist(force) {
          if (force === void 0) {
            force = false;
          }

          if (this.previewFixture) return;
          if (!this.saves.writable || !force && (this.storage.failed || this.savedRevision === this.model.revision)) return;

          try {
            this.saves.save(this.model.getSave());
            this.savedRevision = this.model.revision;

            if (this.storage.failed) {
              this.storage.failed = false;
              this.storage.text = '';
              this.dirty = true;
            }
          } catch (_unused) {
            this.storage.failed = true;
            this.storage.text = '保存失败，进度仅保留在内存。请释放存储空间后重试。';
            this.dirty = true;
          }
        }

        recover() {
          try {
            this.model = new (_crd && Game === void 0 ? (_reportPossibleCrUseOfGame({
              error: Error()
            }), Game) : Game)(this.saves.recoverBackup());
            this.storage = {
              text: '',
              writable: true,
              canRecover: false,
              failed: false
            };
            this.savedRevision = this.model.revision;
            this.clearInput();
            this.renderer.dismiss();
            this.dirty = true;
          } catch (_unused2) {
            this.storage.text = '恢复失败，原数据未覆盖。请检查本地存储后重试。';
            this.dirty = true;
          }
        }

        pointer(x, y) {
          // Input is in framebuffer pixels. Follow the actual camera projection so
          // letterboxing, device pixel ratios and preview rotation cannot offset clicks.
          var world = this.camera.screenToWorld(new Vec3(x, y, 0));
          var local = this.content.getComponent(UITransform).convertToNodeSpaceAR(world);
          return {
            x: local.x,
            y: local.y
          };
        }

        onTouchStart(event) {
          this.audio.unlock();
          var p = event.getLocation(),
              point = this.pointer(p.x, p.y),
              id = event.getID();
          if (id === null) return;
          var combat = this.model.phase === 'battle' && !this.renderer.blocking;

          if (combat && (_crd && containsControl === void 0 ? (_reportPossibleCrUseOfcontainsControl({
            error: Error()
          }), containsControl) : containsControl)(point, this.combatControls.attack, 6 * this.combatControls.scale)) {
            if (!this.attackTouch) {
              this.attackTouch = {
                id,
                origin: point
              };
              this.model.setAttackTouch(true);
              this.model.requestAttack();
            }
          } else if (combat && (_crd && movementArea === void 0 ? (_reportPossibleCrUseOfmovementArea({
            error: Error()
          }), movementArea) : movementArea)(point, this.combatControls) && this.touchId === null && !this.renderer.hitTest(point)) {
            this.touchId = id;
            this.joystick.active = true;
            this.joystick.origin = (_crd && joystickOrigin === void 0 ? (_reportPossibleCrUseOfjoystickOrigin({
              error: Error()
            }), joystickOrigin) : joystickOrigin)(point, this.combatControls);
            this.joystick.current = point;
          } else this.touchButtons.set(id, _extends({}, point, {
            phase: this.model.phase
          }));
        }

        onTouchMove(event) {
          var _this$attackTouch;

          var id = event.getID();
          if (id === null) return;

          if (id === ((_this$attackTouch = this.attackTouch) == null ? void 0 : _this$attackTouch.id)) {
            var p = event.getLocation(),
                point = this.pointer(p.x, p.y);
            var dx = point.x - this.attackTouch.origin.x,
                dy = point.y - this.attackTouch.origin.y;
            var deadZone = 8 * this.combatControls.scale;
            this.model.setAttackTouch(true, Math.hypot(dx, dy) >= deadZone ? Math.atan2(dy, dx) : null);
          } else if (id === this.touchId && this.joystick.active) {
            var _point = event.getLocation();

            this.joystick.current = this.pointer(_point.x, _point.y);
          }
        }

        onTouchEnd(event) {
          var _this$attackTouch2;

          this.audio.unlock();
          var id = event.getID();
          if (id === null) return;

          if (id === ((_this$attackTouch2 = this.attackTouch) == null ? void 0 : _this$attackTouch2.id)) {
            this.attackTouch = null;
            this.model.setAttackTouch(false);
            return;
          }

          if (id === this.touchId) {
            this.touchId = null;
            this.joystick.active = false;
            this.model.setMovement(0, 0);
            return;
          }

          var start = this.touchButtons.get(id);
          this.touchButtons.delete(id);
          if (!start || start.phase !== this.model.phase) return;
          var p = event.getLocation(),
              end = this.pointer(p.x, p.y);

          if (Math.hypot(start.x - end.x, start.y - end.y) < 26) {
            this.renderer.click(end);
            if (this.renderer.blocking) this.clearInput();
            this.dirty = true;
          }
        }

        onTouchCancel(event) {
          var _this$attackTouch3;

          var id = event.getID();
          if (id === null) return;
          this.touchButtons.delete(id);

          if (id === ((_this$attackTouch3 = this.attackTouch) == null ? void 0 : _this$attackTouch3.id)) {
            this.attackTouch = null;
            this.model.clearAttackInput();
          }

          if (id === this.touchId) {
            this.touchId = null;
            this.joystick.active = false;
            this.model.setMovement(0, 0);
          }
        }

        onKeyDown(event) {
          this.audio.unlock();
          if (this.keys.has(event.keyCode)) return;
          this.keys.add(event.keyCode);

          if (event.keyCode === KeyCode.ESCAPE) {
            if (this.renderer.blocking) this.renderer.dismiss();else this.perform(() => {
              if (this.model.phase === 'shop') this.model.closeShop();else if (this.model.phase === 'paused') this.model.resume();else this.model.pause();
            });
          }

          if (this.renderer.blocking) return;
          if (event.keyCode === KeyCode.DIGIT_1) this.cast('bomb');
          if (event.keyCode === KeyCode.DIGIT_2) this.cast('pulse');
          if (event.keyCode === KeyCode.SPACE && this.model.phase === 'battle') this.model.requestAttack();
          this.dirty = true;
        }

        cast(key) {
          if (!this.renderer.blocking) this.perform(() => this.model.cast(key));
        }

        onKeyUp(event) {
          this.keys.delete(event.keyCode);
        }

        clearInput() {
          this.keys.clear();
          this.touchButtons.clear();
          this.touchId = null;
          this.attackTouch = null;
          this.joystick.active = false;
          this.model.clearAttackInput();
          this.model.setMovement(0, 0);
        }

        onHide() {
          this.clearInput();
          this.model.pause();
          this.audio.pauseForBackground();
          this.persist(true);
          this.dirty = true;
        }

        onShow() {
          this.refreshScreenInfo();
          this.clearInput();
          this.audio.resumeAfterBackground();
          this.dirty = true;
        }

        refreshScreenInfo() {
          this.safeMargin = this.platform.rightSafeMargin();
          this.combatScreen = this.platform.combatScreen();
          this.combatSizeKey = '';
          this.refreshCombatControls();
        }

        onResize() {
          this.refreshScreenInfo();
          this.clearInput();
          this.model.pause();
          this.dirty = true;
        }

        onDestroy() {
          this.renderer.destroy();
          this.world.destroy();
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

      }) || _class));

      _cclegacy._RF.pop();

      _crd = false;
    }
  };
});
//# sourceMappingURL=28e4972d48f9132c1da633f6f553be4433d995f1.js.map
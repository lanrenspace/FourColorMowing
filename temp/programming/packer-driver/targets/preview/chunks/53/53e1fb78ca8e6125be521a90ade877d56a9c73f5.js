System.register(["__unresolved_0", "cc", "__unresolved_1", "__unresolved_2", "__unresolved_3", "__unresolved_4", "__unresolved_5", "__unresolved_6", "__unresolved_7", "__unresolved_8", "__unresolved_9"], function (_export, _context) {
  "use strict";

  var _reporterNs, _cclegacy, __checkObsolete__, __checkObsoleteInNamespace__, builtinResMgr, Color, gfx, Graphics, Label, Layers, Node, Sprite, SpriteFrame, Texture2D, tween, UIOpacity, UITransform, resources, CHAPTERS, CHAPTER_IDS, defaultPreferences, COLOR_NAMES, SKILLS, bossVolleyOffsets, pricePermanentSkill, waveConfig, COLORS, displayColor, isBlack, projectilePierceCount, SHOP_ITEMS, refreshPrice, permanentOffer, chapterUnlocked, shopOffer, combatLayout, containsCapsule, containsControl, killFillRange, lobbyLayout, VIEW_CENTER, CHARM_IDS, CHARMS, EQUIPMENT_IDS, EQUIPMENT, TALENTS, TALENT_RESET_COST, availableTalents, canLearnTalent, CHARM_GROUPS, loadoutCard, loadoutEffectLines, loadoutItem, GameView, _crd, P, HEX, PRISM_GATE, GOLD_RIM, CYAN_RIM, ATTACK_ART, ATTACK_CYAN, ATTACK_ORANGE, RING_PERSPECTIVE, RING_OPACITY, color, ratioColor;

  function _extends() { _extends = Object.assign ? Object.assign.bind() : function (target) { for (var i = 1; i < arguments.length; i++) { var source = arguments[i]; for (var key in source) { if (Object.prototype.hasOwnProperty.call(source, key)) { target[key] = source[key]; } } } return target; }; return _extends.apply(this, arguments); }

  function _reportPossibleCrUseOfChapterId(extras) {
    _reporterNs.report("ChapterId", "../core/chapters", _context.meta, extras);
  }

  function _reportPossibleCrUseOfCHAPTERS(extras) {
    _reporterNs.report("CHAPTERS", "../core/chapters", _context.meta, extras);
  }

  function _reportPossibleCrUseOfCHAPTER_IDS(extras) {
    _reporterNs.report("CHAPTER_IDS", "../core/chapters", _context.meta, extras);
  }

  function _reportPossibleCrUseOfPreferences(extras) {
    _reporterNs.report("Preferences", "../core/preferences", _context.meta, extras);
  }

  function _reportPossibleCrUseOfdefaultPreferences(extras) {
    _reporterNs.report("defaultPreferences", "../core/preferences", _context.meta, extras);
  }

  function _reportPossibleCrUseOfCOLOR_NAMES(extras) {
    _reporterNs.report("COLOR_NAMES", "../core/balance", _context.meta, extras);
  }

  function _reportPossibleCrUseOfSKILLS(extras) {
    _reporterNs.report("SKILLS", "../core/balance", _context.meta, extras);
  }

  function _reportPossibleCrUseOfSkillKey(extras) {
    _reporterNs.report("SkillKey", "../core/balance", _context.meta, extras);
  }

  function _reportPossibleCrUseOfbossVolleyOffsets(extras) {
    _reporterNs.report("bossVolleyOffsets", "../core/balance", _context.meta, extras);
  }

  function _reportPossibleCrUseOfpricePermanentSkill(extras) {
    _reporterNs.report("pricePermanentSkill", "../core/balance", _context.meta, extras);
  }

  function _reportPossibleCrUseOfwaveConfig(extras) {
    _reporterNs.report("waveConfig", "../core/balance", _context.meta, extras);
  }

  function _reportPossibleCrUseOfCOLORS(extras) {
    _reporterNs.report("COLORS", "../core/color", _context.meta, extras);
  }

  function _reportPossibleCrUseOfColorKey(extras) {
    _reporterNs.report("ColorKey", "../core/color", _context.meta, extras);
  }

  function _reportPossibleCrUseOfDamageColor(extras) {
    _reporterNs.report("DamageColor", "../core/color", _context.meta, extras);
  }

  function _reportPossibleCrUseOfRGB(extras) {
    _reporterNs.report("RGB", "../core/color", _context.meta, extras);
  }

  function _reportPossibleCrUseOfdisplayColor(extras) {
    _reporterNs.report("displayColor", "../core/color", _context.meta, extras);
  }

  function _reportPossibleCrUseOfisBlack(extras) {
    _reporterNs.report("isBlack", "../core/color", _context.meta, extras);
  }

  function _reportPossibleCrUseOfprojectilePierceCount(extras) {
    _reporterNs.report("projectilePierceCount", "../core/color", _context.meta, extras);
  }

  function _reportPossibleCrUseOfPermanentItem(extras) {
    _reporterNs.report("PermanentItem", "../core/progression", _context.meta, extras);
  }

  function _reportPossibleCrUseOfSHOP_ITEMS(extras) {
    _reporterNs.report("SHOP_ITEMS", "../core/progression", _context.meta, extras);
  }

  function _reportPossibleCrUseOfrefreshPrice(extras) {
    _reporterNs.report("refreshPrice", "../core/progression", _context.meta, extras);
  }

  function _reportPossibleCrUseOfpermanentOffer(extras) {
    _reporterNs.report("permanentOffer", "../core/progression", _context.meta, extras);
  }

  function _reportPossibleCrUseOfchapterUnlocked(extras) {
    _reporterNs.report("chapterUnlocked", "../core/progression", _context.meta, extras);
  }

  function _reportPossibleCrUseOfshopOffer(extras) {
    _reporterNs.report("shopOffer", "../core/progression", _context.meta, extras);
  }

  function _reportPossibleCrUseOfCombatLayout(extras) {
    _reporterNs.report("CombatLayout", "../core/controls", _context.meta, extras);
  }

  function _reportPossibleCrUseOfControlRect(extras) {
    _reporterNs.report("ControlRect", "../core/controls", _context.meta, extras);
  }

  function _reportPossibleCrUseOfcombatLayout(extras) {
    _reporterNs.report("combatLayout", "../core/controls", _context.meta, extras);
  }

  function _reportPossibleCrUseOfcontainsCapsule(extras) {
    _reporterNs.report("containsCapsule", "../core/controls", _context.meta, extras);
  }

  function _reportPossibleCrUseOfcontainsControl(extras) {
    _reporterNs.report("containsControl", "../core/controls", _context.meta, extras);
  }

  function _reportPossibleCrUseOfkillFillRange(extras) {
    _reporterNs.report("killFillRange", "../core/controls", _context.meta, extras);
  }

  function _reportPossibleCrUseOflobbyLayout(extras) {
    _reporterNs.report("lobbyLayout", "../core/controls", _context.meta, extras);
  }

  function _reportPossibleCrUseOfGame(extras) {
    _reporterNs.report("Game", "../core/simulation", _context.meta, extras);
  }

  function _reportPossibleCrUseOfPoint(extras) {
    _reporterNs.report("Point", "../core/simulation", _context.meta, extras);
  }

  function _reportPossibleCrUseOfVIEW_CENTER(extras) {
    _reporterNs.report("VIEW_CENTER", "../core/simulation", _context.meta, extras);
  }

  function _reportPossibleCrUseOfBuildItem(extras) {
    _reporterNs.report("BuildItem", "../core/builds", _context.meta, extras);
  }

  function _reportPossibleCrUseOfBuildSlot(extras) {
    _reporterNs.report("BuildSlot", "../core/builds", _context.meta, extras);
  }

  function _reportPossibleCrUseOfCHARM_IDS(extras) {
    _reporterNs.report("CHARM_IDS", "../core/builds", _context.meta, extras);
  }

  function _reportPossibleCrUseOfCHARMS(extras) {
    _reporterNs.report("CHARMS", "../core/builds", _context.meta, extras);
  }

  function _reportPossibleCrUseOfCharmId(extras) {
    _reporterNs.report("CharmId", "../core/builds", _context.meta, extras);
  }

  function _reportPossibleCrUseOfEQUIPMENT_IDS(extras) {
    _reporterNs.report("EQUIPMENT_IDS", "../core/builds", _context.meta, extras);
  }

  function _reportPossibleCrUseOfEQUIPMENT(extras) {
    _reporterNs.report("EQUIPMENT", "../core/builds", _context.meta, extras);
  }

  function _reportPossibleCrUseOfEquipmentId(extras) {
    _reporterNs.report("EquipmentId", "../core/builds", _context.meta, extras);
  }

  function _reportPossibleCrUseOfTALENTS(extras) {
    _reporterNs.report("TALENTS", "../core/builds", _context.meta, extras);
  }

  function _reportPossibleCrUseOfTalentId(extras) {
    _reporterNs.report("TalentId", "../core/builds", _context.meta, extras);
  }

  function _reportPossibleCrUseOfTALENT_RESET_COST(extras) {
    _reporterNs.report("TALENT_RESET_COST", "../core/builds", _context.meta, extras);
  }

  function _reportPossibleCrUseOfavailableTalents(extras) {
    _reporterNs.report("availableTalents", "../core/builds", _context.meta, extras);
  }

  function _reportPossibleCrUseOfcanLearnTalent(extras) {
    _reporterNs.report("canLearnTalent", "../core/builds", _context.meta, extras);
  }

  function _reportPossibleCrUseOfCHARM_GROUPS(extras) {
    _reporterNs.report("CHARM_GROUPS", "./buildPresentation", _context.meta, extras);
  }

  function _reportPossibleCrUseOfloadoutCard(extras) {
    _reporterNs.report("loadoutCard", "./buildPresentation", _context.meta, extras);
  }

  function _reportPossibleCrUseOfloadoutEffectLines(extras) {
    _reporterNs.report("loadoutEffectLines", "./buildPresentation", _context.meta, extras);
  }

  function _reportPossibleCrUseOfloadoutItem(extras) {
    _reporterNs.report("loadoutItem", "./buildPresentation", _context.meta, extras);
  }

  _export("GameView", void 0);

  return {
    setters: [function (_unresolved_) {
      _reporterNs = _unresolved_;
    }, function (_cc) {
      _cclegacy = _cc.cclegacy;
      __checkObsolete__ = _cc.__checkObsolete__;
      __checkObsoleteInNamespace__ = _cc.__checkObsoleteInNamespace__;
      builtinResMgr = _cc.builtinResMgr;
      Color = _cc.Color;
      gfx = _cc.gfx;
      Graphics = _cc.Graphics;
      Label = _cc.Label;
      Layers = _cc.Layers;
      Node = _cc.Node;
      Sprite = _cc.Sprite;
      SpriteFrame = _cc.SpriteFrame;
      Texture2D = _cc.Texture2D;
      tween = _cc.tween;
      UIOpacity = _cc.UIOpacity;
      UITransform = _cc.UITransform;
      resources = _cc.resources;
    }, function (_unresolved_2) {
      CHAPTERS = _unresolved_2.CHAPTERS;
      CHAPTER_IDS = _unresolved_2.CHAPTER_IDS;
    }, function (_unresolved_3) {
      defaultPreferences = _unresolved_3.defaultPreferences;
    }, function (_unresolved_4) {
      COLOR_NAMES = _unresolved_4.COLOR_NAMES;
      SKILLS = _unresolved_4.SKILLS;
      bossVolleyOffsets = _unresolved_4.bossVolleyOffsets;
      pricePermanentSkill = _unresolved_4.pricePermanentSkill;
      waveConfig = _unresolved_4.waveConfig;
    }, function (_unresolved_5) {
      COLORS = _unresolved_5.COLORS;
      displayColor = _unresolved_5.displayColor;
      isBlack = _unresolved_5.isBlack;
      projectilePierceCount = _unresolved_5.projectilePierceCount;
    }, function (_unresolved_6) {
      SHOP_ITEMS = _unresolved_6.SHOP_ITEMS;
      refreshPrice = _unresolved_6.refreshPrice;
      permanentOffer = _unresolved_6.permanentOffer;
      chapterUnlocked = _unresolved_6.chapterUnlocked;
      shopOffer = _unresolved_6.shopOffer;
    }, function (_unresolved_7) {
      combatLayout = _unresolved_7.combatLayout;
      containsCapsule = _unresolved_7.containsCapsule;
      containsControl = _unresolved_7.containsControl;
      killFillRange = _unresolved_7.killFillRange;
      lobbyLayout = _unresolved_7.lobbyLayout;
    }, function (_unresolved_8) {
      VIEW_CENTER = _unresolved_8.VIEW_CENTER;
    }, function (_unresolved_9) {
      CHARM_IDS = _unresolved_9.CHARM_IDS;
      CHARMS = _unresolved_9.CHARMS;
      EQUIPMENT_IDS = _unresolved_9.EQUIPMENT_IDS;
      EQUIPMENT = _unresolved_9.EQUIPMENT;
      TALENTS = _unresolved_9.TALENTS;
      TALENT_RESET_COST = _unresolved_9.TALENT_RESET_COST;
      availableTalents = _unresolved_9.availableTalents;
      canLearnTalent = _unresolved_9.canLearnTalent;
    }, function (_unresolved_10) {
      CHARM_GROUPS = _unresolved_10.CHARM_GROUPS;
      loadoutCard = _unresolved_10.loadoutCard;
      loadoutEffectLines = _unresolved_10.loadoutEffectLines;
      loadoutItem = _unresolved_10.loadoutItem;
    }],
    execute: function () {
      _crd = true;

      _cclegacy._RF.push({}, "19c0fa6YyVAuKvyqK3Yq0O6", "GameView", undefined);

      __checkObsolete__(['builtinResMgr', 'Color', 'gfx', 'Graphics', 'Label', 'Layers', 'Node', 'Sprite', 'SpriteFrame', 'Texture2D', 'Tween', 'tween', 'UIOpacity', 'UITransform', 'resources']);

      P = {
        bg: '#08101D',
        panel: '#122237',
        raised: '#22364D',
        line: '#52677D',
        text: '#F9ECD7',
        muted: '#ADBFD1',
        gold: '#F1C98A',
        cyan: '#8ACFD3'
      };
      HEX = {
        r: '#EF5261',
        g: '#47D99C',
        b: '#528FFF',
        k: '#DDE5F2'
      };
      PRISM_GATE = {
        width: 1280,
        height: 860
      }; // Inner gold rim measured in the recentered lobby-gate.jpg; the result art is unchanged.

      GOLD_RIM = {
        u: 632 / 1264,
        v: 572 / 848,
        width: 234 / 1264,
        height: 94 / 848
      };
      CYAN_RIM = {
        u: 159.5 / 325,
        v: 104 / 205,
        width: 261 / 325,
        height: 140 / 205
      };
      ATTACK_ART = {
        autoOrbit: 'attack-orbit-auto',
        manualOrbit: 'attack-orbit-manual',
        goldFrame: 'attack-base-gold',
        manualFrame: 'attack-base-manual',
        shard: 'attack-shard'
      };
      ATTACK_CYAN = '#2EE6D6';
      ATTACK_ORANGE = '#FF6B2B';
      RING_PERSPECTIVE = .45;
      RING_OPACITY = 155;

      color = function color(hex, alpha) {
        if (alpha === void 0) {
          alpha = 255;
        }

        var c = Color.fromHEX(new Color(), hex);
        c.a = alpha;
        return c;
      };

      ratioColor = function ratioColor(ratio, alpha) {
        if (alpha === void 0) {
          alpha = 255;
        }

        var rgb = (_crd && displayColor === void 0 ? (_reportPossibleCrUseOfdisplayColor({
          error: Error()
        }), displayColor) : displayColor)(ratio);
        return new Color(rgb[0], rgb[1], rgb[2], alpha);
      };

      /** Canvas UI over the real 3D world. Text, cooldowns and interaction remain data-driven. */
      _export("GameView", GameView = class GameView {
        constructor(root, actions, assetsReady, preferences) {
          var _this = this;

          if (assetsReady === void 0) {
            assetsReady = () => {};
          }

          if (preferences === void 0) {
            preferences = (_crd && defaultPreferences === void 0 ? (_reportPossibleCrUseOfdefaultPreferences({
              error: Error()
            }), defaultPreferences) : defaultPreferences)();
          }

          this.graphics = void 0;
          this.background = void 0;
          this.pedestal = void 0;
          this.rings = void 0;
          this.cone = void 0;
          this.crystal = void 0;
          this.scan = void 0;
          this.ringsOpacity = void 0;
          this.scanOpacity = void 0;
          this.pedestalMotion = null;
          this.iconLayer = void 0;
          this.textLayer = void 0;
          this.attackButton = void 0;
          this.attackLayers = void 0;
          this.rightMargin = 34;
          this.combatControls = (_crd && combatLayout === void 0 ? (_reportPossibleCrUseOfcombatLayout({
            error: Error()
          }), combatLayout) : combatLayout)();
          this.killProgress = void 0;
          this.killProgressFrame = void 0;
          this.skillHint = null;
          this.growthOpen = false;
          this.colorOpen = false;
          this.confirmRebirth = false;
          this.confirmReset = false;
          this.confirmRecover = false;
          this.labels = [];
          this.used = 0;
          this.boxes = [];
          this.chapterOpen = false;
          this.buildOpen = false;
          this.buildTab = 'equipment';
          this.loadoutSlot = 0;
          this.settingsOpen = false;
          this.tutorial = false;
          this.tutorialPage = 0;
          this.help = false;
          this.confirmAbandon = false;
          this.frames = new Map();
          this.icons = [];
          this.iconUsed = 0;
          this.destroyed = false;
          this.upgradeTab = 'attribute';
          this.sideSpace = 0;
          this.root = root;
          this.actions = actions;
          this.assetsReady = assetsReady;
          this.preferences = preferences;
          this.tutorial = !preferences.tutorialSeen;
          var backgroundNode = new Node('UIBackground');
          backgroundNode.layer = Layers.Enum.UI_2D;
          root.addChild(backgroundNode);
          this.background = backgroundNode.addComponent(Sprite);
          this.background.sizeMode = Sprite.SizeMode.CUSTOM;
          backgroundNode.setPosition((_crd && VIEW_CENTER === void 0 ? (_reportPossibleCrUseOfVIEW_CENTER({
            error: Error()
          }), VIEW_CENTER) : VIEW_CENTER).x, (_crd && VIEW_CENTER === void 0 ? (_reportPossibleCrUseOfVIEW_CENTER({
            error: Error()
          }), VIEW_CENTER) : VIEW_CENTER).y, 0);
          var gate = backgroundNode.getComponent(UITransform);
          gate.setContentSize(PRISM_GATE.width, PRISM_GATE.height);
          backgroundNode.active = false; // Register the complete VFX stack to the surface in the background art, not the screen center.

          this.pedestal = new Node('Pedestal_Root');
          this.pedestal.layer = Layers.Enum.UI_2D;
          this.pedestal.active = false;
          backgroundNode.addChild(this.pedestal);
          this.pedestal.setPosition((GOLD_RIM.u - .5) * gate.width, (.5 - GOLD_RIM.v) * gate.height, 0);
          this.rings = this.pedestalSprite('VFX_BaseRings', GOLD_RIM.width * gate.width / CYAN_RIM.width, GOLD_RIM.height * gate.height / (CYAN_RIM.height * RING_PERSPECTIVE), 0, true);
          this.rings.node.getComponent(UITransform).setAnchorPoint(CYAN_RIM.u, 1 - CYAN_RIM.v);
          this.rings.node.setScale(1, RING_PERSPECTIVE, 1);
          this.ringsOpacity = this.rings.node.addComponent(UIOpacity);
          this.ringsOpacity.opacity = RING_OPACITY;
          this.cone = this.pedestalSprite('VFX_BackCone', 252, 244, 118, true);
          this.cone.node.addComponent(UIOpacity).opacity = 140;
          this.crystal = this.pedestalSprite('Hero_CrystalCore', 300, 300, 175, false);
          this.scan = this.pedestalSprite('VFX_FrontScanAndParticles', 220, 161, 0, true);
          this.scanOpacity = this.scan.node.addComponent(UIOpacity);
          var graphicsNode = new Node('Panels');
          graphicsNode.layer = Layers.Enum.UI_2D;
          root.addChild(graphicsNode);
          this.graphics = graphicsNode.addComponent(Graphics);
          this.iconLayer = new Node('UIArtwork');
          this.iconLayer.layer = Layers.Enum.UI_2D;
          root.addChild(this.iconLayer);
          this.textLayer = new Node('UIWords');
          this.textLayer.layer = Layers.Enum.UI_2D;
          root.addChild(this.textLayer); // Runtime HUD, no battle Prefab: retain a direct reference rather than a pooled icon/path lookup.

          var waveNode = new Node('BattleWaveProgress');
          waveNode.layer = Layers.Enum.UI_2D;
          this.iconLayer.addChild(waveNode);
          var fillNode = new Node('KillFill');
          fillNode.layer = Layers.Enum.UI_2D;
          waveNode.addChild(fillNode);
          this.killProgressFrame = new SpriteFrame();
          this.killProgressFrame.texture = builtinResMgr.get('white-texture'); // The built-in white image is memory-backed, not a DOM image for dynamic-atlas texSubImage2D.

          this.killProgressFrame.packable = false;
          this.killProgress = fillNode.addComponent(Sprite);
          this.killProgress.spriteFrame = this.killProgressFrame;
          this.killProgress.type = Sprite.Type.FILLED;
          this.killProgress.fillType = Sprite.FillType.HORIZONTAL;
          this.killProgress.fillStart = 0;
          this.killProgress.fillRange = 0;
          this.killProgress.sizeMode = Sprite.SizeMode.CUSTOM;
          this.killProgress.color = color('#5CE4E0');
          fillNode.active = false;

          var _loop = function _loop(name) {
            resources.load("art/" + name + "/texture", Texture2D, (error, texture) => {
              if (error || _this.destroyed) return;
              var frame = new SpriteFrame();
              frame.texture = texture;

              _this.frames.set(name, frame);

              if (name === 'logo') _this.crystal.spriteFrame = frame;else if (name === 'lobby-rings') _this.rings.spriteFrame = frame;else if (name === 'lobby-cone') _this.cone.spriteFrame = frame;else if (name === 'lobby-scan') _this.scan.spriteFrame = frame;

              _this.assetsReady();
            });
          };

          for (var name of ['logo', 'title', 'prism-gate', 'lobby-gate', 'expedition-face', 'lobby-rings', 'lobby-cone', 'lobby-scan']) {
            _loop(name);
          }

          this.attackButton = new Node('Btn_Attack');
          this.attackButton.layer = Layers.Enum.UI_2D;
          this.iconLayer.addChild(this.attackButton);
          this.attackButton.active = false;
          this.attackLayers = ['Ring_AutoAura', 'Ring_ManualAim', 'Bg_BaseFrame', 'Icon_Shard'].map(name => {
            var node = new Node(name);
            node.layer = Layers.Enum.UI_2D;
            this.attackButton.addChild(node);
            var sprite = node.addComponent(Sprite);
            sprite.sizeMode = Sprite.SizeMode.CUSTOM;
            return sprite;
          });
          var icons = ['r', 'g', 'b', 'k', 'coin', 'point', 'bomb', 'pulse', 'core', ...Object.values(ATTACK_ART), 'system-frame', 'system-settings', 'system-help', 'combat-shop', 'combat-pause', 'combat-shop-ready', ...(_crd && EQUIPMENT_IDS === void 0 ? (_reportPossibleCrUseOfEQUIPMENT_IDS({
            error: Error()
          }), EQUIPMENT_IDS) : EQUIPMENT_IDS).map(id => "build-" + id), ...(_crd && CHARM_IDS === void 0 ? (_reportPossibleCrUseOfCHARM_IDS({
            error: Error()
          }), CHARM_IDS) : CHARM_IDS).map(id => "build-" + id)];

          var _loop2 = function _loop2(_name) {
            resources.load("art/icons/" + _name + "/texture", Texture2D, (error, texture) => {
              if (error || _this.destroyed) return;
              var frame = new SpriteFrame();
              frame.texture = texture;

              _this.frames.set(_name, frame);

              _this.assetsReady();
            });
          };

          for (var _name of icons) {
            _loop2(_name);
          }
        }

        click(point) {
          for (var i = this.boxes.length - 1; i >= 0; i--) {
            var b = this.boxes[i];

            if (this.boxContains(point, b)) {
              if (b.enabled) b.action();
              return true;
            }
          }

          return this.blocking;
        }

        boxContains(point, b) {
          if (b.shape === 'circle') return (_crd && containsControl === void 0 ? (_reportPossibleCrUseOfcontainsControl({
            error: Error()
          }), containsControl) : containsControl)(point, {
            x: b.x + b.w / 2,
            y: b.y + b.h / 2,
            radius: b.w / 2
          });
          if (b.shape === 'capsule') return (_crd && containsCapsule === void 0 ? (_reportPossibleCrUseOfcontainsCapsule({
            error: Error()
          }), containsCapsule) : containsCapsule)(point, {
            x: b.x,
            y: b.y,
            width: b.w,
            height: b.h
          });
          return point.x >= b.x && point.x <= b.x + b.w && point.y >= b.y && point.y <= b.y + b.h;
        }

        hitTest(point) {
          return this.boxes.some(b => this.boxContains(point, b));
        }

        get blocking() {
          return this.chapterOpen || this.growthOpen || this.colorOpen || this.buildOpen || this.help || this.confirmAbandon || this.confirmRebirth || this.confirmReset || this.confirmRecover || this.settingsOpen || this.tutorial;
        }

        dismiss() {
          this.chapterOpen = this.growthOpen = this.colorOpen = this.buildOpen = this.help = this.confirmAbandon = this.confirmRebirth = this.confirmReset = this.confirmRecover = this.settingsOpen = false;
          if (this.tutorial) this.finishTutorial();
        }

        finishTutorial() {
          this.tutorial = false;
          this.actions.settings({
            tutorialSeen: true
          });
        }

        render(game, joystick, storage, rightSafeMargin, time, sideSpace, audioStatus, controls) {
          var _this$frames$get;

          if (sideSpace === void 0) {
            sideSpace = 0;
          }

          if (audioStatus === void 0) {
            audioStatus = '';
          }

          if (controls === void 0) {
            controls = (_crd && combatLayout === void 0 ? (_reportPossibleCrUseOfcombatLayout({
              error: Error()
            }), combatLayout) : combatLayout)();
          }

          this.combatControls = controls;
          this.sideSpace = sideSpace;
          this.rightMargin = Math.max(34, rightSafeMargin);
          var lobby = game.phase === 'lobby';
          var backdrop = (_this$frames$get = this.frames.get(lobby ? 'lobby-gate' : 'prism-gate')) != null ? _this$frames$get : null;
          this.background.node.active = !!backdrop && (lobby || game.phase === 'dead' || game.phase === 'victory');
          this.background.spriteFrame = backdrop;
          this.used = 0;
          this.iconUsed = 0;
          this.boxes = [];
          this.graphics.clear();
          this.killProgress.node.active = false;
          if (game.phase !== 'battle' || this.blocking) this.attackButton.active = false;
          this.showPedestal(game.phase === 'lobby' && this.background.node.active);
          if (lobby) this.lobby(game, time);else if (game.phase === 'shop' || game.phase === 'paused') {
            this.battleWorld(game, time, joystick);
            this.hud(game);
            this.battleSkills(game, time);
            if (game.phase === 'shop') this.shop(game);else this.paused(game);
          } else if (game.phase === 'dead' || game.phase === 'victory') this.result(game);else {
            this.battleWorld(game, time, joystick);
            this.hud(game);
            this.battleSkills(game, time);
          }
          this.storageStatus(storage);
          if (this.growthOpen) this.growthModal(game);
          if (this.colorOpen) this.colorModal(game);
          if (this.chapterOpen) this.chapterModal(game);
          if (this.buildOpen) this.buildModal(game);
          if (this.help) this.helpModal();
          if (this.confirmAbandon) this.abandonModal();
          if (this.settingsOpen) this.settingsModal(audioStatus);
          if (this.confirmRebirth) this.rebirthModal(game);
          if (this.confirmReset) this.resetModal(game);
          if (this.confirmRecover) this.recoverModal();
          if (this.tutorial) this.tutorialModal();

          for (var i = this.used; i < this.labels.length; i++) this.labels[i].node.active = false;

          for (var _i = this.iconUsed; _i < this.icons.length; _i++) this.icons[_i].node.active = false;
        }

        pedestalSprite(name, width, height, y, additive) {
          var node = new Node(name);
          node.layer = Layers.Enum.UI_2D;
          this.pedestal.addChild(node);
          node.setPosition(0, y, 0);
          var sprite = node.addComponent(Sprite);
          sprite.sizeMode = Sprite.SizeMode.CUSTOM;
          node.getComponent(UITransform).setContentSize(width, height);

          if (additive) {
            // Public UIRenderer accessors are omitted from the 3.8.8 bundled declarations.
            var blend = sprite;
            blend.srcBlendFactor = gfx.BlendFactor.SRC_ALPHA;
            blend.dstBlendFactor = gfx.BlendFactor.ONE;
          }

          return sprite;
        }

        showPedestal(visible) {
          this.pedestal.active = visible;
          var moving = visible && !this.preferences.lowEffects;
          this.scan.node.active = moving;

          if (moving && !this.pedestalMotion) {
            var clock = {
              phase: 0
            };

            var update = () => {
              // Pulse brightness without scaling the ring away from the painted rim.
              var pulse = Math.sin(2 * Math.PI * clock.phase);
              this.ringsOpacity.opacity = Math.round(RING_OPACITY + 28 * pulse);
              this.crystal.node.setPosition(0, 175 + 8 * pulse, 0);
              this.scan.node.setPosition(0, 140 * clock.phase, 0);
              this.scanOpacity.opacity = Math.round(255 * (1 - clock.phase));
            };

            update();
            this.pedestalMotion = tween(clock).repeatForever(tween().to(2.4, {
              phase: 1
            }, {
              onUpdate: update
            }).set({
              phase: 0
            })).start();
          } else if (!moving && this.pedestalMotion) {
            this.pedestalMotion.stop();
            this.pedestalMotion = null;
            this.ringsOpacity.opacity = RING_OPACITY;
            this.crystal.node.setPosition(0, 175, 0);
          }
        }

        lobby(game, time) {
          var viewport = this.combatControls.viewport;
          var {
            left,
            right,
            width,
            bottom,
            titleY,
            settings,
            help
          } = (_crd && lobbyLayout === void 0 ? (_reportPossibleCrUseOflobbyLayout({
            error: Error()
          }), lobbyLayout) : lobbyLayout)(viewport, this.rightMargin);
          var rightX = right - width;
          this.rect(Math.min(-this.sideSpace, viewport.left) - 30, Math.min(0, viewport.bottom), Math.max(1340 + 2 * this.sideSpace, viewport.right - viewport.left + 60), Math.max(720, viewport.top) - Math.min(0, viewport.bottom), color(P.bg, 74));
          this.picture('title', left + width / 2, titleY, width, 68);
          if (!this.frames.has('title')) this.text('四色割草', left, titleY, 49, P.text, width, true);
          this.text('晶核遗迹  /  PRISM EXPEDITION', left + 4, titleY - 49, 17, P.gold, width - 8, true);
          this.systemButton('settings', settings.x, settings.y, settings.width, '设置', () => {
            this.settingsOpen = true;
          });
          this.systemButton('help', help.x, help.y, help.width, '帮助', () => {
            this.help = true;
          });
          var progress = game.profile.chapters[game.run.chapter];
          this.panel(left, 254, width, 156, P.cyan);
          this.text("\u8FDC\u5F81\u6863\u6848  /  \u7B2C " + game.chapter.number + " \u7AE0", left + 18, 387, 16, P.cyan, width - 36, true);
          this.text(game.chapter.name, left + 18, 346, 32, P.text, width - 36, true);
          this.text("\u6700\u9AD8 " + progress.highestWave + " / " + game.chapter.waves + " \u6CE2 \xB7 \u901A\u5173 " + progress.clears + " \u6B21", left + 18, 302, 16, P.muted, width - 36);
          this.bar(left + 18, 274, width - 36, 5, progress.highestWave / game.chapter.waves, P.cyan);
          var half = (width - 12) / 2;
          this.button(left, 187, half, 48, '选择章节  ›', () => {
            this.chapterOpen = true;
          }, P.line, true, false, 17);
          this.button(left + half + 12, 187, half, 48, (_crd && COLOR_NAMES === void 0 ? (_reportPossibleCrUseOfCOLOR_NAMES({
            error: Error()
          }), COLOR_NAMES) : COLOR_NAMES)[game.profile.mainColor] + "\u8272\u6676\u6838 \u25C7", () => {
            this.colorOpen = true;
          }, HEX[game.profile.mainColor], true, false, 17);
          this.panel(rightX, 223, width, 246, P.cyan);
          this.text('觉醒与构筑', rightX + 16, 443, 22, P.gold, width - 136, true);
          this.chip(right - 116, 429, 100, 28, game.profile.points + " \u70B9", P.gold);
          this.button(rightX + 14, 370, width - 28, 46, '永久成长  ›', () => {
            this.growthOpen = true;
          }, P.gold);
          this.button(rightX + 14, 311, width - 28, 46, '装备 / 符咒 / 天赋  ›', () => {
            this.buildOpen = true;
          }, P.cyan, true, false, 18);
          this.ratioBar(game.ratio, rightX + 18, 269, width - 36, true);
          this.text('弹色随加点 · 三色等比变黑', rightX + 16, 243, 15, P.muted, width - 32, false, 'center');
          this.expeditionButton(rightX, bottom + 26, width, 72, game.hasCheckpoint ? "\u7EE7\u7EED\u8FDC\u5F81 \xB7 \u7B2C " + (game.run.completed + 1) + " \u6CE2" : '开始远征', time);
          this.text(game.hasCheckpoint ? '本局进度已保留 · 构筑暂锁定' : '连续波次 · 第 15 波为试炼节点', rightX, bottom, 15, P.muted, width, false, 'center');
        }

        growthModal(game) {
          var _this2 = this;

          this.overlay();
          this.panel(48, 62, 390, 554, P.line);
          this.text('永 久 成 长', 76, 570, 32, P.text, 334, true, 'center');
          this.text('局外觉醒 / 永久保留', 76, 528, 18, P.gold, 334, false, 'center');
          this.icon('core', 243, 384, 160);
          this.text('晶核、战技、抗性\n强化将于下次出战生效\n本局金币不能兑换永久点', 76, 237, 19, P.muted, 334, false, 'center', 100);
          this.button(76, 100, 334, 52, '返回大厅', () => {
            this.growthOpen = false;
          }, P.line);
          this.panel(464, 62, 768, 554, P.gold);
          this.icon('point', 501, 583, 34);
          this.text('晶 核 觉 醒', 530, 583, 28, P.text, 330, true);
          this.chip(1007, 563, 197, 40, game.profile.points + "  \u6C38\u4E45\u70B9", P.gold);
          this.tabs(486, 516, 720, this.upgradeTab, tab => {
            this.upgradeTab = tab;
          });

          if (this.upgradeTab === 'attribute') {
            var _loop3 = function _loop3() {
              var c = (_crd && COLORS === void 0 ? (_reportPossibleCrUseOfCOLORS({
                error: Error()
              }), COLORS) : COLORS)[i],
                  x = 486 + i * 244;

              _this2.card(x, 183, 232, 315, HEX[c]);

              _this2.icon(c, x + 116, 432, 98);

              _this2.text(['赤焰之核', '翠光之核', '苍蓝之核'][i], x + 16, 365, 25, HEX[c], 200, true, 'center');

              _this2.text("Lv. " + game.profile.attributes[c], x + 18, 328, 28, P.text, 198, true, 'center');

              _this2.text("\u8BE5\u8272\u589E\u4F24 +" + game.profile.attributes[c] * 5 + "%", x + 18, 296, 18, P.muted, 198, false, 'left', 24);

              _this2.text('每级增伤 +5%', x + 18, 270, 17, P.muted, 198, false, 'left', 24);

              _this2.text('颜色权重 +1', x + 18, 244, 17, P.muted, 198, false, 'left', 24);

              _this2.button(x + 14, 192, 204, 35, '成长 +1  /  1 点', () => _this2.actions.upgrade({
                kind: 'attribute',
                color: c
              }), HEX[c], !game.hasCheckpoint && game.profile.points >= 1);
            };

            for (var i = 0; i < 3; i++) {
              _loop3();
            }
          } else if (this.upgradeTab === 'skill') {
            var _loop4 = function _loop4() {
              var key = _i2 === 0 ? 'bomb' : 'pulse',
                  x = 486 + _i2 * 366,
                  level = game.profile.skills[key];

              _this2.card(x, 183, 354, 315, HEX[_i2 === 0 ? 'r' : 'g']);

              _this2.icon(key, x + 177, 441, 78);

              _this2.text((_crd && SKILLS === void 0 ? (_reportPossibleCrUseOfSKILLS({
                error: Error()
              }), SKILLS) : SKILLS)[key].name + " \xB7 \u6C38\u4E45\u5F3A\u5316", x + 18, 379, 24, P.text, 316, true);

              _this2.text("\u7B49\u7EA7 " + level + " / 10", x + 18, 329, 28, P.text, 316);

              _this2.text('每级 +12% 技能基础伤害、+4 范围\n需在局内商店购买技能后才能释放', x + 18, 278, 16, P.muted, 322, false, 'left', 52);

              _this2.button(x + 16, 195, 322, 49, level >= 10 ? '已满级' : "\u5F3A\u5316    /    " + (_crd && pricePermanentSkill === void 0 ? (_reportPossibleCrUseOfpricePermanentSkill({
                error: Error()
              }), pricePermanentSkill) : pricePermanentSkill)(level) + " \u70B9", () => _this2.actions.upgrade({
                kind: 'skill',
                skill: key
              }), HEX[_i2 === 0 ? 'r' : 'g'], !game.hasCheckpoint && level < 10 && game.profile.points >= (_crd && pricePermanentSkill === void 0 ? (_reportPossibleCrUseOfpricePermanentSkill({
                error: Error()
              }), pricePermanentSkill) : pricePermanentSkill)(level));
            };

            for (var _i2 = 0; _i2 < 2; _i2++) {
              _loop4();
            }
          } else {
            var _loop5 = function _loop5() {
              var c = ['r', 'g', 'b', 'k'][_i3],
                  x = 486 + _i3 * 183;
              var offer = (_crd && permanentOffer === void 0 ? (_reportPossibleCrUseOfpermanentOffer({
                error: Error()
              }), permanentOffer) : permanentOffer)(game.profile, {
                kind: 'resistance',
                color: c
              });

              _this2.card(x, 183, 171, 315, HEX[c]);

              _this2.icon(c, x + 85, 440, 68);

              _this2.text((_crd && COLOR_NAMES === void 0 ? (_reportPossibleCrUseOfCOLOR_NAMES({
                error: Error()
              }), COLOR_NAMES) : COLOR_NAMES)[c] + "\u6297", x + 14, 378, 25, HEX[c], 144, true);

              _this2.text("" + game.profile.resistanceLevels[c] * 25, x + 14, 326, 30, P.text, 142, true);

              _this2.text('每级 +25 抗性\n总抗性上限 350', x + 14, 274, 16, P.muted, 142, false, 'left', 48);

              _this2.button(x + 12, 195, 147, 49, offer.capped ? '已满级' : '+25 / 2 点', () => _this2.actions.upgrade({
                kind: 'resistance',
                color: c
              }), HEX[c], !game.hasCheckpoint && !offer.capped && game.profile.points >= 2);
            };

            for (var _i3 = 0; _i3 < 4; _i3++) {
              _loop5();
            }
          }

          this.text('三色共鸣', 486, 151, 17, P.gold, 130, true);
          this.ratioBar(game.ratio, 615, 153, 585);
          this.text(game.hasCheckpoint ? '征战中：当前构筑已锁定，结束试炼后可继续觉醒。' : '三色均衡，唤醒黑曜之力。永久成长于下次出战生效。', 486, 111, 18, P.muted, 722);
        }

        colorModal(game) {
          var _this3 = this;

          this.overlay();
          this.panel(134, 112, 1012, 532, P.gold);
          this.text('初 始 主 色', 164, 602, 30, P.text, 790, true);
          this.text('未获得颜色属性时，使用所选初始色', 164, 558, 18, P.muted, 790);
          this.button(1050, 582, 62, 42, '关闭', () => {
            this.colorOpen = false;
          }, P.line);

          var _loop6 = function _loop6() {
            var c = (_crd && COLORS === void 0 ? (_reportPossibleCrUseOfCOLORS({
              error: Error()
            }), COLORS) : COLORS)[i],
                x = 164 + i * 320,
                selected = game.profile.mainColor === c;

            _this3.card(x, 226, 308, 280, HEX[c]);

            _this3.icon(c, x + 154, 432, 88);

            _this3.text(['红 · 火力', '绿 · 攻速', '蓝 · 控制'][i], x + 18, 362, 25, HEX[c], 272, true, 'center');

            _this3.text(['提高该色伤害占比', '提高普攻频率', '命中降低敌人攻速'][i], x + 18, 316, 18, P.muted, 272, false, 'center');

            _this3.button(x + 18, 242, 272, 46, selected ? '当前主色' : '选择此色', () => _this3.actions.mainColor(c), HEX[c], !game.hasCheckpoint, selected);
          };

          for (var i = 0; i < 3; i++) {
            _loop6();
          }

          this.text(game.hasCheckpoint ? '进行中的远征已锁定初始色。' : '加点或装备提供颜色属性后，攻击只按实际三色属性配比。', 164, 170, 18, P.muted, 948, false, 'center');
        }

        chapterModal(game) {
          this.overlay();
          this.panel(214, 116, 852, 510, P.gold);
          this.text('选择章节', 252, 578, 30, P.text, 720, true);
          (_crd && CHAPTER_IDS === void 0 ? (_reportPossibleCrUseOfCHAPTER_IDS({
            error: Error()
          }), CHAPTER_IDS) : CHAPTER_IDS).forEach((id, i) => {
            var chapter = (_crd && CHAPTERS === void 0 ? (_reportPossibleCrUseOfCHAPTERS({
              error: Error()
            }), CHAPTERS) : CHAPTERS)[id],
                progress = game.profile.chapters[id],
                unlocked = (_crd && chapterUnlocked === void 0 ? (_reportPossibleCrUseOfchapterUnlocked({
              error: Error()
            }), chapterUnlocked) : chapterUnlocked)(game.profile, id);
            var x = 246 + i * 394,
                tint = i === 0 ? P.gold : P.cyan;
            this.card(x, 243, 376, 294, tint);
            this.text("0" + chapter.number + "  /  " + chapter.name, x + 18, 501, 25, tint, 340, true);
            this.text(!unlocked ? '通过回廊第 15 波试炼后解锁' : chapter.subtitle + " \xB7 " + (progress.trialClears > 0 ? '已通过试炼' : '待首通'), x + 18, 463, 17, P.muted, 340);
            this.text(chapter.description, x + 18, 414, 18, P.text, 340, false, 'left', 66);
            this.text("\u7EAA\u5F55 " + progress.highestWave + "/" + chapter.waves + " \xB7 \u8BD5\u70BC " + progress.trialClears + " \u6B21 \xB7 \u8FDC\u5F81 " + progress.clears + " \u6B21\n15 \u6CE2\u9996\u901A +" + chapter.trialBonus + " \u70B9\uFF0C\u8F6C\u751F\u53E6\u7ED3\u6CE2\u6570\n70 \u6CE2\u7ED3\u7B97 70 \u70B9 / \u9996\u901A\u989D\u5916 +" + chapter.firstClearBonus, x + 18, 343, 16, P.gold, 340, false, 'left', 78);
            var selected = game.run.chapter === id;
            this.button(x + 18, 256, 340, 47, !unlocked ? '通过回廊第 15 波后解锁' : game.hasCheckpoint ? selected ? '当前章节 · 检查点已锁定' : '结束当前试炼后可切换' : selected ? '当前章节' : '选择此章节', () => {
              this.actions.chapter(id);
              this.chapterOpen = false;
            }, tint, unlocked && !game.hasCheckpoint, selected);
          });
          this.text(game.hasCheckpoint ? '检查点包含本章金币与购买；结束当前试炼后才能换章。' : '永久成长跨章共享；金币与临时等级每轮重新开始。', 252, 211, 17, P.muted, 776, false, 'center');
          this.button(448, 138, 384, 48, '返回大厅', () => {
            this.chapterOpen = false;
          }, P.line);
        }

        buildModal(game) {
          this.overlay();
          this.panel(100, 58, 1080, 604, P.gold);
          var loadout = this.buildTab !== 'talent';
          var category = this.buildTab === 'equipment' ? '远征装备' : this.buildTab === 'charm' ? '战术符咒' : '远征天赋';
          this.text(category, 132, 618, 30, P.text, 620, true);

          if (loadout) {
            this.chip(804, 618, 208, 36, "\u5386\u53F2\u6700\u9AD8\u6CE2\u6B21 \xB7 " + game.profile.highestWave, P.cyan);
            this.button(1026, 618, 122, 40, '返回大厅', () => {
              this.buildOpen = false;
            }, P.line, true, false, 20);
          } else this.text(game.hasCheckpoint ? '远征进行中 · 构筑已锁定' : '固定效果 · 无随机品质或词条', 674, 618, 18, P.muted, 470, false, 'right');

          var tabY = 548;
          this.button(132, tabY, 332, 44, '远征装备', () => {
            this.buildTab = 'equipment';
          }, this.buildTab === 'equipment' ? P.gold : P.line, true, this.buildTab === 'equipment', 18);
          this.button(474, tabY, 332, 44, '战术符咒', () => {
            this.buildTab = 'charm';
          }, this.buildTab === 'charm' ? P.cyan : P.line, true, this.buildTab === 'charm', 18);
          this.button(816, tabY, 332, 44, '天赋', () => {
            this.buildTab = 'talent';
          }, this.buildTab === 'talent' ? P.gold : P.line, true, this.buildTab === 'talent', 18);
          var locked = game.hasCheckpoint || game.phase !== 'lobby';
          if (this.buildTab === 'talent') this.talentPage(game, locked);else this.loadoutPage(game, locked);
        }

        loadoutPage(game, locked) {
          var kind = this.buildTab === 'charm' ? 'charm' : 'equipment';
          var tint = kind === 'equipment' ? '#F4C45B' : '#43DFD8';
          var ids = kind === 'equipment' ? _crd && EQUIPMENT_IDS === void 0 ? (_reportPossibleCrUseOfEQUIPMENT_IDS({
            error: Error()
          }), EQUIPMENT_IDS) : EQUIPMENT_IDS : _crd && CHARM_IDS === void 0 ? (_reportPossibleCrUseOfCHARM_IDS({
            error: Error()
          }), CHARM_IDS) : CHARM_IDS;
          var heading = kind === 'equipment' ? '固定装备' : '战术符咒';
          var subtitle = kind === 'equipment' ? '颜色属性计入弹色配比 · 按远征波次解锁' : '双槽 · 风险 / 机动 / 防护分组 · 同组互斥'; // Compact, wide loadout rail: selected slots and item cards share the live build state.

          this.softGlow(640, 509, 470, tint, 7);
          this.bevel(122, 478, 1036, 58, '#020A13', undefined, 14);
          this.bevel(122, 482, 1036, 54, color('#102238', 245), tint, 12);
          this.bevel(126, 486, 1028, 46, color('#0B1725', 220), '#34485B', 9);
          this.loadoutSlotCards(game, kind, 132, 484, 1016, 50);
          var effects = (_crd && loadoutEffectLines === void 0 ? (_reportPossibleCrUseOfloadoutEffectLines({
            error: Error()
          }), loadoutEffectLines) : loadoutEffectLines)(game.profile);
          this.bevel(122, 418, 1036, 56, color('#091725', 238), '#52677D', 10);
          this.text('当前生效', 138, 461, 13, tint, 102, true, 'left', 18);
          var visibleEffects = effects.map(line => line.replace(/^当前生效：\s*/, '')).filter(Boolean).slice(0, 3);

          if (!visibleEffects.length) {
            this.text('暂无装备 / 符咒加成', 248, 461, 14, P.muted, 872, false, 'left', 18);
          } else visibleEffects.forEach((line, index) => this.text(line, 248, 461 - index * 17, index === 0 ? 13 : 12, index === 0 ? P.text : P.muted, kind === 'equipment' ? 570 : 872, false, 'left', 18));

          if (kind === 'equipment') {
            this.ratioBar(game.ratio, 840, 457, 302, true);
            var {
              r,
              g,
              b
            } = game.colorPoints;
            this.text(r + g + b ? "\u5B9E\u9645\u914D\u70B9\uFF1A\u7EA2 " + r + " / \u7EFF " + g + " / \u84DD " + b : '无配点，使用初始色', 840, 426, 13, P.muted, 302);
          }

          this.sectionLabel(122, 385, 1036, heading, subtitle, tint);
          var cardW = (1036 - 24) / 3,
              cardH = 132,
              gapX = 12,
              rowY = [240, 94];
          ids.forEach((id, index) => {
            var row = Math.floor(index / 3),
                column = index % 3;
            var rowCount = Math.min(3, ids.length - row * 3);
            var offset = (3 - rowCount) * (cardW + gapX) / 2;
            var x = 122 + offset + column * (cardW + gapX),
                y = rowY[row];
            this.loadoutCard(game, kind, id, x, y, cardW, cardH);
          });
          this.text(locked ? '远征途中不可更改构筑' : '选择卡片装入当前高亮槽位；再次点击已装配卡片可卸下。', 132, 72, 12, locked ? '#E2B5A7' : P.muted, 1016, false, 'center', 18);
        }

        talentPage(game, locked) {
          this.text("\u53EF\u7528\u5929\u8D4B\u70B9 " + (_crd && availableTalents === void 0 ? (_reportPossibleCrUseOfavailableTalents({
            error: Error()
          }), availableTalents) : availableTalents)(game.profile) + " / \u6BCF\u7AE0\u9996\u6B21\u5230\u8FBE 15\u300140\u300170 \u6CE2\u5404\u5F97 1 \u70B9", 132, 510, 18, P.gold, 1008);
          var branches = [['redFocus', 'coreArmor', 'prismHeart'], ['greenTempo', 'skillResonance', 'voidDiscipline'], ['blueControl', 'salvage']];
          branches.forEach((ids, col) => ids.forEach((id, row) => {
            var spec = (_crd && TALENTS === void 0 ? (_reportPossibleCrUseOfTALENTS({
              error: Error()
            }), TALENTS) : TALENTS)[id],
                x = 132 + col * 344,
                y = 364 - row * 100,
                active = game.profile.build.talents.includes(id),
                available = !locked && (_crd && canLearnTalent === void 0 ? (_reportPossibleCrUseOfcanLearnTalent({
              error: Error()
            }), canLearnTalent) : canLearnTalent)(game.profile, id),
                tint = HEX[(_crd && COLORS === void 0 ? (_reportPossibleCrUseOfCOLORS({
              error: Error()
            }), COLORS) : COLORS)[col]];
            if (row > 0) this.line(x + 166, y + 88, x + 166, y + 100, color(active ? P.gold : tint, 130), 2);
            this.card(x, y, 332, 86, active ? P.gold : available ? tint : P.line);
            this.icon((_crd && COLORS === void 0 ? (_reportPossibleCrUseOfCOLORS({
              error: Error()
            }), COLORS) : COLORS)[col], x + 30, y + 55, 30, active || available ? 255 : 100);
            this.text(spec.name, x + 55, y + 61, 21, active ? P.gold : available ? P.text : P.muted, 258, true);
            this.text(spec.description, x + 16, y + 34, 15, P.muted, 300);
            this.text(active ? '◆ 已学习' : available ? '＋ 学习 · 1 天赋点' : spec.requires ? "\u524D\u7F6E\uFF1A" + (_crd && TALENTS === void 0 ? (_reportPossibleCrUseOfTALENTS({
              error: Error()
            }), TALENTS) : TALENTS)[spec.requires].name : '需天赋点', x + 16, y + 13, 13, active ? P.gold : available ? tint : P.muted, 300, false, 'right', 20);
            this.boxes.push({
              x,
              y,
              w: 332,
              h: 86,
              enabled: available,
              action: () => this.actions.talent(id)
            });
          }));
          this.button(132, 83, 500, 44, "\u91CD\u7F6E\u5DF2\u5B66\u5929\u8D4B / " + (_crd && TALENT_RESET_COST === void 0 ? (_reportPossibleCrUseOfTALENT_RESET_COST({
            error: Error()
          }), TALENT_RESET_COST) : TALENT_RESET_COST) + " \u6C38\u4E45\u70B9", () => {
            this.confirmReset = true;
          }, P.gold, !locked && game.profile.build.talents.length > 0 && game.profile.points >= (_crd && TALENT_RESET_COST === void 0 ? (_reportPossibleCrUseOfTALENT_RESET_COST({
            error: Error()
          }), TALENT_RESET_COST) : TALENT_RESET_COST));
          this.button(916, 83, 232, 44, '返回大厅', () => {
            this.buildOpen = false;
          }, P.line);
        }

        loadoutPanel(x, y, w, h, tint, title) {
          this.softGlow(x + w / 2, y + h / 2, w * .46, tint, 9);
          this.bevel(x, y - 5, w, h, '#020A13', undefined, 20);
          this.bevel(x, y, w, h, color(tint, 24), tint, 20);
          this.bevel(x + 4, y + 4, w - 8, h - 8, color('#091623', 165), '#284251', 17);
          this.text(title, x + 18, y + h - 12, 16, tint, w - 36, true, 'center', 20);
          this.line(x + 28, y + 9, x + w - 28, y + 9, color(tint, 145), 1.2);
        }

        sectionLabel(x, y, w, title, caption, tint) {
          this.bevel(x, y, w, 32, color('#14283B', 235), tint, 8);
          this.text(title, x + 12, y + 17, 18, tint, 140, true);
          this.text(caption, x + 152, y + 17, 13, P.muted, w - 166, false, 'right', 22);
        }

        loadoutSlotCards(game, kind, x, y, w, h) {
          var _this4 = this;

          var slots = kind === 'equipment' ? game.profile.build.equipment : game.profile.build.charms;
          var tint = kind === 'equipment' ? '#F4C45B' : '#43DFD8',
              gap = 12,
              cardW = (w - gap) / 2;

          var _loop7 = function _loop7(_slot) {
            var left = x + _slot * (cardW + gap),
                itemId = slots[_slot],
                selected = _slot === _this4.loadoutSlot;
            var spec = itemId ? kind === 'equipment' ? (_crd && EQUIPMENT === void 0 ? (_reportPossibleCrUseOfEQUIPMENT({
              error: Error()
            }), EQUIPMENT) : EQUIPMENT)[itemId] : (_crd && CHARMS === void 0 ? (_reportPossibleCrUseOfCHARMS({
              error: Error()
            }), CHARMS) : CHARMS)[itemId] : null;
            var stroke = selected ? tint : '#53697A';

            _this4.bevel(left, y - 3, cardW, h, '#030B15', undefined, 11);

            _this4.bevel(left, y, cardW, h, selected ? color(tint, 29) : color('#102033', 220), stroke, 10);

            _this4.bevel(left + 3, y + 3, cardW - 6, h - 6, color('#091625', 130), selected ? tint : '#2B4052', 8);

            _this4.text("\u69FD\u4F4D " + (_slot + 1), left + 12, y + h - 15, 12, selected ? tint : P.muted, 58, true, 'left', 18);

            if (itemId && spec) {
              _this4.icon("build-" + itemId, left + 86, y + h / 2, 40);

              _this4.text(spec.name, left + 116, y + h - 16, 16, P.text, cardW - 212, true, 'left', 20);

              _this4.text(spec.description, left + 116, y + 16, 12, P.muted, cardW - 212, false, 'left', 17);

              if (kind === 'charm') _this4.ribbon(left + cardW - 100, y + 15, 86, 19, tint, (_crd && CHARM_GROUPS === void 0 ? (_reportPossibleCrUseOfCHARM_GROUPS({
                error: Error()
              }), CHARM_GROUPS) : CHARM_GROUPS)[(_crd && CHARMS === void 0 ? (_reportPossibleCrUseOfCHARMS({
                error: Error()
              }), CHARMS) : CHARMS)[itemId].group]);else _this4.ribbon(left + cardW - 100, y + 15, 86, 19, tint, '固定效果');
            } else {
              _this4.circle(left + 85, y + h / 2, 15, color(tint, 20), true);

              _this4.circle(left + 85, y + h / 2, 14, color(tint, 180), false, 1.3);

              _this4.text('+', left + 71, y + h / 2, 24, tint, 28, true, 'center', 30);

              _this4.text('空槽', left + 116, y + h - 16, 16, P.text, cardW - 212, true, 'left', 20);

              _this4.text('选择下方卡片装配', left + 116, y + 16, 12, P.muted, cardW - 212, false, 'left', 17);
            }

            _this4.ribbon(left + cardW - 108, y + h - 26, 96, 18, selected ? tint : '#63798A', selected ? '当前选择' : '点击选择');

            _this4.boxes.push({
              x: left,
              y,
              w: cardW,
              h,
              enabled: !game.hasCheckpoint && game.phase === 'lobby',
              action: () => {
                _this4.loadoutSlot = _slot;
              }
            });
          };

          for (var _slot of [0, 1]) {
            _loop7(_slot);
          }
        }

        loadoutCard(game, kind, id, x, y, w, h) {
          var item = (_crd && loadoutItem === void 0 ? (_reportPossibleCrUseOfloadoutItem({
            error: Error()
          }), loadoutItem) : loadoutItem)(kind, this.loadoutSlot, id),
              sessionLocked = game.hasCheckpoint || game.phase !== 'lobby';
          var state = (_crd && loadoutCard === void 0 ? (_reportPossibleCrUseOfloadoutCard({
            error: Error()
          }), loadoutCard) : loadoutCard)(game.profile, item, sessionLocked);
          var tint = kind === 'equipment' ? '#F4C45B' : '#43DFD8';
          var duplicate = state.equippedSlot >= 0 && !state.active;
          var stroke = state.conflict ? '#E58F91' : state.active ? tint : duplicate ? '#91A9BA' : state.unlocked ? tint : '#596979';
          var face = state.conflict ? color('#8C3948', 58) : state.active ? color(tint, 35) : color('#112237', 238);
          var dim = !state.unlocked || duplicate ? 122 : 255; // Layered cut-corner frame, porcelain edge, dark crystal inset and a large item portrait.

          if (state.active) this.softGlow(x + w * .48, y + h * .52, w * .43, tint, 14);
          this.bevel(x, y - 4, w, h, '#020812', undefined, 15);
          this.bevel(x, y, w, h, face, stroke, state.active ? 15 : 12);
          this.bevel(x + 3, y + 3, w - 6, h - 6, color('#0A1725', 125), stroke, 11);
          this.bevel(x + 10, y + 11, 104, h - 22, color(state.active ? tint : '#12263A', state.active ? 24 : 185), stroke, 10);
          this.line(x + 12, y + 14, x + 12, y + h - 15, color(tint, state.active ? 210 : 75), 2);
          this.polygon(x + 24, y + h - 23, 4, 4, state.conflict ? '#E58F91' : tint, Math.PI / 4);
          this.polygon(x + 101, y + 21, 4, 4, state.conflict ? '#E58F91' : tint, Math.PI / 4);
          this.icon("build-" + id, x + 62, y + h / 2, 78, dim);
          var textX = x + 126,
              textW = w - 139;
          this.text(state.spec.name, textX, y + h - 22, 18, state.active ? tint : state.unlocked ? P.text : P.muted, textW, true, 'left', 22);
          this.text(state.spec.description, textX, y + h - 49, 13, P.muted, textW, false, 'left', 19);
          var category = kind === 'equipment' ? '固定属性 · 不随机' : (_crd && CHARM_GROUPS === void 0 ? (_reportPossibleCrUseOfCHARM_GROUPS({
            error: Error()
          }), CHARM_GROUPS) : CHARM_GROUPS)[(_crd && CHARMS === void 0 ? (_reportPossibleCrUseOfCHARMS({
            error: Error()
          }), CHARMS) : CHARMS)[id].group] + "\u7EC4 \xB7 \u540C\u7EC4\u4E0D\u53EF\u540C\u88C5";
          this.text(category, textX, y + 57, 12, state.unlocked ? tint : '#8997A4', textW, false, 'left', 18);
          this.text("\u7B2C " + state.spec.wave + " \u6CE2\u89E3\u9501", textX, y + 38, 12, state.unlocked ? P.muted : '#9BA8B4', textW, false, 'left', 18);
          var badgeLabel = sessionLocked ? '远征锁定' : state.active ? '已装配' : state.conflict ? '同组互斥' : duplicate ? "\u5DF2\u5728\u69FD " + (state.equippedSlot + 1) : state.unlocked ? "\u88C5\u5165\u69FD " + (this.loadoutSlot + 1) : "\u7B2C " + state.spec.wave + " \u6CE2\u89E3\u9501";
          var badgeTint = sessionLocked ? '#8393A2' : state.active ? tint : state.conflict ? '#E58F91' : duplicate ? '#91A9BA' : state.unlocked ? tint : '#68798A';
          var badgeW = Math.min(textW, Math.max(90, badgeLabel.length * 13 + 18));
          this.ribbon(x + w - 14 - badgeW, y + 8, badgeW, 20, badgeTint, badgeLabel);
          if (!state.unlocked) this.bevel(x + 10, y + 11, 104, h - 22, color('#050B13', 82), '#6A7784', 10);
          this.boxes.push({
            x,
            y,
            w,
            h,
            enabled: state.enabled,
            action: () => this.actions.equip(state.action)
          });
        }

        ribbon(x, y, w, h, tint, label) {
          this.bevel(x, y - 2, w, h, '#030911', undefined, 5);
          this.bevel(x, y, w, h, color(tint, 70), tint, 5);
          this.text(label, x + 2, y + h / 2, w < 48 ? 10 : 11, P.text, w - 4, true, 'center', h + 1);
        }

        hud(game) {
          var _game$run$stock;

          var layout = this.combatControls,
              sx = layout.status.x - 34,
              sy = layout.status.y - 588;
          this.bevel(34 + sx, 588 + sy, 366, 98, color(P.bg, 225), P.line, 12);
          this.text(game.chapter.name, 52 + sx, 663 + sy, 23, P.text, 220, true);
          this.text("\u751F\u547D " + Math.ceil(game.player.hp) + " / " + game.maxHp, 52 + sx, 633 + sy, 17, P.text, 328);
          this.bar(52 + sx, 611 + sy, 328, 8, game.player.hp / game.maxHp, '#70DFC1');
          this.ratioBar(game.ratio, 52 + sx, 583 + sy, 328, true);
          var w = layout.wave;
          this.wavePlaque(w.x, w.y, w.width, w.height);
          var titleSize = w.width < 340 ? 28 : 34;
          this.text("\u7B2C " + game.run.wave + " / " + game.chapter.waves + " \u6CE2", w.x + 48, w.y + 78, titleSize, '#F5DEA2', w.width - 96, true, 'center', 46);

          if (w.width >= 340) {
            this.waveFlourish(w.x + 56, w.y + 79);
            this.waveFlourish(w.x + w.width - 56, w.y + 79);
          }

          var trackWidth = w.width - 106,
              trackX = w.x + 53,
              trackY = w.y + 40;
          this.rect(trackX, trackY, trackWidth, 8, '#2A5869');
          this.line(trackX, trackY, trackX + trackWidth, trackY, color('#5B91A0', 90), 1);
          this.line(trackX + 4, trackY + 7, trackX + trackWidth - 4, trackY + 7, color('#6FADB5', 55), 1);
          this.killProgress.node.setPosition(trackX + trackWidth / 2, trackY + 4, 0);
          this.killProgress.node.getComponent(UITransform).setContentSize(trackWidth, 7);
          this.killProgress.fillRange = (_crd && killFillRange === void 0 ? (_reportPossibleCrUseOfkillFillRange({
            error: Error()
          }), killFillRange) : killFillRange)(game.run.waveKills, game.killQuota);
          this.killProgress.node.active = true;
          var tipX = trackX + trackWidth * this.killProgress.fillRange;
          this.softGlow(tipX, trackY + 4, 10, '#50F2EA', 38);
          this.polygon(tipX, trackY + 4, 5, 4, '#82FFF1', 0);
          this.text(game.run.waveKills + " / " + game.killQuota + " \u51FB\u6740", w.x + 24, w.y + 20, 18, '#ACCAD5', w.width - 48, false, 'center', 28);
          var ready = (_game$run$stock = game.run.stock) == null ? void 0 : _game$run$stock.cards.some(id => {
            if (!id) return false;
            var offer = (_crd && shopOffer === void 0 ? (_reportPossibleCrUseOfshopOffer({
              error: Error()
            }), shopOffer) : shopOffer)(game.run, (_crd && SHOP_ITEMS === void 0 ? (_reportPossibleCrUseOfSHOP_ITEMS({
              error: Error()
            }), SHOP_ITEMS) : SHOP_ITEMS)[id], game.profile);
            return !offer.capped && game.run.money >= offer.price;
          });
          var shopIcon = ready && this.frames.has('combat-shop-ready') ? 'combat-shop-ready' : 'combat-shop';
          this.combatMenuButton(layout.shop, shopIcon, '商店', this.actions.openShop);
          this.combatMenuButton(layout.pause, 'combat-pause', '暂停', this.actions.pause);
          this.chip(34 + sx, 523 + sy, 164, 40, game.run.money + " \u91D1\u5E01", P.gold);
          this.text(game.profile.points + " \u6C38\u4E45\u70B9", 215 + sx, 543 + sy, 16, P.muted, 165);
          var wave = (_crd && waveConfig === void 0 ? (_reportPossibleCrUseOfwaveConfig({
            error: Error()
          }), waveConfig) : waveConfig)(game.run.wave, game.run.chapter);
          this.text("\u9636\u6BB5 " + wave.stage + " \xB7 " + wave.title, 370, layout.bottom + 26, 17, P.muted, 540, false, 'center');
        }

        battleWorld(game, time, joystick) {
          var dx = (_crd && VIEW_CENTER === void 0 ? (_reportPossibleCrUseOfVIEW_CENTER({
            error: Error()
          }), VIEW_CENTER) : VIEW_CENTER).x - game.player.x,
              dy = (_crd && VIEW_CENTER === void 0 ? (_reportPossibleCrUseOfVIEW_CENTER({
            error: Error()
          }), VIEW_CENTER) : VIEW_CENTER).y - game.player.y;
          var shown = Object.create(game);
          shown.player = _extends({}, game.player, _crd && VIEW_CENTER === void 0 ? (_reportPossibleCrUseOfVIEW_CENTER({
            error: Error()
          }), VIEW_CENTER) : VIEW_CENTER);
          shown.enemies = game.enemies.map(e => _extends({}, e, {
            x: e.x + dx,
            y: e.y + dy
          }));
          shown.projectiles = game.projectiles.map(s => _extends({}, s, {
            x: s.x + dx,
            y: s.y + dy
          }));
          shown.effects = game.effects.map(e => _extends({}, e, {
            x: e.x + dx,
            y: e.y + dy
          }));
          shown.numbers = game.numbers.map(n => _extends({}, n, {
            x: n.x + dx,
            y: n.y + dy
          }));
          this.battle(shown, joystick, time);
        }

        battle(game, joystick, time) {
          var _this5 = this;

          if (game.phase === 'battle' && !this.blocking) this.drawAttackGuide(game);

          if (this.preferences.range === 'always' || this.preferences.range === 'auto' && game.waveSeconds < 4) {
            // The fixed combat viewport clips the world overlay under the HUD.
            var g = this.graphics;
            g.strokeColor = color(P.cyan, 85);
            g.lineWidth = 2;
            var started = false;

            for (var i = 0; i <= 128; i++) {
              var a = i * Math.PI / 64,
                  x = game.player.x + Math.cos(a) * 360,
                  y = game.player.y + Math.sin(a) * 360;

              if (x < 34 || x > 1246 || y < 36 || y > 580) {
                started = false;
                continue;
              }

              if (!started) {
                g.moveTo(x, y);
                started = true;
              } else g.lineTo(x, y);
            }

            g.stroke();
          }

          for (var effect of this.preferences.lowEffects ? game.effects.filter(e => e.kind === 'bomb' || e.kind === 'pulse' || e.kind === 'hurt') : game.effects) {
            var progress = 1 - effect.life / effect.duration;
            var col = (_crd && isBlack === void 0 ? (_reportPossibleCrUseOfisBlack({
              error: Error()
            }), isBlack) : isBlack)(effect.ratio) ? color('#AFB6CA', Math.floor(190 * (1 - progress))) : ratioColor(effect.ratio, Math.floor(190 * (1 - progress)));
            var radius = effect.kind === 'bomb' || effect.kind === 'pulse' ? effect.radius * (1 - (1 - progress) ** 3) : effect.radius * progress;
            this.circle(effect.x, effect.y, radius, col, false, effect.kind === 'pulse' ? 6 * (1 - progress) + 1 : 2);

            if (effect.kind === 'bomb' || effect.kind === 'pulse') {
              this.circle(effect.x, effect.y, radius * 0.65, col, false, 3);

              if (effect.kind === 'pulse') {
                this.circle(effect.x, effect.y, radius * .38, color('#FFF4DE', Math.floor(100 * (1 - progress))), false, 1.5);

                for (var _i4 = 0; _i4 < 8; _i4++) {
                  var _a = _i4 * Math.PI / 4 + time * 0.16,
                      inner = radius * .56,
                      outer = radius * .77;

                  this.line(effect.x + Math.cos(_a) * inner, effect.y + Math.sin(_a) * inner, effect.x + Math.cos(_a) * outer, effect.y + Math.sin(_a) * outer, col, 2.5);
                }
              }

              if (effect.kind === 'bomb' && progress < 0.45) {
                for (var _i5 = 0; _i5 < 4; _i5++) {
                  var _a2 = _i5 * Math.PI / 2 + Math.PI / 4 + progress * 0.8,
                      d = radius * .58;

                  this.polygon(effect.x + Math.cos(_a2) * d, effect.y + Math.sin(_a2) * d, 5 * (1 - progress), 4, color('#FFF4DE', Math.floor(170 * (1 - progress))), _a2);
                }
              }

              if (progress < 0.3) this.circle(effect.x, effect.y, 24 * (1 - progress / 0.3), color('#FFF4DE', Math.floor(210 * (1 - progress / 0.3))), true);
            }

            if (effect.kind === 'shot') this.polygon(effect.x, effect.y, 12 * (1 - progress), 4, color('#FFF4DE', Math.floor(220 * (1 - progress))), Math.PI / 4);

            if (effect.kind === 'hurt') {
              this.circle(effect.x, effect.y, 28 + progress * 25, col, false, 4 * (1 - progress) + 1);
            }

            if (effect.kind === 'hit' || effect.kind === 'shatter' || effect.kind === 'bomb') {
              var count = effect.kind === 'hit' ? 6 : 12;

              for (var _i6 = 0; _i6 < count; _i6++) {
                var _a3 = _i6 * Math.PI * 2 / count + 0.3,
                    reach = radius * (0.65 + _i6 % 3 * 0.18);

                var _x = effect.x + Math.cos(_a3) * reach,
                    _y = effect.y + Math.sin(_a3) * reach;

                this.line(_x, _y, _x + Math.cos(_a3) * (8 + 12 * (1 - progress)), _y + Math.sin(_a3) * (8 + 12 * (1 - progress)), col, effect.kind === 'hit' ? 2 : 3);
                if (effect.kind === 'shatter') this.polygon(_x, _y, 4 * (1 - progress) + 1, 3, col, _a3 + progress * 4);
              }

              if (effect.kind === 'hit') this.circle(effect.x, effect.y, 7 * (1 - progress), color('#FFFFFF', Math.floor(220 * (1 - progress))), true);
            }
          }

          var _loop8 = function _loop8() {
            var tint = HEX[enemy.color];

            if (enemy.warning > 0) {
              if (enemy.kind === 'charger' || enemy.kind === 'boss' && enemy.attackStep % 2 === 1) _this5.line(enemy.x, enemy.y, enemy.x + enemy.chargeX * 340, enemy.y + enemy.chargeY * 340, color('#FFD78A', 170), 12);else if (enemy.kind === 'fan' || enemy.kind === 'boss') {
                var angle = enemy.kind === 'boss' ? Math.atan2(enemy.chargeY, enemy.chargeX) : Math.atan2(game.player.y - enemy.y, game.player.x - enemy.x);
                var config = (_crd && waveConfig === void 0 ? (_reportPossibleCrUseOfwaveConfig({
                  error: Error()
                }), waveConfig) : waveConfig)(game.run.wave, game.run.chapter);
                var _count = config.fanCount;
                var spread = config.fanSpread;
                var offsets = enemy.kind === 'boss' ? (_crd && bossVolleyOffsets === void 0 ? (_reportPossibleCrUseOfbossVolleyOffsets({
                  error: Error()
                }), bossVolleyOffsets) : bossVolleyOffsets)(game.run.chapter, game.run.wave, enemy.hp < enemy.maxHp / 2) : Array.from({
                  length: _count
                }, (_, i) => (i - (_count - 1) / 2) * spread);

                for (var offset of offsets) _this5.line(enemy.x, enemy.y, enemy.x + Math.cos(angle + offset) * 180, enemy.y + Math.sin(angle + offset) * 180, color('#FFD78A', 145), 3);
              } else _this5.circle(enemy.x, enemy.y, enemy.radius + 8 + enemy.warning * 12, color(tint, 130), false, 2);
            }

            if (enemy.chargeTime > 0) {
              for (var _i9 = 1; _i9 <= 3; _i9++) _this5.line(enemy.x - enemy.chargeX * _i9 * 12, enemy.y - enemy.chargeY * _i9 * 12, enemy.x - enemy.chargeX * (_i9 * 12 + 10), enemy.y - enemy.chargeY * (_i9 * 12 + 10), color(tint, 130 - _i9 * 30), 8 - _i9 * 2);
            }

            if (enemy.kind === 'boss') {
              _this5.text((_crd && waveConfig === void 0 ? (_reportPossibleCrUseOfwaveConfig({
                error: Error()
              }), waveConfig) : waveConfig)(game.run.wave, game.run.chapter).title + " \xB7 " + (enemy.hp < enemy.maxHp / 2 ? '狂暴阶段' : '守卫阶段') + " \xB7 " + (enemy.warning > 0 ? enemy.attackStep % 2 ? '冲锋预警' : game.run.chapter === 'garden' ? '折射预警' : '扇形预警' : '准备攻击'), 370, 553, 18, P.gold, 540, true, 'center');
            }

            if (enemy.kind === 'fan') _this5.polygon(enemy.x, enemy.y, enemy.radius + 5, 5, color(P.gold, 130), 0, P.gold);
            if (enemy.elite) _this5.circle(enemy.x, enemy.y, enemy.radius + 6, P.gold, false, 2);
            if (enemy.color === 'k') _this5.circle(enemy.x, enemy.y, enemy.radius + 3, color(HEX.k, 150), false, 2);
            if (enemy.immunity) _this5.text((_crd && COLOR_NAMES === void 0 ? (_reportPossibleCrUseOfCOLOR_NAMES({
              error: Error()
            }), COLOR_NAMES) : COLOR_NAMES)[enemy.immunity] + "\u514D\u75AB", enemy.x - 46, enemy.y + enemy.radius + 25, 14, tint, 92, true, 'center');

            _this5.rect(enemy.x - enemy.radius, enemy.y + enemy.radius + 10, enemy.radius * 2, 3, P.line);

            _this5.rect(enemy.x - enemy.radius, enemy.y + enemy.radius + 10, enemy.radius * 2 * Math.max(0, enemy.hp / enemy.maxHp), 3, tint);

            if (enemy.slow.amount > 0) _this5.circle(enemy.x, enemy.y, enemy.radius + 3, '#3A7AE2', false, 1);
          };

          for (var enemy of game.enemies) {
            _loop8();
          }

          for (var shot of game.projectiles) {
            var _shot$pierces;

            var length = Math.hypot(shot.vx, shot.vy) || 1,
                nx = shot.vx / length,
                ny = shot.vy / length;
            var black = (_crd && isBlack === void 0 ? (_reportPossibleCrUseOfisBlack({
              error: Error()
            }), isBlack) : isBlack)(shot.ratio),
                tint = ratioColor(shot.ratio);
            var remaining = (_shot$pierces = shot.pierces) != null ? _shot$pierces : 0;
            var tail = shot.ally ? Math.min(shot.travelled, 24 + remaining * 7) : 18;
            var tx = shot.x - nx * tail,
                ty = shot.y - ny * tail;

            if (shot.ally) {
              var rim = black ? '#E6EDF9' : '#BAC5D8';

              if (tail > 0) {
                this.line(tx, ty, shot.x, shot.y, color(rim, black ? 220 : 110), 7 + remaining);
                this.line(tx, ty, shot.x, shot.y, tint, black ? 6 : 4);
              }

              this.polygon(shot.x, shot.y, 8, 4, tint, Math.atan2(ny, nx), rim);
            } else {
              this.line(tx, ty, shot.x, shot.y, black ? color('#ABB7CE', 190) : ratioColor(shot.ratio, 115), 7);
              this.line(tx + nx * 5, ty + ny * 5, shot.x - nx * 4, shot.y - ny * 4, tint, black ? 4 : 2);
              this.polygon(shot.x, shot.y, 7, 3, tint, Math.atan2(ny, nx), black ? '#ABB7CE' : undefined);
            }
          }

          var playerColor = (_crd && isBlack === void 0 ? (_reportPossibleCrUseOfisBlack({
            error: Error()
          }), isBlack) : isBlack)(game.ratio) ? color('#C7CEDB') : ratioColor(game.ratio);
          this.circle(game.player.x, game.player.y, 29, color((_crd && isBlack === void 0 ? (_reportPossibleCrUseOfisBlack({
            error: Error()
          }), isBlack) : isBlack)(game.ratio) ? '#C7CEDB' : this.toHex((_crd && displayColor === void 0 ? (_reportPossibleCrUseOfdisplayColor({
            error: Error()
          }), displayColor) : displayColor)(game.ratio)), 48), false, 2);
          this.circle(game.player.x, game.player.y, 24, playerColor, false, 2);

          if (!this.preferences.lowEffects && game.player.recoil > 0) {
            var flash = Math.max(0, Math.sin((1 - game.player.recoil / 0.12) * Math.PI)),
                _a4 = game.player.facing,
                mx = game.player.x + Math.cos(_a4) * 31,
                my = game.player.y + Math.sin(_a4) * 31;
            this.circle(mx, my, 8 + flash * 8, ratioColor(game.ratio, Math.floor(100 + 155 * flash)), true);

            var _rim = (_crd && isBlack === void 0 ? (_reportPossibleCrUseOfisBlack({
              error: Error()
            }), isBlack) : isBlack)(game.ratio) ? color(HEX.k, Math.floor(180 * flash)) : ratioColor(game.ratio, Math.floor(180 * flash));

            this.circle(mx, my, 14 + flash * 11, _rim, false, 2 + flash * 2);

            for (var _i7 = -1; _i7 <= 1; _i7++) this.line(mx + Math.cos(_a4) * flash * 4, my + Math.sin(_a4) * flash * 4, mx + Math.cos(_a4 + _i7 * .42) * (13 + flash * 14), my + Math.sin(_a4 + _i7 * .42) * (13 + flash * 14), _rim, 2 + flash * 2);
          }

          for (var number of this.preferences.lowEffects ? [] : game.numbers) {
            var _tint = number.black ? '#D6DAE4' : this.toHex((_crd && displayColor === void 0 ? (_reportPossibleCrUseOfdisplayColor({
              error: Error()
            }), displayColor) : displayColor)(number.ratio));

            this.text(number.amount === 0 ? '免疫' : "" + (number.black ? 'K ' : '') + Math.max(1, Math.round(number.amount)), number.x - 42, number.y, number.black ? 23 : 18, _tint, 84, true, 'center');
          }

          var s = this.combatControls.scale;
          var origin = joystick.active ? joystick.origin : this.combatControls.joystick;
          this.circle(origin.x, origin.y, 66 * s, color('#070F19', 155), true);
          this.circle(origin.x, origin.y, 64 * s, color(P.cyan, joystick.active ? 170 : 100), false, 2 * s);
          this.circle(origin.x, origin.y, 48 * s, color(P.cyan, 35), false, s);

          for (var _i8 = 0; _i8 < 4; _i8++) {
            var _a5 = _i8 * Math.PI / 2;

            this.line(origin.x + Math.cos(_a5) * 53 * s, origin.y + Math.sin(_a5) * 53 * s, origin.x + Math.cos(_a5) * 59 * s, origin.y + Math.sin(_a5) * 59 * s, color(P.cyan, 130), 2 * s);
          }

          var dx = joystick.active ? joystick.current.x - origin.x : 0,
              dy = joystick.active ? joystick.current.y - origin.y : 0;
          var len = Math.hypot(dx, dy),
              factor = len > 40 * s ? 40 * s / len : 1;
          this.polygon(origin.x + dx * factor, origin.y + dy * factor, 26 * s, 6, color('#BFE8DF', 210), Math.PI / 6, P.cyan);
          this.text('拖动移动', origin.x - 65 * s, origin.y - 84 * s, 16 * s, P.muted, 130 * s, false, 'center', 30 * s);
          if (game.run.wave === 1 && game.waveSeconds < 6) this.text('左侧走位 · 右下大按钮普攻 · 上方切换攻击模式', 355, 285, 18, P.cyan, 600, false, 'center');

          if (game.waveSeconds < 4 && game.lastMilestones.length > 0) {
            this.text(game.lastMilestones.join(' · '), 260, 510, 18, P.gold, 760, true, 'center');
          }
        }

        drawAttackGuide(game) {
          var {
            x,
            y,
            attackRange
          } = game.player;
          var angle = game.manualAimAngle;

          if (angle !== null) {
            var dx = Math.cos(angle),
                dy = Math.sin(angle);
            var endX = x + dx * attackRange,
                endY = y + dy * attackRange;
            if (!this.preferences.lowEffects) this.line(x + dx * 29, y + dy * 29, endX, endY, color(ATTACK_ORANGE, 48), 7);
            this.line(x + dx * 29, y + dy * 29, endX, endY, color(ATTACK_ORANGE, 190), 2);
            this.circle(endX, endY, 4, ATTACK_ORANGE, false, 1.5);
          } else if (game.autoAttack) {
            var target = game.basicAttackTarget;
            if (!target) return;

            var _dx = target.x - x,
                _dy = target.y - y,
                distance = Math.hypot(_dx, _dy);

            var end = distance - target.radius;

            for (var from = 29; from < end; from += 15) {
              var to = Math.min(from + 8, end);
              this.line(x + _dx * from / distance, y + _dy * from / distance, x + _dx * to / distance, y + _dy * to / distance, color(ATTACK_CYAN, 165), 2);
            }
          }
        }

        drawAttackButton(game, time) {
          if (game.phase !== 'battle' || this.blocking) return;
          var {
            attack: a
          } = this.combatControls;
          var angle = game.manualAimAngle;
          var held = angle !== null;
          var auto = game.autoAttack && !held;
          var frame = this.frames.get(held ? ATTACK_ART.manualFrame : ATTACK_ART.goldFrame);
          var shard = this.frames.get(ATTACK_ART.shard);

          if (!frame || !shard) {
            this.attackButton.active = false;
            var tint = held ? ATTACK_ORANGE : '#F5C242';
            this.circle(a.x, a.y, a.radius, color('#0A1726', 230), true);
            this.circle(a.x, a.y, a.radius, tint, false, 2);
            if (auto || held) this.circle(a.x, a.y, a.radius * 1.25, auto ? ATTACK_CYAN : tint, false, 2);
            this.polygon(a.x, a.y, a.radius * .33, 4, '#FFF0CF', 0);
            return;
          }

          this.attackButton.active = true;
          this.attackButton.setPosition(a.x, a.y, 0);

          var apply = function apply(sprite, art, size, rotation) {
            if (rotation === void 0) {
              rotation = 0;
            }

            sprite.node.active = !!art;
            if (!art) return;
            sprite.spriteFrame = art;
            sprite.node.getComponent(UITransform).setContentSize(size, size);
            sprite.node.angle = rotation;
          }; // Register all crops to the same source scale (230 px visible base diameter).


          var unit = 2 * a.radius / 230;
          apply(this.attackLayers[0], auto ? this.frames.get(ATTACK_ART.autoOrbit) : undefined, 336 * unit, this.preferences.lowEffects ? 0 : time * 18 % 360);
          apply(this.attackLayers[1], held ? this.frames.get(ATTACK_ART.manualOrbit) : undefined, 336 * unit, held ? angle * 180 / Math.PI - 45 : 0);
          apply(this.attackLayers[2], frame, 256 * unit);
          apply(this.attackLayers[3], shard, 128 * unit);
          this.attackLayers[3].color = color(held ? '#FFD2AC' : '#FFFFFF');
        }

        battleSkills(game, time) {
          var layout = this.combatControls,
              a = layout.attack,
              s = layout.scale;
          this.skillButton(game, 'bomb', layout.bomb.x, layout.bomb.y, HEX.r, '1', time, layout.bomb.radius);
          this.skillButton(game, 'pulse', layout.pulse.x, layout.pulse.y, '#53E6E0', '2', time, layout.pulse.radius);
          this.drawAttackButton(game, time);
          var m = layout.mode,
              tint = game.autoAttack ? '#53F4EB' : '#FFC064';
          var cy = m.y + m.height / 2;

          for (var i = 5; i >= 1; i--) this.roundBox(m.x - i * 2 * s, m.y - i * 2 * s, m.width + i * 4 * s, m.height + i * 4 * s, m.height / 2 + i * 2 * s, color(tint, 3), undefined);

          this.roundBox(m.x, m.y, m.width, m.height, m.height / 2, color('#102C38', 225), tint, 1.5 * s);
          this.roundBox(m.x + 3 * s, m.y + 3 * s, m.width - 6 * s, m.height - 6 * s, m.height / 2 - 3 * s, color(tint, 12), undefined);
          var knobX = game.autoAttack ? m.x + m.width - 26 * s : m.x + 26 * s;
          this.softGlow(knobX, cy, 24 * s, tint, 70);
          this.circle(knobX, cy, 17 * s, color(tint, 210), true);
          this.circle(knobX - 3 * s, cy + 4 * s, 10 * s, color('#D1FFF1', 40), true);
          this.text(game.autoAttack ? '自动开火' : '手动瞄准', m.x + (game.autoAttack ? 10 : 48) * s, cy, 19 * s, tint, 90 * s, false, 'center', 38 * s);
          this.boxes.push({
            x: m.x,
            y: m.y,
            w: m.width,
            h: m.height,
            shape: 'capsule',
            enabled: game.phase === 'battle',
            action: this.actions.toggleAttack
          });

          if (this.skillHint && time < this.skillHint.until && game.phase === 'battle') {
            var hintY = Math.max(m.y + m.height + 14, layout.bomb.y + layout.bomb.radius + 14);
            this.bevel(a.x - 260 * s, hintY, 334 * s, 36 * s, color('#0A1928', 235), '#486474', 8);
            this.text((_crd && SKILLS === void 0 ? (_reportPossibleCrUseOfSKILLS({
              error: Error()
            }), SKILLS) : SKILLS)[this.skillHint.key].name + "\u672A\u89E3\u9501 \xB7 \u8BF7\u5728\u968F\u673A\u5546\u5E97\u8D2D\u4E70", a.x - 254 * s, hintY + 18 * s, 16 * s, P.text, 322 * s, false, 'center', 28 * s);
          }
        }

        skillButton(game, key, x, y, tint, shortcut, time, radius) {
          var level = game.run.skills[key],
              cd = game.cooldowns[key],
              s = this.combatControls.scale;
          var enabled = game.phase === 'battle' && level > 0 && cd <= 0;
          var rim = level === 0 ? '#657D90' : enabled ? '#72CBCB' : '#516B7D';
          if (enabled) this.softGlow(x, y, radius + 8 * s, tint, 20);
          this.circle(x, y - 4 * s, radius + 2 * s, '#030C16', true);
          this.discGradient(x, y, radius, rim, '#283E51');
          this.circle(x, y, radius - 4 * s, '#152739', true);
          this.circle(x, y, radius - 7 * s, color(rim, 190), false, 1.5 * s);
          this.discGradient(x, y, radius - 10 * s, '#243546', '#101E30');
          this.arcStroke(x, y, radius - 2 * s, 0.5, 2.65, color('#A3BDCD', 100), 1.2 * s);
          if (key === 'pulse') this.pulseGlyph(x, y + 7 * s, level === 0 ? '#6AAFB3' : cd > 0 ? '#52868E' : '#89EFE5', s);else this.icon(key, x, y + 7 * s, radius * 1.13, level === 0 ? 130 : cd > 0 ? 100 : 255);

          if (cd > 0) {
            var g = this.graphics;
            g.moveTo(x, y);
            g.arc(x, y, radius - 4 * s, Math.PI / 2, Math.PI / 2 + Math.PI * 2 * cd / game.skillCooldowns[key], false);
            g.close();
            g.fillColor = color(P.bg, 185);
            g.fill();
          }

          if (cd > 0) this.text(cd.toFixed(1) + "s", x - radius, y + 5 * s, 20 * s, P.text, radius * 2, true, 'center', 38 * s);
          this.text((_crd && SKILLS === void 0 ? (_reportPossibleCrUseOfSKILLS({
            error: Error()
          }), SKILLS) : SKILLS)[key].name, x - radius, y - 22 * s, 17 * s, level === 0 ? '#C2D0D9' : '#E8EEE9', radius * 2, false, 'center', 26 * s);
          if (level === 0) this.lockBadge(x + radius - 6 * s, y - radius + 9 * s);
          this.boxes.push({
            x: x - radius,
            y: y - radius,
            w: radius * 2,
            h: radius * 2,
            shape: 'circle',
            enabled: game.phase === 'battle' && (level === 0 || enabled),
            action: () => {
              if (level === 0) this.skillHint = {
                key,
                until: time + 2
              };else this.actions.skill(key);
            }
          });
        }

        lockBadge(x, y) {
          this.circle(x, y - 1, 11, '#07131F', true);
          this.discGradient(x, y, 10, '#74899A', '#384E61');
          this.circle(x, y, 8, '#16293A', true);
          var g = this.graphics;
          g.arc(x, y + 2, 3.4, 0, Math.PI, false);
          g.strokeColor = color('#BCCBD5');
          g.lineWidth = 2;
          g.stroke();
          this.roundBox(x - 4.5, y - 5, 9, 7, 1.5, '#BCCBD5');
          this.circle(x, y - 1, 1.2, '#23384A', true);
          this.line(x, y - 1, x, y - 3, '#23384A', 1.2);
        }

        shop(game) {
          this.overlay();
          this.panel(138, 145, 1004, 462, P.cyan);
          this.text('局内商店 · 随机补给', 174, 564, 30, P.text, 530, true);
          this.text("\u7B2C " + game.run.wave + "/" + game.chapter.waves + " \u6CE2 \xB7 " + game.run.money + " \u91D1\u5E01", 715, 564, 21, P.gold, 380, false, 'right');

          if (game.run.stock) {
            game.run.stock.cards.forEach((id, i) => {
              var x = 174 + i * 310,
                  y = 274;

              if (!id) {
                this.card(x, y, 292, 224, P.line);
                this.text('✓', x + 20, y + 150, 36, P.muted, 250, true, 'center');
                this.text('本波已购买', x + 20, y + 98, 23, P.muted, 250, true, 'center');
                this.text('刷新后可更换货架', x + 20, y + 57, 16, P.muted, 250, false, 'center');
                return;
              }

              var item = (_crd && SHOP_ITEMS === void 0 ? (_reportPossibleCrUseOfSHOP_ITEMS({
                error: Error()
              }), SHOP_ITEMS) : SHOP_ITEMS)[id],
                  offer = (_crd && shopOffer === void 0 ? (_reportPossibleCrUseOfshopOffer({
                error: Error()
              }), shopOffer) : shopOffer)(game.run, item, game.profile);
              var tint = item.kind === 'skill' ? HEX[item.skill === 'bomb' ? 'r' : 'g'] : HEX[item.color];
              var title = item.kind === 'attribute' ? (_crd && COLOR_NAMES === void 0 ? (_reportPossibleCrUseOfCOLOR_NAMES({
                error: Error()
              }), COLOR_NAMES) : COLOR_NAMES)[item.color] + "\u8272\u5C5E\u6027" : item.kind === 'resistance' ? (_crd && COLOR_NAMES === void 0 ? (_reportPossibleCrUseOfCOLOR_NAMES({
                error: Error()
              }), COLOR_NAMES) : COLOR_NAMES)[item.color] + "\u8272\u6297\u6027" : (_crd && SKILLS === void 0 ? (_reportPossibleCrUseOfSKILLS({
                error: Error()
              }), SKILLS) : SKILLS)[item.skill].name + " \xB7 \u6838\u5FC3\u6280\u80FD";
              var level = item.kind === 'attribute' ? game.run.attributes[item.color] : item.kind === 'resistance' ? game.run.resistanceLevels[item.color] : game.run.skills[item.skill];
              this.card(x, y, 292, 224, tint);
              this.icon(item.kind === 'skill' ? item.skill : item.color, x + 40, y + 181, 42);
              this.text(title, x + 72, y + 181, 22, tint, 200, true);
              this.text("\u672C\u5C40 Lv." + level + "  \u2192  Lv." + (level + 1), x + 20, y + 128, 19, P.text, 250);
              this.text(item.kind === 'skill' ? '永久强化仅在当局抽到后生效' : item.kind === 'attribute' ? '伤害 +3% · 改变三色占比' : '抗性 +25 · 减少对应颜色伤害', x + 20, y + 93, 16, P.muted, 250);
              this.button(x + 16, y + 17, 260, 48, offer.capped ? '已满级' : game.run.money < offer.price ? "\u91D1\u5E01\u4E0D\u8DB3 / \u9700 " + offer.price : "\u8D2D\u4E70 / " + offer.price + " \u91D1\u5E01", () => this.actions.buy(i), tint, !offer.capped && game.run.money >= offer.price);
            });
          }

          var stock = game.run.stock;
          var price = stock ? (_crd && refreshPrice === void 0 ? (_reportPossibleCrUseOfrefreshPrice({
            error: Error()
          }), refreshPrice) : refreshPrice)(stock) : 0;
          this.text('每波更换商品。本波再次打开时保留当前货架。', 175, 244, 17, P.muted, 700);
          this.button(174, 170, 290, 49, "\u5237\u65B0\u5546\u54C1 / " + price + " \u91D1\u5E01", this.actions.refreshShop, P.gold, game.canRefreshShop);
          this.button(478, 170, 290, 49, '继续战斗', this.actions.closeShop, P.gold, true, true);
          this.button(782, 170, 324, 49, game.canRebirth ? "\u8F6C\u751F +" + game.run.completed + " \u70B9" : '完成 5 波可转生', () => {
            this.confirmRebirth = true;
          }, P.line, game.canRebirth);
        }

        paused(game) {
          this.overlay();
          this.panel(382, 169, 516, 382, P.cyan);
          this.text('已暂停', 420, 498, 36, P.text, 440, true, 'center');
          this.text("\u7B2C " + game.run.wave + "/" + game.chapter.waves + " \u6CE2 \xB7 \u53EF\u4ECE\u6700\u8FD1\u7684\u68C0\u67E5\u70B9\u6062\u590D", 422, 438, 18, P.muted, 436, false, 'center');
          this.button(422, 345, 436, 60, '继续战斗', this.actions.resume, P.gold, true, true);
          this.button(422, 290, 210, 45, '返回大厅', this.actions.home, P.line);
          this.button(648, 290, 210, 45, game.canRebirth ? "\u8F6C\u751F +" + game.run.completed + " \u70B9" : '完成 5 波可转生', () => {
            this.confirmRebirth = true;
          }, P.gold, game.canRebirth);
          this.button(422, 235, 210, 45, '玩法说明', () => {
            this.help = true;
          }, P.line);
          this.button(648, 235, 210, 45, '放弃试炼', () => {
            this.confirmAbandon = true;
          }, P.line);
          this.button(422, 180, 436, 45, '声音 / 显示设置', () => {
            this.settingsOpen = true;
          }, P.line);
        }

        result(game) {
          var win = game.phase === 'victory';
          this.backdrop(0);
          this.panel(270, 73, 740, 550, win ? P.gold : HEX.r);
          this.orbit(640, 466, 86, 0);
          this.icon(win ? 'point' : 'k', 640, 466, 100);
          this.text(win ? (_crd && CHAPTERS === void 0 ? (_reportPossibleCrUseOfCHAPTERS({
            error: Error()
          }), CHAPTERS) : CHAPTERS)[game.lastChapter].name + " \xB7 \u5DF2\u8D2F\u7A7F" : '本次试炼结束', 310, 327, 36, P.text, 660, true, 'center');
          this.text(win ? "\u5B8C\u6210 " + (_crd && CHAPTERS === void 0 ? (_reportPossibleCrUseOfCHAPTERS({
            error: Error()
          }), CHAPTERS) : CHAPTERS)[game.lastChapter].waves + " \u6CE2 \xB7 \u5DF2\u7ED3\u7B97 " + game.lastReward + " \u6C38\u4E45\u5C5E\u6027\u70B9" : '死亡结算 0 点 · 已有永久成长全部保留', 310, 265, 23, win ? P.gold : P.muted, 660, false, 'center');
          this.text(win ? "\u542B\u8FDC\u5F81\u9996\u901A\u5956\u52B1 " + game.lastFirstClearBonus + " \u70B9 \xB7 \u91CD\u590D\u901A\u5173\u6BCF\u6B21 " + (_crd && CHAPTERS === void 0 ? (_reportPossibleCrUseOfCHAPTERS({
            error: Error()
          }), CHAPTERS) : CHAPTERS)[game.lastChapter].waves + " \u70B9" : '已领取的里程碑、装备解锁与天赋全部保留。', 310, 212, 18, P.muted, 660, false, 'center');
          this.button(362, 97, 266, 70, '永久成长', () => {
            this.actions.home();
            this.growthOpen = true;
          }, P.gold, true, true);
          this.button(650, 97, 266, 70, '再试一次', this.actions.start, P.line);
        }

        settingsModal(audioStatus) {
          this.overlay();
          this.panel(250, 105, 780, 530, P.cyan);
          this.text('声音与显示', 290, 590, 30, P.text, 640, true);
          ['music', 'effects'].forEach((key, i) => {
            var y = 505 - i * 80;
            this.text((key === 'music' ? '音乐' : '音效') + "  " + Math.round(this.preferences[key] * 100) + "%", 290, y, 22, P.text, 225);
            [0, 0.25, 0.5, 0.75, 1].forEach((value, j) => this.button(510 + j * 92, y - 22, 82, 42, value === 0 ? '关闭' : value * 100 + "%", () => this.actions.settings({
              [key]: value
            }), P.cyan, true, this.preferences[key] === value));
          });
          this.text('攻击范围', 290, 345, 22, P.text, 200);
          ['auto', 'always', 'off'].forEach((range, i) => this.button(510 + i * 150, 325, 138, 44, ['开场显示', '始终显示', '关闭'][i], () => this.actions.settings({
            range
          }), P.cyan, true, this.preferences.range === range));
          this.button(290, 245, 310, 48, this.preferences.lowEffects ? '低特效：已开启' : '低特效：关闭', () => this.actions.settings({
            lowEffects: !this.preferences.lowEffects
          }), P.line);
          this.button(620, 245, 350, 48, '试听音效', this.actions.previewSound, P.gold);
          this.text('音频诊断', 290, 213, 16, P.muted, 116);
          if (audioStatus) this.text(audioStatus, 412, 213, 14, audioStatus.startsWith('音频正常') || audioStatus.startsWith('音频已激活') || audioStatus.startsWith('音频资源已就绪') ? P.cyan : P.gold, 558, false, 'left', 24);
          this.button(290, 135, 310, 50, '重看新手引导', () => {
            this.settingsOpen = false;
            this.tutorialPage = 0;
            this.tutorial = true;
          }, P.line);
          this.button(620, 135, 350, 50, '返回', () => {
            this.settingsOpen = false;
          }, P.gold, true, true);
        }

        tutorialModal() {
          var pages = [['移动与普攻', '左侧拖动摇杆；默认自动接敌与开火，移动优先。\n右下普攻点按单发、长按连射，拖动可改变射击方向。\n上方切换自动 / 手动；自动模式下松手恢复索敌。'], ['危险与战技', '金色方向线表示危险：及时横向离开。\n右上角商店可随时暂停战斗，从随机货架选购，或用金币刷新。\n当局抽到炸弹或波，才能使用右侧技能按钮。'], ['成长与检查点', '完成击杀配额自动前进，并回复最多 15% 生命。\n第 15 波仅为试炼节点；两章均以 70 波结束远征。\n过 5 波可在暂停页转生；死亡不结算本局点数。']];
          var page = pages[this.tutorialPage];
          this.overlay();
          this.panel(260, 170, 760, 380, P.gold);
          this.text("\u65B0\u624B\u5F15\u5BFC " + (this.tutorialPage + 1) + " / 3 \xB7 " + page[0], 300, 495, 30, P.gold, 680, true);
          this.text(page[1], 300, 379, 23, P.text, 680, false, 'left', 145);
          this.button(300, 202, 245, 52, '跳过', () => this.finishTutorial(), P.line);
          this.button(565, 202, 415, 52, this.tutorialPage === 2 ? '开始体验' : '下一步', () => {
            if (this.tutorialPage === 2) this.finishTutorial();else this.tutorialPage++;
          }, P.gold, true, true);
        }

        storageStatus(storage) {
          if (!storage.text) return; // Reserve the error strip rather than drawing it on top of skill/control captions.

          for (var i = 0; i < this.used; i++) if (this.labels[i].node.position.y < 49) this.labels[i].node.active = false;

          this.rect(0, 0, 1280, 38, '#392D1E');
          this.text(storage.text, 16, 19, 14, P.gold, 1010);
          if (storage.canRecover) this.button(1048, 1, 216, 28, '恢复上一份备份', () => {
            this.confirmRecover = true;
          }, P.gold);else if (storage.failed && storage.writable) this.button(1120, 1, 144, 28, '重试保存', this.actions.retrySave, P.gold);
        }

        helpModal() {
          this.overlay();
          this.panel(236, 116, 808, 510, P.gold);
          this.text('用颜色理解战场', 270, 577, 32, P.text, 730, true);
          var rows = [['R / 红', '弹色对应属性配比，按色结算抗性；标记免疫的精英完全挡住该色。', HEX.r], ['G / 绿', '按玩家绿占比提升普攻频率，不影响技能冷却。', HEX.g], ['B / 蓝', '命中减目标攻速 2 秒；取最高并刷新，不降低移动速度。', HEX.b], ['K / 黑', '仅 1:1:1 变黑、走黑抗；越接近等比，能穿过的敌人越多。', HEX.k]];
          rows.forEach((row, i) => {
            this.text(row[0], 270, 505 - i * 56, 21, row[2], 105, true);
            this.text(row[1], 391, 505 - i * 56, 18, P.text, 615);
          });
          this.text('左摇杆移动 · 右下普攻点按 / 长按 / 拖动瞄准\n松手恢复所选模式；普攻射程 360，蓝色只降低攻速\n桌面：WASD / 方向键移动，空格普攻，1 / 2 技能，Esc 暂停\n连续七十波 · 第 5 波后可在暂停页转生 · 死亡不结本局点数', 270, 259, 17, P.muted, 730, false, 'left', 110);
          this.button(774, 137, 234, 53, '明白了', () => {
            this.help = false;
          }, P.cyan, true, true);
        }

        abandonModal() {
          this.overlay();
          this.panel(362, 231, 556, 270, HEX.r);
          this.text('放弃这次试炼？', 396, 449, 31, P.text, 488, true, 'center');
          this.text('本局钱和临时成长会清空，不获得属性点。\n已有永久属性点不会损失。', 396, 376, 20, P.muted, 488, false, 'center', 70);
          this.button(396, 257, 235, 60, '继续试炼', () => {
            this.confirmAbandon = false;
          }, P.cyan);
          this.button(649, 257, 235, 60, '确认放弃', () => {
            this.confirmAbandon = false;
            this.actions.abandon();
          }, HEX.r);
        }

        rebirthModal(game) {
          this.overlay();
          this.panel(342, 204, 596, 320, P.gold);
          this.text('结 算 转 生', 378, 474, 30, P.gold, 524, true, 'center');
          this.text("\u5DF2\u5B8C\u6210 " + game.run.completed + " \u6CE2 \u2192 +" + game.run.completed + " \u6C38\u4E45\u70B9", 378, 411, 24, P.text, 524, true, 'center');
          this.text('本局金币、临时成长与技能将清空。\n已领取的试炼首通和里程碑奖励不会重复发放。', 378, 354, 18, P.muted, 524, false, 'center', 66);
          this.button(378, 230, 248, 56, '继续远征', () => {
            this.confirmRebirth = false;
          }, P.line);
          this.button(644, 230, 258, 56, '确认转生', () => {
            this.confirmRebirth = false;
            this.actions.rebirth();
          }, P.gold, game.canRebirth, true);
        }

        resetModal(game) {
          this.overlay();
          this.panel(342, 204, 596, 320, P.gold);
          this.text('重置天赋？', 378, 474, 30, P.text, 524, true, 'center');
          this.text("\u82B1\u8D39 " + (_crd && TALENT_RESET_COST === void 0 ? (_reportPossibleCrUseOfTALENT_RESET_COST({
            error: Error()
          }), TALENT_RESET_COST) : TALENT_RESET_COST) + " \u6C38\u4E45\u70B9\uFF0C\u9000\u8FD8\u5168\u90E8\u5DF2\u5B66\u5929\u8D4B\u70B9\u3002\n\u88C5\u5907\u3001\u7B26\u5492\u4E0E\u6C38\u4E45\u5C5E\u6027\u4E0D\u53D7\u5F71\u54CD\u3002", 378, 386, 21, P.muted, 524, false, 'center', 80);
          this.button(378, 230, 248, 56, '保留天赋', () => {
            this.confirmReset = false;
          }, P.line);
          this.button(644, 230, 258, 56, '确认重置', () => {
            this.confirmReset = false;
            this.actions.resetTalents();
          }, P.gold, !game.hasCheckpoint && game.profile.points >= (_crd && TALENT_RESET_COST === void 0 ? (_reportPossibleCrUseOfTALENT_RESET_COST({
            error: Error()
          }), TALENT_RESET_COST) : TALENT_RESET_COST), true);
        }

        recoverModal() {
          this.overlay();
          this.panel(342, 204, 596, 320, P.gold);
          this.text('恢复上一份备份？', 378, 474, 30, P.text, 524, true, 'center');
          this.text('仅在备份有效时替换当前本地记录。\n确认前请保留当前异常存档，不会清空进度。', 378, 386, 21, P.muted, 524, false, 'center', 80);
          this.button(378, 230, 248, 56, '取消', () => {
            this.confirmRecover = false;
          }, P.line);
          this.button(644, 230, 258, 56, '确认恢复', () => {
            this.confirmRecover = false;
            this.actions.recover();
          }, P.gold, true, true);
        }

        overlay() {
          // Graphics share one layer, so hide/reuse all earlier labels when a modal covers it.
          this.used = 0;
          this.iconUsed = 0;
          this.killProgress.node.active = false;
          this.skillHint = null;
          var v = this.combatControls.viewport;
          this.rect(Math.min(-this.sideSpace - 30, v.left), Math.min(0, v.bottom), Math.max(1340 + this.sideSpace * 2, v.right - v.left + 60), Math.max(720, v.top) - Math.min(0, v.bottom), color('#04050A', 225));
          this.boxes = [];
        }

        tabs(x, y, width, selected, choose) {
          var tabs = [['attribute', '晶核'], ['skill', '战技'], ['resistance', '抗性']];
          tabs.forEach((_ref, i) => {
            var [tab, title] = _ref;
            var left = x + i * width / 3,
                w = width / 3 - 8,
                active = tab === selected;
            if (active) this.bevel(left, y, w, 44, '#244252', P.gold, 9);else this.line(left + 16, y + 2, left + w - 16, y + 2, P.line, 1);
            this.text(title, left + 8, y + 23, 21, active ? P.gold : P.muted, w - 16, true, 'center');
            if (active) this.polygon(left + w / 2, y - 3, 5, 4, P.gold, 0);
            this.boxes.push({
              x: left,
              y,
              w,
              h: 44,
              enabled: true,
              action: () => choose(tab)
            });
          });
        }

        ratioBar(ratio, x, y, width, compact) {
          if (compact === void 0) {
            compact = false;
          }

          var at = x;

          for (var c of _crd && COLORS === void 0 ? (_reportPossibleCrUseOfCOLORS({
            error: Error()
          }), COLORS) : COLORS) {
            if (ratio[c] > 0) this.rect(at, y, width * ratio[c], 5, HEX[c]);
            at += width * ratio[c];
          }

          var black = (_crd && isBlack === void 0 ? (_reportPossibleCrUseOfisBlack({
            error: Error()
          }), isBlack) : isBlack)(ratio),
              targets = 1 + (_crd && projectilePierceCount === void 0 ? (_reportPossibleCrUseOfprojectilePierceCount({
            error: Error()
          }), projectilePierceCount) : projectilePierceCount)(ratio);

          if (black) {
            this.rect(x + width - 17, y - 25, 18, 15, HEX.k);
          }

          this.rect(x + width - 16, y - 24, 16, 13, ratioColor(ratio));
          var detail = "R" + Math.round(ratio.r * 100) + "% G" + Math.round(ratio.g * 100) + "% B" + Math.round(ratio.b * 100) + "%";
          this.text(detail + " \xB7 " + (black ? '黑化' : '未黑化') + " \xB7 " + targets + "\u76EE\u6807", x, y - 17, compact ? 14 : 16, black ? P.text : P.muted, width - 23);
        }

        card(x, y, w, h, tint) {
          this.bevel(x, y - 4, w, h, '#02070C', undefined, 13);
          this.bevel(x, y, w, h, '#142537', '#375266', 13);
          this.bevel(x + 4, y + h - 66, w - 8, 62, color(tint, 22), undefined, 10);
          this.line(x + 15, y + h - 2, x + w - 15, y + h - 2, color(tint, 180), 2);
          this.line(x + 12, y + 62, x + 12, y + h - 18, color(tint, 65), 2);
          if (h > 260) this.polygon(x + w / 2, y + h - 67, 7, 4, tint, 0);

          for (var i = 0; i < 3; i++) this.line(x + w - 30 + i * 6, y + 65, x + w - 25 + i * 6, y + 73, color(tint, 100), 2);
        }

        systemButton(kind, x, y, size, label, action) {
          var glyph = "system-" + kind;

          if (!this.frames.has('system-frame') || !this.frames.has(glyph)) {
            this.button(x, y, size, size, label, action, P.line, true, false, 17);
            return;
          }

          var cx = x + size / 2,
              cy = y + size / 2;
          this.icon('system-frame', cx, cy, size);
          this.icon(glyph, cx, cy, size * 0.78);
          this.boxes.push({
            x,
            y,
            w: size,
            h: size,
            enabled: true,
            action
          });
        }

        combatMenuButton(_ref2, icon, label, action) {
          var {
            x,
            y,
            width: w,
            height: h
          } = _ref2;

          if (!this.frames.has(icon)) {
            this.button(x, y, w, h, label, action, P.line, true, false, 17);
            return;
          }

          this.picture(icon, x + w / 2, y + h / 2, w, h);
          this.boxes.push({
            x,
            y,
            w,
            h,
            action,
            enabled: true
          });
        }

        expeditionButton(x, y, w, h, title, time) {
          this.expeditionFrame(x, y, w, h, time);
          if (this.frames.has('expedition-face')) this.picture('expedition-face', x + w / 2, y + h / 2, w, h);else this.bevel(x, y, w, h, '#D5A04E', '#F9DD86', 11);
          this.text(title, x + w * .07, y + h / 2, 27, '#4B2E12', w * .74, true, 'center', h - 6);
          this.boxes.push({
            x,
            y,
            w,
            h,
            action: this.actions.start,
            enabled: true
          });
        }

        expeditionFrame(x, y, w, h, time) {
          this.bevel(x - 4, y - 5, w + 8, h + 10, '#3B3128', '#827753', 13);
          var g = this.graphics,
              cut = 15;

          var trace = (left, bottom, right, top) => {
            g.moveTo(left + cut, bottom);
            g.lineTo(right - cut, bottom);
            g.lineTo(right, bottom + cut);
            g.lineTo(right, top - cut);
            g.lineTo(right - cut, top);
            g.lineTo(left + cut, top);
            g.lineTo(left, top - cut);
            g.lineTo(left, bottom + cut);
            g.close();
          };

          var rim = '#54EEE4';
          var low = this.preferences.lowEffects;
          var pulse = low ? 1 : .97 + .03 * Math.cos(time * 2.1);

          for (var [weight, alpha] of low ? [[1.2, 67]] : [[12, 10], [5, 24], [1.2, 67]]) {
            trace(x - 6, y - 7, x + w + 6, y + h + 6);
            g.strokeColor = color(rim, Math.round(alpha * pulse));
            g.lineWidth = weight;
            g.stroke();
          } // Brighter diagonal brackets frame the four corners without tinting the gold face.


          var _loop9 = function _loop9(side) {
            var _loop10 = function _loop10(vertical) {
              var edge = side < 0 ? x - 6 : x + w + 6,
                  tip = vertical < 0 ? y - 7 : y + h + 6;

              var bracket = () => {
                g.moveTo(edge, tip - vertical * 27);
                g.lineTo(edge, tip - vertical * cut);
                g.lineTo(edge - side * cut, tip);
                g.lineTo(edge - side * 32, tip);
              };

              if (!low) {
                bracket();
                g.strokeColor = color(rim, Math.round(73 * pulse));
                g.lineWidth = 8;
                g.stroke();
              }

              bracket();
              g.strokeColor = color('#5AE9E5', Math.round(251 * pulse));
              g.lineWidth = 2.8;
              g.stroke();
            };

            for (var vertical of [-1, 1]) {
              _loop10(vertical);
            }
          };

          for (var side of [-1, 1]) {
            _loop9(side);
          }

          for (var edge of [x - 6, x + w + 6]) {
            if (!low) this.line(edge, y + 14, edge, y + h - 14, color(rim, 62), 8);
            this.line(edge, y + 14, edge, y + h - 14, color('#58ECE8', 244), 3.2);
          }
        }

        button(x, y, w, h, title, action, tint, enabled, selected, fontSize) {
          if (enabled === void 0) {
            enabled = true;
          }

          if (selected === void 0) {
            selected = false;
          }

          if (fontSize === void 0) {
            fontSize = 20;
          }

          var primary = selected && tint === P.gold && h >= 48 && w >= 200;
          this.bevel(x, y - 4, w, h, '#02070C', undefined, Math.min(13, h / 4));
          this.bevel(x, y, w, h, enabled ? primary ? '#D4AA62' : selected ? '#244654' : '#162B3C' : '#12202C', enabled ? primary ? '#FFE9AA' : selected ? tint : '#426277' : '#304552', Math.min(13, h / 4));

          if (enabled) {
            this.line(x + 14, y + h - 5, x + w - 14, y + h - 5, color(primary ? '#FFF1C8' : tint, primary ? 210 : 95), 2);
          }

          if (primary) {
            this.bevel(x + 5, y + 5, w - 10, h / 2 - 5, '#BF914E', undefined, 5);
            this.polygon(x + 27, y + h / 2, 8, 3, '#45331D', 0);
            this.polygon(x + w - 27, y + h / 2, 8, 3, '#45331D', 0);
          }

          this.text(title, x + (primary ? 38 : 8), y + h / 2, primary ? 27 : title.includes('\n') ? 18 : fontSize, enabled ? primary ? '#231E16' : selected ? P.text : tint === P.line ? P.text : tint : '#718593', w - (primary ? 76 : 16), true, 'center', h - 6);
          this.boxes.push({
            x,
            y,
            w,
            h,
            action,
            enabled
          });
        }

        destroy() {
          var _this$pedestalMotion;

          this.destroyed = true;
          (_this$pedestalMotion = this.pedestalMotion) == null || _this$pedestalMotion.stop();
          this.killProgressFrame.destroy();

          for (var frame of this.frames.values()) frame.destroy();
        }

        icon(name, x, y, size, alpha) {
          if (alpha === void 0) {
            alpha = 255;
          }

          var frame = this.frames.get(name);
          if (!frame) return;
          var sprite = this.icons[this.iconUsed++];

          if (!sprite) {
            var n = new Node('Icon');
            n.layer = Layers.Enum.UI_2D;
            this.iconLayer.addChild(n);
            sprite = n.addComponent(Sprite);
            sprite.sizeMode = Sprite.SizeMode.CUSTOM;
            this.icons.push(sprite);
          }

          sprite.node.active = true;
          sprite.spriteFrame = frame;
          sprite.color = new Color(255, 255, 255, alpha);
          sprite.node.setPosition(x, y, 0);
          sprite.node.getComponent(UITransform).setContentSize(size, size);
        }

        text(value, x, y, size, tint, width, bold, align, height) {
          if (bold === void 0) {
            bold = false;
          }

          if (align === void 0) {
            align = 'left';
          }

          if (height === void 0) {
            height = 38;
          }

          var label = this.labels[this.used];

          if (!label) {
            var node = new Node('Text');
            node.layer = Layers.Enum.UI_2D;
            this.textLayer.addChild(node);
            node.addComponent(UITransform);
            label = node.addComponent(Label);
            label.fontFamily = 'Arial';
            label.useSystemFont = true;
            label.cacheMode = Label.CacheMode.NONE;
            label.overflow = Label.Overflow.SHRINK;
            label.enableWrapText = false;
            this.labels.push(label);
          }

          this.used++;
          label.node.active = true;
          label.node.setPosition(x + width / 2, y, 0);
          label.node.getComponent(UITransform).setContentSize(width, value.includes('\n') ? Math.max(height, value.split('\n').length * (size + 8) + 4) : Math.max(height, size + 10));
          if (label.string !== value) label.string = value;
          label.fontSize = size;
          label.lineHeight = size + 8;
          label.isBold = bold;
          label.color = color(tint);
          label.horizontalAlign = align === 'left' ? Label.HorizontalAlign.LEFT : align === 'right' ? Label.HorizontalAlign.RIGHT : Label.HorizontalAlign.CENTER;
          label.verticalAlign = Label.VerticalAlign.CENTER;
        }

        picture(name, x, y, width, height) {
          this.icon(name, x, y, width);
          if (this.frames.has(name)) this.icons[this.iconUsed - 1].node.getComponent(UITransform).setContentSize(width, height);
        }
        /** HUD-only primitives: do not alter the shared components used by protected panels. */


        roundBox(x, y, w, h, r, fill, stroke, width) {
          if (width === void 0) {
            width = 1;
          }

          var g = this.graphics;
          g.roundRect(x, y, w, h, r);
          g.fillColor = typeof fill === 'string' ? color(fill) : fill;
          g.fill();

          if (stroke) {
            g.roundRect(x, y, w, h, r);
            g.strokeColor = color(stroke);
            g.lineWidth = width;
            g.stroke();
          }
        }

        softGlow(x, y, radius, tint, alpha) {
          for (var i = 10; i >= 1; i--) this.circle(x, y, radius * (.55 + .45 * i / 10), color(tint, Math.round(alpha * (11 - i) / 50)), true);
        }

        discGradient(x, y, radius, top, bottom) {
          var a = color(bottom),
              b = color(top),
              g = this.graphics,
              steps = 64;

          for (var i = 0; i < steps; i++) {
            var lo = -radius + 2 * radius * i / steps,
                hi = -radius + 2 * radius * (i + 1) / steps;
            var l = Math.sqrt(Math.max(0, radius * radius - lo * lo)),
                h = Math.sqrt(Math.max(0, radius * radius - hi * hi)),
                t = (i + .5) / steps;
            g.moveTo(x - l, y + lo);
            g.lineTo(x + l, y + lo);
            g.lineTo(x + h, y + hi);
            g.lineTo(x - h, y + hi);
            g.close();
            g.fillColor = new Color(Math.round(a.r + (b.r - a.r) * t), Math.round(a.g + (b.g - a.g) * t), Math.round(a.b + (b.b - a.b) * t));
            g.fill();
          }
        }

        arcStroke(x, y, r, start, end, tint, width) {
          var g = this.graphics;
          g.arc(x, y, r, start, end, false);
          g.strokeColor = typeof tint === 'string' ? color(tint) : tint;
          g.lineWidth = width;
          g.stroke();
        }

        pulseGlyph(x, y, tint, s) {
          if (s === void 0) {
            s = 1;
          }

          this.circle(x, y, 4.5 * s, tint, false, 1.8 * s);
          this.circle(x, y, 9.5 * s, tint, false, 1.8 * s);

          for (var radius of [14.5 * s, 19 * s]) for (var _start of [.15, Math.PI + .15]) {
            this.arcStroke(x, y, radius, _start, _start + Math.PI - .45, color(tint, 40), 5 * s);
            this.arcStroke(x, y, radius, _start, _start + Math.PI - .45, tint, 1.8 * s);
          }
        }

        boltGlyph(x, y, tint) {
          var g = this.graphics;
          g.moveTo(x + 2, y + 8);
          g.lineTo(x - 5, y - 1);
          g.lineTo(x - 1, y - 1);
          g.lineTo(x - 3, y - 8);
          g.lineTo(x + 5, y + 2);
          g.lineTo(x + 1, y + 2);
          g.close();
          g.fillColor = color(tint);
          g.fill();
        }

        wavePlaque(x, y, w, h) {
          var g = this.graphics;

          var path = function path(pad, dy) {
            if (pad === void 0) {
              pad = 0;
            }

            if (dy === void 0) {
              dy = 0;
            }

            g.moveTo(x + 52 + pad, y + pad + dy);
            g.lineTo(x + w - 52 - pad, y + pad + dy);
            g.lineTo(x + w - pad, y + h - 24 + dy);
            g.lineTo(x + w - 16 - pad, y + h - pad + dy);
            g.lineTo(x + 16 + pad, y + h - pad + dy);
            g.lineTo(x + pad, y + h - 24 + dy);
            g.close();
          };

          path(0, -3);
          g.fillColor = color('#020B13', 120);
          g.fill();
          var steps = 24,
              a = color('#173344'),
              b = color('#203F50');

          var inset = v => v < h - 24 ? 52 * (1 - v / (h - 24)) : 16 * (v - h + 24) / 24;

          for (var i = 0; i < steps; i++) {
            var lo = h * i / steps,
                hi = h * (i + 1) / steps,
                l = inset(lo),
                u = inset(hi),
                t = i / steps;
            g.moveTo(x + l, y + lo);
            g.lineTo(x + w - l, y + lo);
            g.lineTo(x + w - u, y + hi);
            g.lineTo(x + u, y + hi);
            g.close();
            g.fillColor = new Color(Math.round(a.r + (b.r - a.r) * t), Math.round(a.g + (b.g - a.g) * t), Math.round(a.b + (b.b - a.b) * t), 233);
            g.fill();
          }

          path();
          g.strokeColor = color('#57798B');
          g.lineWidth = 2;
          g.stroke();
          path(3);
          g.strokeColor = color('#7CA5B7', 75);
          g.lineWidth = 1;
          g.stroke();

          for (var yy of [y + 1, y + h - 1]) for (var _i10 = 0; _i10 < 24; _i10++) {
            var _t = (_i10 + .5) / 24,
                fade = Math.sin(Math.PI * _t) ** 2,
                left = x + w * (.22 + .56 * _i10 / 24),
                right = x + w * (.22 + .56 * (_i10 + 1) / 24);

            for (var [width, alpha] of [[12, 6], [7, 15], [3, 50], [1.2, 225]]) this.line(left, yy, right, yy, color('#72FFF0', Math.round(alpha * fade)), width);
          }

          for (var side of [-1, 1]) {
            var edge = side < 0 ? x + 3 : x + w - 3;
            this.line(edge, y + h - 40, edge - side * 33, y + 17, color('#73E4DF', 45), 6);
            this.line(edge, y + h - 40, edge - side * 33, y + 17, '#75D3D2', 2.4);
          }
        }

        waveFlourish(x, y) {
          var g = this.graphics;

          for (var [width, alpha] of [[5, 26], [2.4, 235]]) {
            for (var i = 0; i <= 32; i++) {
              var xx = x - 23 + i * 46 / 32,
                  yy = y + Math.sin(i * Math.PI * 3 / 32) * 3.5 * Math.sin(i * Math.PI / 32);
              if (i === 0) g.moveTo(xx, yy);else g.lineTo(xx, yy);
            }

            g.strokeColor = color('#7CE3DF', alpha);
            g.lineWidth = width;
            g.stroke();
          }
        }

        bevel(x, y, w, h, fill, stroke, cut) {
          if (cut === void 0) {
            cut = 10;
          }

          if (w <= 0 || h <= 0) return;
          cut = Math.min(cut, w / 3, h / 3);
          var g = this.graphics;
          g.moveTo(x + cut, y);
          g.lineTo(x + w - cut, y);
          g.lineTo(x + w, y + cut);
          g.lineTo(x + w, y + h - cut);
          g.lineTo(x + w - cut, y + h);
          g.lineTo(x + cut, y + h);
          g.lineTo(x, y + h - cut);
          g.lineTo(x, y + cut);
          g.close();
          g.fillColor = typeof fill === 'string' ? color(fill) : fill;
          g.fill();

          if (stroke) {
            g.strokeColor = color(stroke);
            g.lineWidth = 1.2;
            g.stroke();
          }
        }

        panel(x, y, w, h, tint) {
          this.bevel(x, y - 6, w, h, '#02070D', undefined, 20);
          this.bevel(x, y, w, h, P.panel, P.line, 20);
          this.line(x + 24, y + h - 5, x + w * .34, y + h - 5, tint, 2);
          this.line(x + w * .66, y + h - 5, x + w - 24, y + h - 5, tint, 2);
          this.polygon(x + w / 2, y + h - 5, 6, 4, tint, 0);

          for (var dx of [0, w]) for (var dy of [0, h]) this.polygon(x + dx + (dx ? -12 : 12), y + dy + (dy ? -12 : 12), 3, 4, P.gold, 0);
        }

        chip(x, y, w, h, title, tint) {
          this.bevel(x, y, w, h, '#081320', P.line, 10);
          this.polygon(x + 18, y + h / 2, 5, 4, tint, 0);
          this.text(title, x + 30, y + h / 2, 20, tint, w - 40, true, 'center');
        }

        backdrop(time) {
          this.rect(-this.sideSpace - 30, 0, 1340 + this.sideSpace * 2, 720, color(P.bg, this.background.node.active ? 110 : 255));

          for (var i = 0; i < 9; i++) {
            var x = 48 + i * 173 % 1210,
                y = 90 + i * 97 % 550;
            this.line(x, y, x + 70, y + 140, color(i % 2 ? HEX.b : HEX.g, 12), 1);
            this.polygon(x, y + Math.sin(time * .45 + i) * 9, 3 + i % 3, 3, color(HEX[(_crd && COLORS === void 0 ? (_reportPossibleCrUseOfCOLORS({
              error: Error()
            }), COLORS) : COLORS)[i % 3]], 50), time * .04 + i);
          }

          this.line(48, 698, 438, 698, '#324C5A', 1);

          for (var _i11 = 0; _i11 < 3; _i11++) this.polygon(225 + _i11 * 16, 698, 3, 4, HEX[(_crd && COLORS === void 0 ? (_reportPossibleCrUseOfCOLORS({
            error: Error()
          }), COLORS) : COLORS)[_i11]], 0);

          this.line(486, 650, 990, 650, '#213B4A', 1);
          this.text('晶 核 遗 迹', 485, 674, 15, P.muted, 500);
        }

        orbit(x, y, r, time) {
          var g = this.graphics;

          for (var i = 0; i < 3; i++) {
            var a = time * .16 + i * Math.PI * 2 / 3;
            g.strokeColor = color(HEX[(_crd && COLORS === void 0 ? (_reportPossibleCrUseOfCOLORS({
              error: Error()
            }), COLORS) : COLORS)[i]], 75);
            g.lineWidth = 1.4;
            g.arc(x, y, r, a, a + 1.35, false);
            g.stroke();
            this.polygon(x + Math.cos(a) * r, y + Math.sin(a) * r, 4, 4, HEX[(_crd && COLORS === void 0 ? (_reportPossibleCrUseOfCOLORS({
              error: Error()
            }), COLORS) : COLORS)[i]], 0);
          }
        }

        bar(x, y, width, height, ratio, tint) {
          this.rect(x, y, width, height, '#06101C');
          this.rect(x, y, width * Math.max(0, Math.min(1, ratio)), height, tint);
        }

        rect(x, y, w, h, fill, stroke) {
          if (w <= 0 || h <= 0) return;
          var g = this.graphics;
          g.fillColor = typeof fill === 'string' ? color(fill) : fill;
          g.rect(x, y, w, h);
          g.fill();

          if (stroke) {
            g.strokeColor = color(stroke);
            g.lineWidth = 1;
            g.rect(x, y, w, h);
            g.stroke();
          }
        }

        line(x1, y1, x2, y2, tint, width) {
          var g = this.graphics;
          g.strokeColor = typeof tint === 'string' ? color(tint) : tint;
          g.lineWidth = width;
          g.moveTo(x1, y1);
          g.lineTo(x2, y2);
          g.stroke();
        }

        circle(x, y, r, tint, fill, width) {
          if (width === void 0) {
            width = 1;
          }

          var g = this.graphics;
          g.circle(x, y, Math.max(0.1, r));

          if (fill) {
            g.fillColor = typeof tint === 'string' ? color(tint) : tint;
            g.fill();
          } else {
            g.strokeColor = typeof tint === 'string' ? color(tint) : tint;
            g.lineWidth = width;
            g.stroke();
          }
        }

        polygon(x, y, r, sides, fill, angle, stroke) {
          if (angle === void 0) {
            angle = 0;
          }

          var g = this.graphics;

          for (var i = 0; i < sides; i++) {
            var a = angle + i * Math.PI * 2 / sides,
                px = x + Math.cos(a) * r,
                py = y + Math.sin(a) * r;
            if (i === 0) g.moveTo(px, py);else g.lineTo(px, py);
          }

          g.close();
          g.fillColor = typeof fill === 'string' ? color(fill) : fill;
          g.fill();

          if (stroke) {
            g.strokeColor = color(stroke);
            g.lineWidth = 2;
            g.stroke();
          }
        }

        toHex(values) {
          return '#' + values.map(n => n.toString(16).padStart(2, '0')).join('');
        }

      });

      _cclegacy._RF.pop();

      _crd = false;
    }
  };
});
//# sourceMappingURL=53e1fb78ca8e6125be521a90ade877d56a9c73f5.js.map
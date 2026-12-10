System.register(["__unresolved_0", "cc", "__unresolved_1", "__unresolved_2", "__unresolved_3", "__unresolved_4", "__unresolved_5"], function (_export, _context) {
  "use strict";

  var _reporterNs, _cclegacy, CHAPTERS, TRIAL_WAVES, isChapterId, RULES, SINGLE, SKILLS, bossVolleyOffsets, waveConfig, waveKillQuota, BLACK_RATIO, COLORS, applyBlueSlow, clamp, damage, enemyResistances, isBlack, newSlow, noBonuses, projectilePierceCount, tickSlow, CHARM_IDS, CHARMS, EQUIPMENT_IDS, EQUIPMENT, TALENT_MILESTONES, buildEffects, equip, learnTalent, newBuild, resetTalents, SAVE_VERSION, SHOP_ITEMS, SHOP_ITEM_IDS, SHOP_SLOTS, MAX_SHOP_PRICE_STEPS, buyPermanent, buyTemporary, chapterUnlocked, clone, freshSave, newRun, playerBonuses, playerColorPoints, playerRatio, playerResistance, refreshPrice, shopOffer, SeededRandom, Game, _crd, VIEW_CENTER, ENTRY_MARGIN, PROJECTILE_MARGIN, LIVE_ENEMY_LIMIT, distanceSquared;

  function _extends() { _extends = Object.assign ? Object.assign.bind() : function (target) { for (var i = 1; i < arguments.length; i++) { var source = arguments[i]; for (var key in source) { if (Object.prototype.hasOwnProperty.call(source, key)) { target[key] = source[key]; } } } return target; }; return _extends.apply(this, arguments); }

  function segmentDistanceSquared(p, a, b) {
    var dx = b.x - a.x,
        dy = b.y - a.y;
    var t = (_crd && clamp === void 0 ? (_reportPossibleCrUseOfclamp({
      error: Error()
    }), clamp) : clamp)(((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    return (p.x - a.x - t * dx) ** 2 + (p.y - a.y - t * dy) ** 2;
  }
  /** First circle contact along the swept segment, or Infinity for a miss. */


  function hitTimeOnSegment(p, a, b, radius) {
    var dx = b.x - a.x,
        dy = b.y - a.y,
        x = a.x - p.x,
        y = a.y - p.y;
    var outside = x * x + y * y - radius * radius;
    if (outside <= 0) return 0;
    var lengthSquared = dx * dx + dy * dy,
        dot = x * dx + y * dy;
    var discriminant = dot * dot - lengthSquared * outside;
    if (lengthSquared === 0 || dot >= 0 || discriminant < 0) return Infinity;
    var t = (-dot - Math.sqrt(discriminant)) / lengthSquared;
    return t <= 1 ? t : Infinity;
  }

  function _reportPossibleCrUseOfChapterId(extras) {
    _reporterNs.report("ChapterId", "./chapters", _context.meta, extras);
  }

  function _reportPossibleCrUseOfCHAPTERS(extras) {
    _reporterNs.report("CHAPTERS", "./chapters", _context.meta, extras);
  }

  function _reportPossibleCrUseOfTRIAL_WAVES(extras) {
    _reporterNs.report("TRIAL_WAVES", "./chapters", _context.meta, extras);
  }

  function _reportPossibleCrUseOfisChapterId(extras) {
    _reporterNs.report("isChapterId", "./chapters", _context.meta, extras);
  }

  function _reportPossibleCrUseOfEnemyKind(extras) {
    _reporterNs.report("EnemyKind", "./balance", _context.meta, extras);
  }

  function _reportPossibleCrUseOfRULES(extras) {
    _reporterNs.report("RULES", "./balance", _context.meta, extras);
  }

  function _reportPossibleCrUseOfSINGLE(extras) {
    _reporterNs.report("SINGLE", "./balance", _context.meta, extras);
  }

  function _reportPossibleCrUseOfSKILLS(extras) {
    _reporterNs.report("SKILLS", "./balance", _context.meta, extras);
  }

  function _reportPossibleCrUseOfSkillKey(extras) {
    _reporterNs.report("SkillKey", "./balance", _context.meta, extras);
  }

  function _reportPossibleCrUseOfbossVolleyOffsets(extras) {
    _reporterNs.report("bossVolleyOffsets", "./balance", _context.meta, extras);
  }

  function _reportPossibleCrUseOfwaveConfig(extras) {
    _reporterNs.report("waveConfig", "./balance", _context.meta, extras);
  }

  function _reportPossibleCrUseOfwaveKillQuota(extras) {
    _reporterNs.report("waveKillQuota", "./balance", _context.meta, extras);
  }

  function _reportPossibleCrUseOfBLACK_RATIO(extras) {
    _reporterNs.report("BLACK_RATIO", "./color", _context.meta, extras);
  }

  function _reportPossibleCrUseOfBonuses(extras) {
    _reporterNs.report("Bonuses", "./color", _context.meta, extras);
  }

  function _reportPossibleCrUseOfCOLORS(extras) {
    _reporterNs.report("COLORS", "./color", _context.meta, extras);
  }

  function _reportPossibleCrUseOfColorKey(extras) {
    _reporterNs.report("ColorKey", "./color", _context.meta, extras);
  }

  function _reportPossibleCrUseOfDamageColor(extras) {
    _reporterNs.report("DamageColor", "./color", _context.meta, extras);
  }

  function _reportPossibleCrUseOfRGB(extras) {
    _reporterNs.report("RGB", "./color", _context.meta, extras);
  }

  function _reportPossibleCrUseOfResistances(extras) {
    _reporterNs.report("Resistances", "./color", _context.meta, extras);
  }

  function _reportPossibleCrUseOfSlowState(extras) {
    _reporterNs.report("SlowState", "./color", _context.meta, extras);
  }

  function _reportPossibleCrUseOfapplyBlueSlow(extras) {
    _reporterNs.report("applyBlueSlow", "./color", _context.meta, extras);
  }

  function _reportPossibleCrUseOfclamp(extras) {
    _reporterNs.report("clamp", "./color", _context.meta, extras);
  }

  function _reportPossibleCrUseOfdamage(extras) {
    _reporterNs.report("damage", "./color", _context.meta, extras);
  }

  function _reportPossibleCrUseOfenemyResistances(extras) {
    _reporterNs.report("enemyResistances", "./color", _context.meta, extras);
  }

  function _reportPossibleCrUseOfisBlack(extras) {
    _reporterNs.report("isBlack", "./color", _context.meta, extras);
  }

  function _reportPossibleCrUseOfnewSlow(extras) {
    _reporterNs.report("newSlow", "./color", _context.meta, extras);
  }

  function _reportPossibleCrUseOfnoBonuses(extras) {
    _reporterNs.report("noBonuses", "./color", _context.meta, extras);
  }

  function _reportPossibleCrUseOfprojectilePierceCount(extras) {
    _reporterNs.report("projectilePierceCount", "./color", _context.meta, extras);
  }

  function _reportPossibleCrUseOftickSlow(extras) {
    _reporterNs.report("tickSlow", "./color", _context.meta, extras);
  }

  function _reportPossibleCrUseOfBuildItem(extras) {
    _reporterNs.report("BuildItem", "./builds", _context.meta, extras);
  }

  function _reportPossibleCrUseOfCHARM_IDS(extras) {
    _reporterNs.report("CHARM_IDS", "./builds", _context.meta, extras);
  }

  function _reportPossibleCrUseOfCHARMS(extras) {
    _reporterNs.report("CHARMS", "./builds", _context.meta, extras);
  }

  function _reportPossibleCrUseOfEQUIPMENT_IDS(extras) {
    _reporterNs.report("EQUIPMENT_IDS", "./builds", _context.meta, extras);
  }

  function _reportPossibleCrUseOfEQUIPMENT(extras) {
    _reporterNs.report("EQUIPMENT", "./builds", _context.meta, extras);
  }

  function _reportPossibleCrUseOfTALENT_MILESTONES(extras) {
    _reporterNs.report("TALENT_MILESTONES", "./builds", _context.meta, extras);
  }

  function _reportPossibleCrUseOfTalentId(extras) {
    _reporterNs.report("TalentId", "./builds", _context.meta, extras);
  }

  function _reportPossibleCrUseOfbuildEffects(extras) {
    _reporterNs.report("buildEffects", "./builds", _context.meta, extras);
  }

  function _reportPossibleCrUseOfequip(extras) {
    _reporterNs.report("equip", "./builds", _context.meta, extras);
  }

  function _reportPossibleCrUseOflearnTalent(extras) {
    _reporterNs.report("learnTalent", "./builds", _context.meta, extras);
  }

  function _reportPossibleCrUseOfnewBuild(extras) {
    _reporterNs.report("newBuild", "./builds", _context.meta, extras);
  }

  function _reportPossibleCrUseOfresetTalents(extras) {
    _reporterNs.report("resetTalents", "./builds", _context.meta, extras);
  }

  function _reportPossibleCrUseOfSAVE_VERSION(extras) {
    _reporterNs.report("SAVE_VERSION", "./progression", _context.meta, extras);
  }

  function _reportPossibleCrUseOfPermanentItem(extras) {
    _reporterNs.report("PermanentItem", "./progression", _context.meta, extras);
  }

  function _reportPossibleCrUseOfProfile(extras) {
    _reporterNs.report("Profile", "./progression", _context.meta, extras);
  }

  function _reportPossibleCrUseOfRun(extras) {
    _reporterNs.report("Run", "./progression", _context.meta, extras);
  }

  function _reportPossibleCrUseOfSaveData(extras) {
    _reporterNs.report("SaveData", "./progression", _context.meta, extras);
  }

  function _reportPossibleCrUseOfShopItemId(extras) {
    _reporterNs.report("ShopItemId", "./progression", _context.meta, extras);
  }

  function _reportPossibleCrUseOfShopStock(extras) {
    _reporterNs.report("ShopStock", "./progression", _context.meta, extras);
  }

  function _reportPossibleCrUseOfSHOP_ITEMS(extras) {
    _reporterNs.report("SHOP_ITEMS", "./progression", _context.meta, extras);
  }

  function _reportPossibleCrUseOfSHOP_ITEM_IDS(extras) {
    _reporterNs.report("SHOP_ITEM_IDS", "./progression", _context.meta, extras);
  }

  function _reportPossibleCrUseOfSHOP_SLOTS(extras) {
    _reporterNs.report("SHOP_SLOTS", "./progression", _context.meta, extras);
  }

  function _reportPossibleCrUseOfMAX_SHOP_PRICE_STEPS(extras) {
    _reporterNs.report("MAX_SHOP_PRICE_STEPS", "./progression", _context.meta, extras);
  }

  function _reportPossibleCrUseOfbuyPermanent(extras) {
    _reporterNs.report("buyPermanent", "./progression", _context.meta, extras);
  }

  function _reportPossibleCrUseOfbuyTemporary(extras) {
    _reporterNs.report("buyTemporary", "./progression", _context.meta, extras);
  }

  function _reportPossibleCrUseOfchapterUnlocked(extras) {
    _reporterNs.report("chapterUnlocked", "./progression", _context.meta, extras);
  }

  function _reportPossibleCrUseOfclone(extras) {
    _reporterNs.report("clone", "./progression", _context.meta, extras);
  }

  function _reportPossibleCrUseOffreshSave(extras) {
    _reporterNs.report("freshSave", "./progression", _context.meta, extras);
  }

  function _reportPossibleCrUseOfnewRun(extras) {
    _reporterNs.report("newRun", "./progression", _context.meta, extras);
  }

  function _reportPossibleCrUseOfplayerBonuses(extras) {
    _reporterNs.report("playerBonuses", "./progression", _context.meta, extras);
  }

  function _reportPossibleCrUseOfplayerColorPoints(extras) {
    _reporterNs.report("playerColorPoints", "./progression", _context.meta, extras);
  }

  function _reportPossibleCrUseOfplayerRatio(extras) {
    _reporterNs.report("playerRatio", "./progression", _context.meta, extras);
  }

  function _reportPossibleCrUseOfplayerResistance(extras) {
    _reporterNs.report("playerResistance", "./progression", _context.meta, extras);
  }

  function _reportPossibleCrUseOfrefreshPrice(extras) {
    _reporterNs.report("refreshPrice", "./progression", _context.meta, extras);
  }

  function _reportPossibleCrUseOfshopOffer(extras) {
    _reporterNs.report("shopOffer", "./progression", _context.meta, extras);
  }

  _export({
    SeededRandom: void 0,
    segmentDistanceSquared: segmentDistanceSquared,
    Game: void 0
  });

  return {
    setters: [function (_unresolved_) {
      _reporterNs = _unresolved_;
    }, function (_cc) {
      _cclegacy = _cc.cclegacy;
    }, function (_unresolved_2) {
      CHAPTERS = _unresolved_2.CHAPTERS;
      TRIAL_WAVES = _unresolved_2.TRIAL_WAVES;
      isChapterId = _unresolved_2.isChapterId;
    }, function (_unresolved_3) {
      RULES = _unresolved_3.RULES;
      SINGLE = _unresolved_3.SINGLE;
      SKILLS = _unresolved_3.SKILLS;
      bossVolleyOffsets = _unresolved_3.bossVolleyOffsets;
      waveConfig = _unresolved_3.waveConfig;
      waveKillQuota = _unresolved_3.waveKillQuota;
    }, function (_unresolved_4) {
      BLACK_RATIO = _unresolved_4.BLACK_RATIO;
      COLORS = _unresolved_4.COLORS;
      applyBlueSlow = _unresolved_4.applyBlueSlow;
      clamp = _unresolved_4.clamp;
      damage = _unresolved_4.damage;
      enemyResistances = _unresolved_4.enemyResistances;
      isBlack = _unresolved_4.isBlack;
      newSlow = _unresolved_4.newSlow;
      noBonuses = _unresolved_4.noBonuses;
      projectilePierceCount = _unresolved_4.projectilePierceCount;
      tickSlow = _unresolved_4.tickSlow;
    }, function (_unresolved_5) {
      CHARM_IDS = _unresolved_5.CHARM_IDS;
      CHARMS = _unresolved_5.CHARMS;
      EQUIPMENT_IDS = _unresolved_5.EQUIPMENT_IDS;
      EQUIPMENT = _unresolved_5.EQUIPMENT;
      TALENT_MILESTONES = _unresolved_5.TALENT_MILESTONES;
      buildEffects = _unresolved_5.buildEffects;
      equip = _unresolved_5.equip;
      learnTalent = _unresolved_5.learnTalent;
      newBuild = _unresolved_5.newBuild;
      resetTalents = _unresolved_5.resetTalents;
    }, function (_unresolved_6) {
      SAVE_VERSION = _unresolved_6.SAVE_VERSION;
      SHOP_ITEMS = _unresolved_6.SHOP_ITEMS;
      SHOP_ITEM_IDS = _unresolved_6.SHOP_ITEM_IDS;
      SHOP_SLOTS = _unresolved_6.SHOP_SLOTS;
      MAX_SHOP_PRICE_STEPS = _unresolved_6.MAX_SHOP_PRICE_STEPS;
      buyPermanent = _unresolved_6.buyPermanent;
      buyTemporary = _unresolved_6.buyTemporary;
      chapterUnlocked = _unresolved_6.chapterUnlocked;
      clone = _unresolved_6.clone;
      freshSave = _unresolved_6.freshSave;
      newRun = _unresolved_6.newRun;
      playerBonuses = _unresolved_6.playerBonuses;
      playerColorPoints = _unresolved_6.playerColorPoints;
      playerRatio = _unresolved_6.playerRatio;
      playerResistance = _unresolved_6.playerResistance;
      refreshPrice = _unresolved_6.refreshPrice;
      shopOffer = _unresolved_6.shopOffer;
    }],
    execute: function () {
      _crd = true;

      _cclegacy._RF.push({}, "505e3xWWOJKUZ2xo8CUFEx4", "simulation", undefined);

      _export("SeededRandom", SeededRandom = class SeededRandom {
        constructor(seed) {
          if (seed === void 0) {
            seed = 73419;
          }

          this.seed = seed;
        }

        next() {
          this.seed = this.seed + 0x6D2B79F5 | 0;
          var t = Math.imul(this.seed ^ this.seed >>> 15, 1 | this.seed);
          t ^= t + Math.imul(t ^ t >>> 7, 61 | t);
          return ((t ^ t >>> 14) >>> 0) / 4294967296;
        }

      });

      _export("VIEW_CENTER", VIEW_CENTER = {
        x: 640,
        y: 370
      });

      ENTRY_MARGIN = 128;
      PROJECTILE_MARGIN = 2500;
      LIVE_ENEMY_LIMIT = 12;

      distanceSquared = (a, b) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2;
      /** Simulation owns all game state. Rendering and platform APIs never participate in damage or rewards. */


      _export("Game", Game = class Game {
        get hasCheckpoint() {
          return this.checkpoint !== null;
        }

        drainAudioCues() {
          var cues = this.cueQueue;
          this.cueQueue = [];
          return cues;
        }

        cue(value) {
          if (this.cueQueue.length < 96) this.cueQueue.push(value);
        }

        constructor(save, seed) {
          var _save$checkpoint;

          if (save === void 0) {
            save = (_crd && freshSave === void 0 ? (_reportPossibleCrUseOffreshSave({
              error: Error()
            }), freshSave) : freshSave)();
          }

          this.profile = void 0;
          this.run = void 0;
          this.phase = void 0;
          this.player = _extends({}, VIEW_CENTER, {
            hp: (_crd && RULES === void 0 ? (_reportPossibleCrUseOfRULES({
              error: Error()
            }), RULES) : RULES).playerHp,
            facing: Math.PI / 2,
            slow: (_crd && newSlow === void 0 ? (_reportPossibleCrUseOfnewSlow({
              error: Error()
            }), newSlow) : newSlow)(),
            attackRange: (_crd && RULES === void 0 ? (_reportPossibleCrUseOfRULES({
              error: Error()
            }), RULES) : RULES).playerAttackRange,
            hitTime: 0,
            recoil: 0
          });
          this.enemies = [];
          this.projectiles = [];
          this.effects = [];
          this.numbers = [];
          this.cooldowns = {
            bomb: 0,
            pulse: 0
          };
          this.revision = 0;
          this.lastReward = 0;
          this.lastFirstClearBonus = 0;
          this.lastChapter = 'corridor';
          this.lastMilestones = [];
          this.activeBuild = (_crd && buildEffects === void 0 ? (_reportPossibleCrUseOfbuildEffects({
            error: Error()
          }), buildEffects) : buildEffects)((_crd && newBuild === void 0 ? (_reportPossibleCrUseOfnewBuild({
            error: Error()
          }), newBuild) : newBuild)());
          this.waveSeconds = 0;
          this.totalSeconds = 0;
          this.stats = {
            dealt: 0,
            taken: 0,
            shots: 0,
            skills: 0,
            kills: 0,
            spent: 0
          };
          this.lastWave = null;
          this.waveStartMoney = 0;
          this.cueQueue = [];
          this.checkpoint = void 0;
          this.movement = {
            x: 0,
            y: 0
          };
          this.accumulator = 0;
          this.attackClock = 0;

          /** Session-only control preference; never changes save schema or player growth. */
          this.autoAttack = true;
          this.attackHeld = false;
          this.attackTouch = false;
          this.attackDragAngle = null;
          this.attackRequest = 0;
          this.sequence = 0;
          this.waveSeed = void 0;
          this.config = (_crd && waveConfig === void 0 ? (_reportPossibleCrUseOfwaveConfig({
            error: Error()
          }), waveConfig) : waveConfig)(1);
          this.waveTarget = 0;
          this.spawnClock = 0;
          this.spawned = 0;
          this.viewportHalfWidth = (_crd && RULES === void 0 ? (_reportPossibleCrUseOfRULES({
            error: Error()
          }), RULES) : RULES).width / 2;
          this.viewportHalfHeight = (_crd && RULES === void 0 ? (_reportPossibleCrUseOfRULES({
            error: Error()
          }), RULES) : RULES).height / 2 + 10;
          this.initialSeed = void 0;
          this.profile = (_crd && clone === void 0 ? (_reportPossibleCrUseOfclone({
            error: Error()
          }), clone) : clone)(save.profile);
          this.checkpoint = (_crd && clone === void 0 ? (_reportPossibleCrUseOfclone({
            error: Error()
          }), clone) : clone)(save.checkpoint);
          this.run = (_crd && clone === void 0 ? (_reportPossibleCrUseOfclone({
            error: Error()
          }), clone) : clone)((_save$checkpoint = save.checkpoint) != null ? _save$checkpoint : (_crd && newRun === void 0 ? (_reportPossibleCrUseOfnewRun({
            error: Error()
          }), newRun) : newRun)(this.profile.selectedChapter));
          this.lastChapter = this.run.chapter;
          this.phase = 'lobby';
          this.activeBuild = (_crd && buildEffects === void 0 ? (_reportPossibleCrUseOfbuildEffects({
            error: Error()
          }), buildEffects) : buildEffects)(this.profile.build);
          this.initialSeed = seed;
          this.waveSeed = new SeededRandom(seed);
        }

        get colorPoints() {
          return (_crd && playerColorPoints === void 0 ? (_reportPossibleCrUseOfplayerColorPoints({
            error: Error()
          }), playerColorPoints) : playerColorPoints)(this.profile, this.run, this.activeBuild.colorWeight);
        }

        get ratio() {
          return (_crd && playerRatio === void 0 ? (_reportPossibleCrUseOfplayerRatio({
            error: Error()
          }), playerRatio) : playerRatio)(this.profile, this.run, this.activeBuild.colorWeight);
        }

        get modifiers() {
          return this.activeBuild;
        }

        get maxHp() {
          return (_crd && RULES === void 0 ? (_reportPossibleCrUseOfRULES({
            error: Error()
          }), RULES) : RULES).playerHp + this.modifiers.maxHp;
        }

        get skillCooldowns() {
          var factor = Math.max(0.5, 1 - this.modifiers.cooldownReduction);
          return {
            bomb: (_crd && SKILLS === void 0 ? (_reportPossibleCrUseOfSKILLS({
              error: Error()
            }), SKILLS) : SKILLS).bomb.cooldown * factor,
            pulse: (_crd && SKILLS === void 0 ? (_reportPossibleCrUseOfSKILLS({
              error: Error()
            }), SKILLS) : SKILLS).pulse.cooldown * factor
          };
        }

        get bonuses() {
          var bonuses = (_crd && playerBonuses === void 0 ? (_reportPossibleCrUseOfplayerBonuses({
            error: Error()
          }), playerBonuses) : playerBonuses)(this.profile, this.run),
              effects = this.modifiers;
          bonuses.increase += effects.increase;
          bonuses.blackIncrease += effects.blackIncrease;

          for (var c of _crd && COLORS === void 0 ? (_reportPossibleCrUseOfCOLORS({
            error: Error()
          }), COLORS) : COLORS) bonuses.colorIncrease[c] += effects.colorIncrease[c];

          return bonuses;
        }

        get resistance() {
          return (_crd && playerResistance === void 0 ? (_reportPossibleCrUseOfplayerResistance({
            error: Error()
          }), playerResistance) : playerResistance)(this.profile, this.run);
        }

        get chapter() {
          return (_crd && CHAPTERS === void 0 ? (_reportPossibleCrUseOfCHAPTERS({
            error: Error()
          }), CHAPTERS) : CHAPTERS)[this.run.chapter];
        }

        get killQuota() {
          return this.waveTarget;
        }

        get canRebirth() {
          return (this.phase === 'shop' || this.phase === 'paused') && this.run.completed >= (_crd && RULES === void 0 ? (_reportPossibleCrUseOfRULES({
            error: Error()
          }), RULES) : RULES).rebirthWave;
        }

        setViewport(halfWidth, halfHeight) {
          if (Number.isFinite(halfWidth) && halfWidth > 0) this.viewportHalfWidth = halfWidth;
          if (Number.isFinite(halfHeight) && halfHeight > 0) this.viewportHalfHeight = halfHeight + Math.abs(VIEW_CENTER.y - (_crd && RULES === void 0 ? (_reportPossibleCrUseOfRULES({
            error: Error()
          }), RULES) : RULES).height / 2);
        }

        getSave() {
          return {
            version: _crd && SAVE_VERSION === void 0 ? (_reportPossibleCrUseOfSAVE_VERSION({
              error: Error()
            }), SAVE_VERSION) : SAVE_VERSION,
            profile: (_crd && clone === void 0 ? (_reportPossibleCrUseOfclone({
              error: Error()
            }), clone) : clone)(this.profile),
            checkpoint: (_crd && clone === void 0 ? (_reportPossibleCrUseOfclone({
              error: Error()
            }), clone) : clone)(this.checkpoint)
          };
        }

        snapshot() {
          var _this$run$stock;

          return {
            phase: this.phase,
            chapter: this.run.chapter,
            wave: this.run.wave,
            completed: this.run.completed,
            money: this.run.money,
            waveKills: this.run.waveKills,
            quota: this.killQuota,
            stock: (_this$run$stock = this.run.stock) == null ? void 0 : _this$run$stock.cards,
            points: this.profile.points,
            hp: this.player.hp,
            x: this.player.x,
            y: this.player.y,
            ratio: this.ratio,
            black: (_crd && isBlack === void 0 ? (_reportPossibleCrUseOfisBlack({
              error: Error()
            }), isBlack) : isBlack)(this.ratio),
            enemies: this.enemies.map(e => ({
              id: e.id,
              x: e.x,
              y: e.y,
              hp: e.hp,
              color: e.color,
              kind: e.kind
            })),
            shots: this.projectiles.length,
            autoAttack: this.autoAttack,
            attackHeld: this.attackHeld || this.attackTouch,
            fired: this.stats.shots,
            cooldowns: _extends({}, this.cooldowns),
            waveSeconds: this.waveSeconds
          };
        }

        chooseMainColor(color) {
          if (this.phase !== 'lobby' || this.hasCheckpoint || !(_crd && COLORS === void 0 ? (_reportPossibleCrUseOfCOLORS({
            error: Error()
          }), COLORS) : COLORS).includes(color)) return false;
          this.profile.mainColor = color;
          this.revision++;
          return true;
        }

        chooseChapter(chapter) {
          if (this.phase !== 'lobby' || this.hasCheckpoint || !(_crd && isChapterId === void 0 ? (_reportPossibleCrUseOfisChapterId({
            error: Error()
          }), isChapterId) : isChapterId)(chapter) || !(_crd && chapterUnlocked === void 0 ? (_reportPossibleCrUseOfchapterUnlocked({
            error: Error()
          }), chapterUnlocked) : chapterUnlocked)(this.profile, chapter)) return false;
          if (this.profile.selectedChapter === chapter) return true;
          this.profile.selectedChapter = chapter;
          this.run = (_crd && newRun === void 0 ? (_reportPossibleCrUseOfnewRun({
            error: Error()
          }), newRun) : newRun)(chapter);
          this.revision++;
          return true;
        }

        equipBuild(item) {
          if (this.phase !== 'lobby' || this.hasCheckpoint || !(_crd && equip === void 0 ? (_reportPossibleCrUseOfequip({
            error: Error()
          }), equip) : equip)(this.profile, item)) return false;
          this.activeBuild = (_crd && buildEffects === void 0 ? (_reportPossibleCrUseOfbuildEffects({
            error: Error()
          }), buildEffects) : buildEffects)(this.profile.build);
          this.revision++;
          return true;
        }

        learnTalent(id) {
          if (this.phase !== 'lobby' || this.hasCheckpoint || !(_crd && learnTalent === void 0 ? (_reportPossibleCrUseOflearnTalent({
            error: Error()
          }), learnTalent) : learnTalent)(this.profile, id)) return false;
          this.activeBuild = (_crd && buildEffects === void 0 ? (_reportPossibleCrUseOfbuildEffects({
            error: Error()
          }), buildEffects) : buildEffects)(this.profile.build);
          this.revision++;
          return true;
        }

        resetTalents() {
          if (this.phase !== 'lobby' || this.hasCheckpoint || !(_crd && resetTalents === void 0 ? (_reportPossibleCrUseOfresetTalents({
            error: Error()
          }), resetTalents) : resetTalents)(this.profile)) return false;
          this.activeBuild = (_crd && buildEffects === void 0 ? (_reportPossibleCrUseOfbuildEffects({
            error: Error()
          }), buildEffects) : buildEffects)(this.profile.build);
          this.revision++;
          return true;
        }

        startRun() {
          if (!['lobby', 'dead', 'victory'].includes(this.phase) || this.checkpoint !== null || !(_crd && chapterUnlocked === void 0 ? (_reportPossibleCrUseOfchapterUnlocked({
            error: Error()
          }), chapterUnlocked) : chapterUnlocked)(this.profile, this.profile.selectedChapter)) return false;
          this.run = (_crd && newRun === void 0 ? (_reportPossibleCrUseOfnewRun({
            error: Error()
          }), newRun) : newRun)(this.profile.selectedChapter);
          this.lastReward = 0;
          this.lastFirstClearBonus = 0;
          this.lastChapter = this.run.chapter;
          this.lastWave = null;
          this.lastMilestones = [];
          this.enterRun();
          return true;
        }

        enterRun() {
          var _snapshot$x, _snapshot$y, _snapshot$hp;

          this.clearCombat();

          if (this.run.seed === null) {
            var _this$initialSeed;

            this.run.seed = ((_this$initialSeed = this.initialSeed) != null ? _this$initialSeed : Math.floor(Math.random() * 0x100000000)) >>> 0;
            this.run.stock = this.rollStock(this.run.seed ^ 0x76b5124d, 0);
          }

          var snapshot = this.run.resume;
          this.player = {
            x: (_snapshot$x = snapshot == null ? void 0 : snapshot.x) != null ? _snapshot$x : VIEW_CENTER.x,
            y: (_snapshot$y = snapshot == null ? void 0 : snapshot.y) != null ? _snapshot$y : VIEW_CENTER.y,
            hp: (_snapshot$hp = snapshot == null ? void 0 : snapshot.hp) != null ? _snapshot$hp : this.maxHp,
            facing: Math.PI / 2,
            slow: (_crd && newSlow === void 0 ? (_reportPossibleCrUseOfnewSlow({
              error: Error()
            }), newSlow) : newSlow)(),
            attackRange: (_crd && RULES === void 0 ? (_reportPossibleCrUseOfRULES({
              error: Error()
            }), RULES) : RULES).playerAttackRange,
            hitTime: 0,
            recoil: 0
          };
          this.cooldowns = snapshot ? _extends({}, snapshot.cooldowns) : {
            bomb: 0,
            pulse: 0
          };
          this.totalSeconds = 0;
          this.beginWave();
        }

        beginWave() {
          var _this$run$seed, _this$run$seed2;

          this.run.wave = this.run.completed + 1;
          this.config = (_crd && waveConfig === void 0 ? (_reportPossibleCrUseOfwaveConfig({
            error: Error()
          }), waveConfig) : waveConfig)(this.run.wave, this.run.chapter);
          this.waveTarget = (_crd && waveKillQuota === void 0 ? (_reportPossibleCrUseOfwaveKillQuota({
            error: Error()
          }), waveKillQuota) : waveKillQuota)(this.run.wave, this.run.chapter, (_this$run$seed = this.run.seed) != null ? _this$run$seed : 0);
          this.waveSeed.seed = ((_this$run$seed2 = this.run.seed) != null ? _this$run$seed2 : 0) ^ Math.imul(this.run.wave, 0x9e3779b1);
          this.phase = 'battle';
          this.cue('waveStart');
          this.attackClock = 0;
          this.waveSeconds = 0;
          this.stats = {
            dealt: 0,
            taken: 0,
            shots: 0,
            skills: 0,
            kills: this.run.waveKills,
            spent: 0
          };
          this.waveStartMoney = this.run.money;
          this.spawned = this.run.waveKills;
          this.spawnClock = 0;
          this.capturePlayer();
          this.spawnIncoming();
          this.syncCheckpoint();
        }

        openShop() {
          if (this.phase !== 'battle') return false;
          this.setMovement(0, 0);
          this.clearAttackInput();
          this.accumulator = 0;
          this.phase = 'shop';
          return true;
        }

        closeShop() {
          if (this.phase !== 'shop') return false;
          this.phase = 'battle';
          return true;
        }

        rollStock(seed, refreshes) {
          var rng = new SeededRandom(seed);
          var available = (_crd && SHOP_ITEM_IDS === void 0 ? (_reportPossibleCrUseOfSHOP_ITEM_IDS({
            error: Error()
          }), SHOP_ITEM_IDS) : SHOP_ITEM_IDS).filter(id => !(_crd && shopOffer === void 0 ? (_reportPossibleCrUseOfshopOffer({
            error: Error()
          }), shopOffer) : shopOffer)(this.run, (_crd && SHOP_ITEMS === void 0 ? (_reportPossibleCrUseOfSHOP_ITEMS({
            error: Error()
          }), SHOP_ITEMS) : SHOP_ITEMS)[id], this.profile).capped);
          var cards = Array.from({
            length: _crd && SHOP_SLOTS === void 0 ? (_reportPossibleCrUseOfSHOP_SLOTS({
              error: Error()
            }), SHOP_SLOTS) : SHOP_SLOTS
          }, () => {
            if (available.length === 0) return null;
            return available.splice(Math.floor(rng.next() * available.length), 1)[0];
          });
          return {
            cards,
            rng: rng.seed >>> 0,
            refreshes
          };
        }

        buy(slot) {
          var stock = this.run.stock;
          if (this.phase !== 'shop' || !stock || !Number.isInteger(slot) || slot < 0 || slot >= (_crd && SHOP_SLOTS === void 0 ? (_reportPossibleCrUseOfSHOP_SLOTS({
            error: Error()
          }), SHOP_SLOTS) : SHOP_SLOTS)) return false;
          var id = stock.cards[slot];
          var before = this.run.money;
          if (id === null || !(_crd && buyTemporary === void 0 ? (_reportPossibleCrUseOfbuyTemporary({
            error: Error()
          }), buyTemporary) : buyTemporary)(this.run, this.profile, (_crd && SHOP_ITEMS === void 0 ? (_reportPossibleCrUseOfSHOP_ITEMS({
            error: Error()
          }), SHOP_ITEMS) : SHOP_ITEMS)[id])) return false;
          this.run.stock = _extends({}, stock, {
            cards: stock.cards.map((card, index) => index === slot ? null : card)
          });
          this.stats.spent += before - this.run.money;
          this.saveShopProgress();
          this.cue('purchase');
          return true;
        }

        get canRefreshShop() {
          return this.phase === 'shop' && this.run.stock !== null && this.run.money >= (_crd && refreshPrice === void 0 ? (_reportPossibleCrUseOfrefreshPrice({
            error: Error()
          }), refreshPrice) : refreshPrice)(this.run.stock) && (_crd && SHOP_ITEM_IDS === void 0 ? (_reportPossibleCrUseOfSHOP_ITEM_IDS({
            error: Error()
          }), SHOP_ITEM_IDS) : SHOP_ITEM_IDS).some(id => !(_crd && shopOffer === void 0 ? (_reportPossibleCrUseOfshopOffer({
            error: Error()
          }), shopOffer) : shopOffer)(this.run, (_crd && SHOP_ITEMS === void 0 ? (_reportPossibleCrUseOfSHOP_ITEMS({
            error: Error()
          }), SHOP_ITEMS) : SHOP_ITEMS)[id], this.profile).capped);
        }

        refreshShop() {
          var stock = this.run.stock;
          if (!stock || !this.canRefreshShop) return false;
          var price = (_crd && refreshPrice === void 0 ? (_reportPossibleCrUseOfrefreshPrice({
            error: Error()
          }), refreshPrice) : refreshPrice)(stock);
          this.run.money -= price;
          this.stats.spent += price;
          this.run.stock = this.rollStock(stock.rng, Math.min(stock.refreshes + 1, _crd && MAX_SHOP_PRICE_STEPS === void 0 ? (_reportPossibleCrUseOfMAX_SHOP_PRICE_STEPS({
            error: Error()
          }), MAX_SHOP_PRICE_STEPS) : MAX_SHOP_PRICE_STEPS));
          this.saveShopProgress();
          this.cue('purchase');
          return true;
        }

        upgrade(item) {
          if (this.phase !== 'lobby' || this.hasCheckpoint || !(_crd && buyPermanent === void 0 ? (_reportPossibleCrUseOfbuyPermanent({
            error: Error()
          }), buyPermanent) : buyPermanent)(this.profile, item)) return false;
          this.revision++;
          return true;
        }

        rebirth() {
          if (!this.canRebirth) return 0;
          var reward = this.run.completed;
          this.profile.points += reward;
          this.profile.rebirths++;
          this.cue('rebirth');
          this.finishRun('lobby', reward);
          return reward;
        }

        resumeCheckpoint() {
          if (this.phase !== 'lobby' || !this.checkpoint) return false;
          this.run = (_crd && clone === void 0 ? (_reportPossibleCrUseOfclone({
            error: Error()
          }), clone) : clone)(this.checkpoint);
          this.enterRun();
          return true;
        }

        returnToLobby() {
          if (this.phase === 'shop' || this.phase === 'paused') {
            var _this$checkpoint;

            this.run = (_crd && clone === void 0 ? (_reportPossibleCrUseOfclone({
              error: Error()
            }), clone) : clone)((_this$checkpoint = this.checkpoint) != null ? _this$checkpoint : (_crd && newRun === void 0 ? (_reportPossibleCrUseOfnewRun({
              error: Error()
            }), newRun) : newRun)(this.profile.selectedChapter));
            this.phase = 'lobby';
            this.clearCombat();
            return true;
          }

          if (!['dead', 'victory'].includes(this.phase)) return false;
          this.phase = 'lobby';
          this.revision++;
          return true;
        }

        abandon() {
          if (!['shop', 'paused'].includes(this.phase) && !(this.phase === 'lobby' && this.hasCheckpoint)) return false;
          this.finishRun('lobby', 0);
          return true;
        }

        pause() {
          this.setMovement(0, 0);
          this.clearAttackInput();
          this.accumulator = 0;
          if (this.phase !== 'battle') return false;
          this.phase = 'paused';
          return true;
        }

        resume() {
          if (this.phase !== 'paused') return false;
          this.phase = 'battle';
          this.accumulator = 0;
          this.setMovement(0, 0);
          return true;
        }

        setAutoAttack(enabled) {
          this.autoAttack = enabled;
          this.clearAttackInput();
        }

        get basicAttackTarget() {
          var target = this.nearestEnemy(this.player);
          return target && distanceSquared(target, this.player) <= this.player.attackRange ** 2 ? target : null;
        }

        get manualAimAngle() {
          if (!this.attackTouch) return null;
          if (this.attackDragAngle !== null) return this.attackDragAngle;
          var target = this.basicAttackTarget;
          return target && distanceSquared(target, this.player) > 0 ? Math.atan2(target.y - this.player.y, target.x - this.player.x) : this.player.facing;
        }

        setAttackHeld(held) {
          this.attackHeld = held && this.phase === 'battle';
        }

        setAttackTouch(held, angle) {
          if (angle === void 0) {
            angle = null;
          }

          this.attackTouch = held && this.phase === 'battle';
          this.attackDragAngle = this.attackTouch && angle !== null && Number.isFinite(angle) ? angle : null; // A drag replaces the tap queued on touch-down.

          if (this.attackDragAngle !== null) this.attackRequest = 0;
        }

        requestAttack() {
          if (this.phase === 'battle') this.attackRequest = Math.max((_crd && RULES === void 0 ? (_reportPossibleCrUseOfRULES({
            error: Error()
          }), RULES) : RULES).fixedStep * 2, this.attackClock + (_crd && RULES === void 0 ? (_reportPossibleCrUseOfRULES({
            error: Error()
          }), RULES) : RULES).fixedStep * 2);
        }

        clearAttackInput() {
          this.setAttackTouch(false);
          this.attackHeld = false;
          this.attackRequest = 0;
        }

        setMovement(x, y) {
          if (!Number.isFinite(x) || !Number.isFinite(y) || this.phase !== 'battle') {
            this.movement = {
              x: 0,
              y: 0
            };
            return;
          }

          var length = Math.max(1, Math.hypot(x, y));
          this.movement = {
            x: x / length,
            y: y / length
          };
        }

        advance(seconds) {
          if (this.phase !== 'battle' || !Number.isFinite(seconds) || seconds <= 0) {
            this.accumulator = 0;
            return;
          } // Drop long foreground gaps rather than fast-forwarding damage after a phone interruption.


          this.accumulator += Math.min(seconds, 0.1);
          var iterations = 0;

          while (this.accumulator + 1e-10 >= (_crd && RULES === void 0 ? (_reportPossibleCrUseOfRULES({
            error: Error()
          }), RULES) : RULES).fixedStep && this.phase === 'battle' && iterations++ < 6) {
            this.accumulator -= (_crd && RULES === void 0 ? (_reportPossibleCrUseOfRULES({
              error: Error()
            }), RULES) : RULES).fixedStep;
            this.step((_crd && RULES === void 0 ? (_reportPossibleCrUseOfRULES({
              error: Error()
            }), RULES) : RULES).fixedStep);
          }

          if (this.phase !== 'battle') this.accumulator = 0;
        }

        cast(key) {
          if (this.phase !== 'battle' || this.run.skills[key] <= 0 || this.cooldowns[key] > 0) return false;
          var level = this.run.skills[key],
              permanent = this.profile.skills[key];
          var radius = key === 'bomb' ? 115 + level * 12 + permanent * 4 : (_crd && SKILLS === void 0 ? (_reportPossibleCrUseOfSKILLS({
            error: Error()
          }), SKILLS) : SKILLS).pulse.range + (level - 1) * 14 + permanent * 4;
          var target = this.nearestEnemyInRange(this.player, key === 'bomb' ? (_crd && SKILLS === void 0 ? (_reportPossibleCrUseOfSKILLS({
            error: Error()
          }), SKILLS) : SKILLS).bomb.range : radius);
          if (!target) return false;
          var ratio = this.ratio;
          var base = (_crd && SKILLS === void 0 ? (_reportPossibleCrUseOfSKILLS({
            error: Error()
          }), SKILLS) : SKILLS)[key].baseDamage * (1 + 0.28 * (level - 1)) * (1 + permanent * 0.12) * (1 + this.modifiers.skillDamage);
          var origin = key === 'bomb' ? {
            x: target.x,
            y: target.y
          } : {
            x: this.player.x,
            y: this.player.y
          };
          this.stats.skills++;
          this.cooldowns[key] = this.skillCooldowns[key];
          this.cue(key === 'bomb' ? 'skillBomb' : 'skillPulse');
          this.addEffect(_extends({}, origin, {
            kind: key === 'bomb' ? 'bomb' : 'pulse',
            radius,
            ratio,
            life: 0.55,
            duration: 0.55
          }));
          var targets = this.enemies.filter(e => e.hp > 0 && distanceSquared(e, origin) <= (radius + e.radius) ** 2);

          for (var enemy of targets) this.hitEnemy(enemy, base, ratio, this.bonuses);

          this.removeDeadAndCheckClear();
          return true;
        }

        step(dt) {
          this.waveSeconds += dt;
          this.totalSeconds += dt;
          (_crd && tickSlow === void 0 ? (_reportPossibleCrUseOftickSlow({
            error: Error()
          }), tickSlow) : tickSlow)(this.player.slow, dt);
          this.player.hitTime = Math.max(0, this.player.hitTime - dt);
          this.player.recoil = Math.max(0, this.player.recoil - dt);
          this.spawnClock -= dt;
          this.spawnIncoming();
          var manualLength = Math.hypot(this.movement.x, this.movement.y);
          var moveX = this.movement.x,
              moveY = this.movement.y;

          if (this.autoAttack && !this.attackTouch && manualLength <= 0.05) {
            var _target = this.nearestEnemy(this.player);

            if (_target) {
              var dx = _target.x - this.player.x,
                  dy = _target.y - this.player.y,
                  distance = Math.hypot(dx, dy);

              if (distance > this.player.attackRange) {
                moveX = dx / distance * 0.8;
                moveY = dy / distance * 0.8;
              }
            }
          }

          this.player.x += moveX * (_crd && RULES === void 0 ? (_reportPossibleCrUseOfRULES({
            error: Error()
          }), RULES) : RULES).playerSpeed * (1 + this.modifiers.moveSpeed) * dt;
          this.player.y += moveY * (_crd && RULES === void 0 ? (_reportPossibleCrUseOfRULES({
            error: Error()
          }), RULES) : RULES).playerSpeed * (1 + this.modifiers.moveSpeed) * dt;
          if (Math.hypot(moveX, moveY) > 0.05) this.player.facing = Math.atan2(moveY, moveX);

          for (var key of ['bomb', 'pulse']) this.cooldowns[key] = Math.max(0, this.cooldowns[key] - dt);

          this.attackClock = Math.max(0, this.attackClock - dt);
          var firing = this.autoAttack || this.attackTouch || this.attackHeld || this.attackRequest > 0;
          var target = null;

          if (firing && this.attackClock <= 0) {
            var angle = this.attackDragAngle;
            target = angle === null ? this.basicAttackTarget : {
              x: this.player.x + Math.cos(angle),
              y: this.player.y + Math.sin(angle)
            };
          }

          if (target) {
            this.attackRequest = 0;
            if (distanceSquared(target, this.player) > 0) this.player.facing = Math.atan2(target.y - this.player.y, target.x - this.player.x);
            this.player.recoil = 0.12;
            this.fire(this.player, target, true, (_crd && RULES === void 0 ? (_reportPossibleCrUseOfRULES({
              error: Error()
            }), RULES) : RULES).baseDamage, this.ratio, (_crd && RULES === void 0 ? (_reportPossibleCrUseOfRULES({
              error: Error()
            }), RULES) : RULES).bulletSpeed, this.bonuses, this.player.attackRange);
            this.attackClock += 1 / ((_crd && RULES === void 0 ? (_reportPossibleCrUseOfRULES({
              error: Error()
            }), RULES) : RULES).attacksPerSecond * (1 + Math.min(1, this.ratio.g * 0.4)) * (1 + this.modifiers.attackSpeed) * (1 - this.player.slow.amount));
          }

          this.attackRequest = Math.max(0, this.attackRequest - dt);

          for (var enemy of this.enemies) this.updateEnemy(enemy, dt);

          this.updateProjectiles(dt);
          if (this.phase !== 'battle') return;

          for (var effect of this.effects) effect.life -= dt;

          this.effects = this.effects.filter(e => e.life > 0);

          for (var number of this.numbers) {
            number.life -= dt;
            number.y += 30 * dt;
          }

          this.numbers = this.numbers.filter(n => n.life > 0);
          this.removeDeadAndCheckClear();
        }

        spawnIncoming() {
          if (this.phase !== 'battle' || this.spawned >= this.killQuota || this.enemies.length >= LIVE_ENEMY_LIMIT || this.spawnClock > 0) return;
          var config = this.config; // The elite arrives after the ordinary quota, so a saved kill count can restore it unambiguously.

          var elitePending = config.elite && !config.boss && this.run.waveKills < this.killQuota - 1;
          var remaining = this.killQuota - this.spawned - Number(elitePending);
          var batch = Math.min(this.run.wave === 1 ? 2 : 4, remaining, LIVE_ENEMY_LIMIT - this.enemies.length);

          for (var n = 0; n < batch; n++) {
            var i = this.spawned++;
            var side = Math.floor(this.waveSeed.next() * 4);
            var lateral = this.waveSeed.next() * 2 - 1;
            var x = this.player.x + (side === 0 ? -this.viewportHalfWidth - ENTRY_MARGIN : side === 2 ? this.viewportHalfWidth + ENTRY_MARGIN : lateral * this.viewportHalfWidth);
            var y = this.player.y + (side === 1 ? this.viewportHalfHeight + ENTRY_MARGIN : side === 3 ? -this.viewportHalfHeight - ENTRY_MARGIN : lateral * this.viewportHalfHeight);
            var primary = this.run.chapter === 'garden' ? this.run.wave <= 5 ? i % 2 === 0 ? 'g' : 'b' : (_crd && COLORS === void 0 ? (_reportPossibleCrUseOfCOLORS({
              error: Error()
            }), COLORS) : COLORS)[(i + this.run.wave + 1) % 3] : this.run.wave < 4 ? 'r' : this.run.wave === 4 ? i % 3 === 0 ? 'b' : 'r' : (_crd && COLORS === void 0 ? (_reportPossibleCrUseOfCOLORS({
              error: Error()
            }), COLORS) : COLORS)[(i + this.run.wave) % 3];
            var kind = config.pattern[i % config.pattern.length];
            var elite = config.elite && i === this.killQuota - 1;
            var color = kind === 'boss' ? 'k' : primary;
            var defense = (_crd && enemyResistances === void 0 ? (_reportPossibleCrUseOfenemyResistances({
              error: Error()
            }), enemyResistances) : enemyResistances)(color, config.resistance, config.crossResistance);
            var immunity = elite && kind !== 'boss' && this.run.wave >= 25 ? primary : undefined;
            var strength = kind === 'boss' ? 1 : 0.9 + this.waveSeed.next() * 0.2;
            var hp = config.hp * strength * (kind === 'boss' ? 8 : elite ? 2.2 : 1);
            this.enemies.push({
              id: ++this.sequence,
              x,
              y,
              hp,
              maxHp: hp,
              radius: kind === 'boss' ? 40 : elite ? 26 : 18,
              color,
              ratio: color === 'k' ? _crd && BLACK_RATIO === void 0 ? (_reportPossibleCrUseOfBLACK_RATIO({
                error: Error()
              }), BLACK_RATIO) : BLACK_RATIO : (_crd && SINGLE === void 0 ? (_reportPossibleCrUseOfSINGLE({
                error: Error()
              }), SINGLE) : SINGLE)[color],
              resistance: defense,
              immunity,
              entering: true,
              kind,
              attackStep: 0,
              elite,
              slow: (_crd && newSlow === void 0 ? (_reportPossibleCrUseOfnewSlow({
                error: Error()
              }), newSlow) : newSlow)(),
              attackClock: 1.5 + this.waveSeed.next() * 1.4,
              warning: 0,
              chargeTime: 0,
              chargeX: 0,
              chargeY: 0,
              contactClock: 0,
              hitTime: 0,
              recoil: 0,
              baseDamage: config.damage * strength * (elite ? 1.3 : 1)
            });
          }

          this.spawnClock = this.config.boss ? 0 : 0.75;
        }

        updateEnemy(enemy, dt) {
          if (enemy.hp <= 0) return;
          (_crd && tickSlow === void 0 ? (_reportPossibleCrUseOftickSlow({
            error: Error()
          }), tickSlow) : tickSlow)(enemy.slow, dt);
          enemy.hitTime = Math.max(0, enemy.hitTime - dt);
          enemy.recoil = Math.max(0, enemy.recoil - dt);
          var config = this.config;
          var dx = this.player.x - enemy.x,
              dy = this.player.y - enemy.y,
              distance = Math.hypot(dx, dy) || 1;

          if (enemy.entering) {
            var speed = distance > 950 ? Math.max(145, (_crd && RULES === void 0 ? (_reportPossibleCrUseOfRULES({
              error: Error()
            }), RULES) : RULES).playerSpeed * (1 + this.modifiers.moveSpeed) + 60) : 145;
            enemy.x += dx / distance * speed * dt;
            enemy.y += dy / distance * speed * dt;
            enemy.entering = Math.abs(enemy.x - this.player.x) > Math.min(540, this.viewportHalfWidth - 45) || Math.abs(enemy.y - this.player.y) > Math.min(180, this.viewportHalfHeight - 45);
            return;
          }

          if (enemy.kind === 'boss') {
            enemy.contactClock = Math.max(0, enemy.contactClock - dt);

            if (enemy.chargeTime > 0) {
              var previous = {
                x: enemy.x,
                y: enemy.y
              };
              enemy.x += enemy.chargeX * 340 * dt;
              enemy.y += enemy.chargeY * 340 * dt;
              enemy.chargeTime = Math.max(0, enemy.chargeTime - dt);

              if (enemy.contactClock === 0 && segmentDistanceSquared(this.player, previous, enemy) < (enemy.radius + (_crd && RULES === void 0 ? (_reportPossibleCrUseOfRULES({
                error: Error()
              }), RULES) : RULES).playerRadius) ** 2) {
                this.hitPlayer(enemy.baseDamage, enemy.ratio, (_crd && noBonuses === void 0 ? (_reportPossibleCrUseOfnoBonuses({
                  error: Error()
                }), noBonuses) : noBonuses)());
                enemy.contactClock = 0.8;
              }

              return;
            }

            if (enemy.warning > 0) {
              enemy.warning = Math.max(0, enemy.warning - dt);

              if (enemy.warning === 0) {
                if (enemy.attackStep % 2 === 0) {
                  this.fireBossVolley(enemy, config.projectileSpeed * 0.8);
                } else enemy.chargeTime = 0.8;

                enemy.attackStep++;
                enemy.attackClock = enemy.hp < enemy.maxHp / 2 ? 1.4 : 2;
              }
            } else {
              enemy.attackClock -= dt * (1 - enemy.slow.amount);

              if (enemy.attackClock <= 0) {
                enemy.chargeX = dx / distance;
                enemy.chargeY = dy / distance;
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
              if (enemy.kind === 'fan') this.fireFan(enemy, config.fanCount, config.fanSpread, config.projectileSpeed * 0.8);else this.fire(enemy, this.player, false, enemy.baseDamage, enemy.ratio, config.projectileSpeed, (_crd && noBonuses === void 0 ? (_reportPossibleCrUseOfnoBonuses({
                error: Error()
              }), noBonuses) : noBonuses)());
              enemy.attackClock += config.interval * (enemy.kind === 'fan' ? 1.5 : 1);
            }

            return;
          }

          enemy.contactClock = Math.max(0, enemy.contactClock - dt);

          if (enemy.chargeTime > 0) {
            var oldX = enemy.x,
                oldY = enemy.y;
            enemy.x += enemy.chargeX * 410 * dt;
            enemy.y += enemy.chargeY * 410 * dt;
            enemy.chargeTime -= dt;

            if (segmentDistanceSquared(this.player, {
              x: oldX,
              y: oldY
            }, enemy) <= (enemy.radius + (_crd && RULES === void 0 ? (_reportPossibleCrUseOfRULES({
              error: Error()
            }), RULES) : RULES).playerRadius) ** 2 && enemy.contactClock === 0) {
              this.hitPlayer(enemy.baseDamage * 1.4, enemy.ratio, (_crd && noBonuses === void 0 ? (_reportPossibleCrUseOfnoBonuses({
                error: Error()
              }), noBonuses) : noBonuses)());
              enemy.contactClock = 0.7;
            }
          } else if (enemy.warning > 0) {
            enemy.warning -= dt;

            if (enemy.warning <= 0) {
              enemy.chargeTime = 0.85;
              enemy.attackClock = 2.6;
            }
          } else {
            enemy.attackClock -= dt;

            if (enemy.attackClock <= 0) {
              enemy.chargeX = dx / distance;
              enemy.chargeY = dy / distance;
              enemy.warning = 0.65;
            }
          }
        }

        fireBossVolley(enemy, speed) {
          var direction = Math.atan2(enemy.chargeY, enemy.chargeX);

          for (var offset of (_crd && bossVolleyOffsets === void 0 ? (_reportPossibleCrUseOfbossVolleyOffsets({
            error: Error()
          }), bossVolleyOffsets) : bossVolleyOffsets)(this.run.chapter, this.run.wave, enemy.hp < enemy.maxHp / 2)) {
            var angle = direction + offset;
            this.fire(enemy, {
              x: enemy.x + Math.cos(angle) * 100,
              y: enemy.y + Math.sin(angle) * 100
            }, false, enemy.baseDamage * (this.run.chapter === 'garden' ? 0.55 : 0.75), enemy.ratio, speed, (_crd && noBonuses === void 0 ? (_reportPossibleCrUseOfnoBonuses({
              error: Error()
            }), noBonuses) : noBonuses)());
          }
        }

        fireFan(enemy, count, spread, speed) {
          var angle = enemy.kind === 'boss' ? Math.atan2(enemy.chargeY, enemy.chargeX) : Math.atan2(this.player.y - enemy.y, this.player.x - enemy.x);

          for (var i = 0; i < count; i++) {
            var a = angle + (i - (count - 1) / 2) * spread;
            this.fire(enemy, {
              x: enemy.x + Math.cos(a) * 100,
              y: enemy.y + Math.sin(a) * 100
            }, false, enemy.baseDamage * 0.75, enemy.ratio, speed, (_crd && noBonuses === void 0 ? (_reportPossibleCrUseOfnoBonuses({
              error: Error()
            }), noBonuses) : noBonuses)());
          }
        }

        nearestEnemyInRange(origin, range) {
          var nearest = null,
              best = Infinity;

          for (var enemy of this.enemies) {
            if (enemy.hp <= 0) continue;
            var limit = range + enemy.radius,
                d = distanceSquared(enemy, origin);

            if (d <= limit * limit && d < best) {
              best = d;
              nearest = enemy;
            }
          }

          return nearest;
        }

        nearestEnemy(origin) {
          var nearest = null,
              best = Infinity;

          for (var enemy of this.enemies) {
            if (enemy.hp <= 0) continue;
            var distance = distanceSquared(enemy, origin);

            if (distance < best) {
              best = distance;
              nearest = enemy;
            }
          }

          return nearest;
        }

        fire(origin, target, ally, base, ratio, speed, bonuses, range) {
          if (range === void 0) {
            range = Infinity;
          }

          if (this.projectiles.length >= 480) return;
          if (ally) this.stats.shots++;
          this.cue(ally ? 'playerShot' : 'enemyShot');
          var dx = target.x - origin.x,
              dy = target.y - origin.y,
              length = Math.hypot(dx, dy); // A point-blank overlap still fires down the aim direction, rather than freezing a piercing bolt at its origin.

          var nx = length ? dx / length : Math.cos(this.player.facing),
              ny = length ? dy / length : Math.sin(this.player.facing);
          this.addEffect({
            x: origin.x + nx * 22,
            y: origin.y + ny * 22,
            kind: 'shot',
            radius: ally ? 19 : 14,
            ratio,
            life: 0.12,
            duration: 0.12
          });
          this.projectiles.push({
            id: ++this.sequence,
            x: origin.x,
            y: origin.y,
            vx: nx * speed,
            vy: ny * speed,
            // Enemy bullets have no timer or travel limit. Cull them beyond the active world around the player.
            life: ally ? range / speed : Infinity,
            range: ally ? range : Infinity,
            travelled: 0,
            ally,
            base,
            ratio: (_crd && clone === void 0 ? (_reportPossibleCrUseOfclone({
              error: Error()
            }), clone) : clone)(ratio),
            bonuses: (_crd && clone === void 0 ? (_reportPossibleCrUseOfclone({
              error: Error()
            }), clone) : clone)(bonuses),
            pierces: ally ? (_crd && projectilePierceCount === void 0 ? (_reportPossibleCrUseOfprojectilePierceCount({
              error: Error()
            }), projectilePierceCount) : projectilePierceCount)(ratio) : 0
          });
        }

        updateProjectiles(dt) {
          var _this = this;

          var _loop = function _loop(shot) {
            if (shot.life <= 0) return 0; // continue

            var previous = {
              x: shot.x,
              y: shot.y
            };
            var speed = Math.hypot(shot.vx, shot.vy),
                travel = Math.min(speed * dt, Math.max(0, shot.range - shot.travelled));

            if (speed > 0) {
              shot.x += shot.vx / speed * travel;
              shot.y += shot.vy / speed * travel;
            }

            shot.life -= dt;
            shot.travelled += travel;

            if (shot.ally) {
              var targets = _this.enemies.flatMap(enemy => {
                var _shot$hitIds;

                if (enemy.hp <= 0 || (_shot$hitIds = shot.hitIds) != null && _shot$hitIds.has(enemy.id)) return [];
                var time = hitTimeOnSegment(enemy, previous, shot, enemy.radius + 3);
                return time === Infinity ? [] : [{
                  enemy,
                  time
                }];
              });

              targets.sort((a, b) => a.time - b.time || a.enemy.id - b.enemy.id);

              for (var {
                enemy
              } of targets) {
                var _shot$hitIds2;

                _this.hitEnemy(enemy, shot.base, shot.ratio, shot.bonuses);

                if (!shot.pierces) {
                  shot.life = 0;
                  break;
                }

                ((_shot$hitIds2 = shot.hitIds) != null ? _shot$hitIds2 : shot.hitIds = new Set()).add(enemy.id);
                shot.pierces--;
              }
            } else if (segmentDistanceSquared(_this.player, previous, shot) <= ((_crd && RULES === void 0 ? (_reportPossibleCrUseOfRULES({
              error: Error()
            }), RULES) : RULES).playerRadius + 5) ** 2) {
              _this.hitPlayer(shot.base, shot.ratio, shot.bonuses);

              shot.life = 0;
              if (_this.phase !== 'battle') return 1; // break
            }

            if (shot.travelled >= shot.range) shot.life = 0;
            if (!shot.ally && (Math.abs(shot.x - _this.player.x) > _this.viewportHalfWidth + PROJECTILE_MARGIN || Math.abs(shot.y - _this.player.y) > _this.viewportHalfHeight + PROJECTILE_MARGIN)) shot.life = 0;
          },
              _ret;

          for (var shot of this.projectiles) {
            _ret = _loop(shot);
            if (_ret === 0) continue;
            if (_ret === 1) break;
          }

          this.projectiles = this.projectiles.filter(p => p.life > 0);
        }

        hitEnemy(enemy, base, ratio, bonuses) {
          if (enemy.hp <= 0) return;
          var result = (_crd && damage === void 0 ? (_reportPossibleCrUseOfdamage({
            error: Error()
          }), damage) : damage)(base, ratio, bonuses, enemy.resistance, enemy.immunity);

          if (result.amount <= 0) {
            this.addNumber(enemy, 0, ratio, result.black);
            return;
          }

          this.cue('hit');
          this.stats.dealt += Math.min(enemy.hp, result.amount);
          enemy.hp -= result.amount;
          enemy.hitTime = 0.18;
          (_crd && applyBlueSlow === void 0 ? (_reportPossibleCrUseOfapplyBlueSlow({
            error: Error()
          }), applyBlueSlow) : applyBlueSlow)(enemy.slow, enemy.immunity === 'b' && !result.black ? 0 : ratio.b, 1 + this.modifiers.blueSlow);
          this.addNumber(enemy, result.amount, ratio, result.black);
          this.addEffect({
            x: enemy.x,
            y: enemy.y,
            kind: enemy.hp <= 0 ? 'shatter' : 'hit',
            radius: enemy.hp <= 0 ? 60 : 26,
            ratio,
            life: enemy.hp <= 0 ? 0.45 : 0.22,
            duration: enemy.hp <= 0 ? 0.45 : 0.22
          });

          if (enemy.hp <= 0) {
            this.stats.kills++;
            this.run.waveKills++;
            var reward = this.config.reward * (enemy.kind === 'boss' ? 15 : enemy.elite ? 3 : 1);
            this.run.money += Math.floor(reward * (1 + this.modifiers.coinBonus));
          }
        }

        hitPlayer(base, ratio, bonuses) {
          if (this.phase !== 'battle') return;
          var result = (_crd && damage === void 0 ? (_reportPossibleCrUseOfdamage({
            error: Error()
          }), damage) : damage)(base, ratio, bonuses, this.resistance);
          result.amount *= Math.max(0.5, 1 + this.modifiers.damageTaken);
          this.cue('playerHit');
          this.stats.taken += Math.min(this.player.hp, result.amount);
          this.player.hp = Math.max(0, this.player.hp - result.amount);
          this.player.hitTime = 0.22;
          this.addEffect({
            x: this.player.x,
            y: this.player.y,
            kind: 'hurt',
            radius: 42,
            ratio,
            life: 0.25,
            duration: 0.25
          });
          (_crd && applyBlueSlow === void 0 ? (_reportPossibleCrUseOfapplyBlueSlow({
            error: Error()
          }), applyBlueSlow) : applyBlueSlow)(this.player.slow, ratio.b);
          this.addNumber(this.player, result.amount, ratio, result.black);
          if (this.player.hp === 0) this.finishRun('dead', 0);
        }

        removeDeadAndCheckClear() {
          this.enemies = this.enemies.filter(e => e.hp > 0);
          if (this.phase !== 'battle' || this.run.waveKills < this.killQuota) return;
          this.lastWave = _extends({
            wave: this.run.wave,
            seconds: this.waveSeconds,
            coins: this.run.money - this.waveStartMoney,
            hp: this.player.hp
          }, this.stats);
          this.run.completed = this.run.wave;
          var progress = this.profile.chapters[this.run.chapter];
          var previousChapterWave = progress.highestWave,
              previousHighest = this.profile.highestWave;
          this.lastMilestones = [];

          if (this.run.completed === (_crd && TRIAL_WAVES === void 0 ? (_reportPossibleCrUseOfTRIAL_WAVES({
            error: Error()
          }), TRIAL_WAVES) : TRIAL_WAVES)) {
            if (progress.trialClears === 0) {
              this.profile.points += this.chapter.trialBonus;
              this.lastMilestones.push("\u8BD5\u70BC\u9996\u901A\u989D\u5916 +" + this.chapter.trialBonus + " \u6C38\u4E45\u70B9");
              if (this.run.chapter === 'corridor') this.lastMilestones.push('折光庭院已解锁');
            }

            progress.trialClears++;
          }

          if (TALENT_MILESTONES.includes(this.run.completed) && previousChapterWave < this.run.completed) {
            this.lastMilestones.push('首次里程碑 +1 天赋点');
          }

          for (var id of _crd && EQUIPMENT_IDS === void 0 ? (_reportPossibleCrUseOfEQUIPMENT_IDS({
            error: Error()
          }), EQUIPMENT_IDS) : EQUIPMENT_IDS) if ((_crd && EQUIPMENT === void 0 ? (_reportPossibleCrUseOfEQUIPMENT({
            error: Error()
          }), EQUIPMENT) : EQUIPMENT)[id].wave === this.run.completed && previousHighest < this.run.completed) {
            this.lastMilestones.push("\u88C5\u5907\u89E3\u9501\uFF1A" + (_crd && EQUIPMENT === void 0 ? (_reportPossibleCrUseOfEQUIPMENT({
              error: Error()
            }), EQUIPMENT) : EQUIPMENT)[id].name);
          }

          for (var _id of _crd && CHARM_IDS === void 0 ? (_reportPossibleCrUseOfCHARM_IDS({
            error: Error()
          }), CHARM_IDS) : CHARM_IDS) if ((_crd && CHARMS === void 0 ? (_reportPossibleCrUseOfCHARMS({
            error: Error()
          }), CHARMS) : CHARMS)[_id].wave === this.run.completed && previousHighest < this.run.completed) {
            this.lastMilestones.push("\u7B26\u5492\u89E3\u9501\uFF1A" + (_crd && CHARMS === void 0 ? (_reportPossibleCrUseOfCHARMS({
              error: Error()
            }), CHARMS) : CHARMS)[_id].name);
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
            var reward = this.chapter.waves + this.lastFirstClearBonus;
            this.profile.points += reward;
            progress.clears++;
            this.profile.clears++;
            this.cue('victory');
            this.finishRun('victory', reward);
          } else {
            if (this.run.stock) this.run.stock = this.rollStock(this.run.stock.rng, 0);
            this.player.hp = Math.min(this.maxHp, this.player.hp + this.maxHp * 0.15);
            this.cue('waveClear');
            this.beginWave();
          }
        }

        capturePlayer() {
          this.run.resume = {
            x: this.player.x,
            y: this.player.y,
            hp: this.player.hp,
            cooldowns: _extends({}, this.cooldowns)
          };
        }

        saveShopProgress() {
          // Commit kills with their coins so reloading a purchase cannot award the same kills again.
          this.capturePlayer();
          this.syncCheckpoint();
        }

        syncCheckpoint() {
          this.checkpoint = _extends({}, (_crd && clone === void 0 ? (_reportPossibleCrUseOfclone({
            error: Error()
          }), clone) : clone)(this.run), {
            wave: this.run.completed
          });
          this.revision++;
        }

        finishRun(phase, reward) {
          this.lastReward = reward;
          this.lastChapter = this.run.chapter;
          if (phase !== 'victory') this.lastFirstClearBonus = 0;
          if (phase === 'dead') this.cue('death');
          this.run = (_crd && newRun === void 0 ? (_reportPossibleCrUseOfnewRun({
            error: Error()
          }), newRun) : newRun)(this.profile.selectedChapter);
          this.checkpoint = null;
          this.phase = phase;
          this.clearCombat();
          this.revision++;
        }

        clearCombat() {
          this.enemies = [];
          this.projectiles = [];
          this.effects = [];
          this.numbers = [];
          this.movement = {
            x: 0,
            y: 0
          };
          this.accumulator = 0;
          this.clearAttackInput();
        }

        addNumber(origin, amount, ratio, black) {
          if (this.numbers.length >= 48) this.numbers.shift();
          this.numbers.push({
            x: origin.x,
            y: origin.y + 20,
            amount,
            ratio,
            black,
            life: 0.6
          });
        }

        addEffect(effect) {
          if (this.effects.length >= 100) this.effects.shift();
          this.effects.push(effect);
        }

      });

      _cclegacy._RF.pop();

      _crd = false;
    }
  };
});
//# sourceMappingURL=c331c8e303462a4953986115e6907d830d801096.js.map
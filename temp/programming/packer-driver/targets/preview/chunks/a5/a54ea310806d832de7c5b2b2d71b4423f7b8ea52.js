System.register(["__unresolved_0", "cc", "__unresolved_1", "__unresolved_2"], function (_export, _context) {
  "use strict";

  var _reporterNs, _cclegacy, CHAPTERS, CHAPTER_WAVES, TRIAL_WAVES, isChapterId, rgb, _crd, RULES, SKILLS, COLOR_NAMES, SINGLE, priceAttribute, priceResistance, priceSkill, pricePermanentSkill, WAVE_LAYOUTS, GARDEN_LAYOUTS, EXPEDITION_STAGES;

  function _extends() { _extends = Object.assign ? Object.assign.bind() : function (target) { for (var i = 1; i < arguments.length; i++) { var source = arguments[i]; for (var key in source) { if (Object.prototype.hasOwnProperty.call(source, key)) { target[key] = source[key]; } } } return target; }; return _extends.apply(this, arguments); }

  function expeditionWave(wave, chapter) {
    var garden = chapter === 'garden';
    var stage = Math.min(5, Math.floor((wave - 16) / 10));
    var layout = EXPEDITION_STAGES[chapter][stage];
    var boss = wave % 10 === 0;
    var elite = !boss && wave % 5 === 0;
    var flank = wave % 3 === 0;
    var pattern = boss ? ['boss'] : flank ? [...layout.pattern, 'charger'] : layout.pattern;
    var elapsed = wave - (_crd && TRIAL_WAVES === void 0 ? (_reportPossibleCrUseOfTRIAL_WAVES({
      error: Error()
    }), TRIAL_WAVES) : TRIAL_WAVES);
    return {
      title: boss ? layout.guardian : "" + layout.title + (elite ? ' · 精英' : flank ? ' · 侧袭' : ''),
      pattern,
      boss,
      elite,
      stage: stage + 2,
      count: boss ? 1 : Math.min(26, 15 + stage * 2 + wave % 3),
      hp: 52 * 1.12 ** 4 * 1.31 ** 10 * 1.026 ** elapsed,
      damage: 28 + stage * 2.5 + (elite ? 1 : 0),
      interval: Math.max(1.32, (garden ? 1.85 : 1.75) - stage * 0.07),
      projectileSpeed: 285 + stage * 7,
      reward: 8 + stage * 2,
      resistance: Math.min(290, (garden ? 130 : 102) + elapsed * 3),
      crossResistance: garden ? 48 + stage * 10 : stage * 8,
      fanCount: garden ? 4 + Number(stage >= 3) : 3 + Number(stage >= 3),
      fanSpread: garden ? 0.2 : 0.23
    };
  }
  /** Shared by the warning renderer and the actual boss shot pattern. */


  function bossVolleyOffsets(chapter, wave, enraged) {
    var advanced = Number(wave >= 50);
    var count = (chapter === 'garden' ? enraged ? 5 : 3 : enraged ? 7 : 5) + advanced * 2;
    var spacing = chapter === 'garden' ? 0.13 : 0.19;
    var lobes = chapter === 'garden' ? [-Math.PI / 3, 0, Math.PI / 3] : [0];
    return lobes.flatMap(offset => Array.from({
      length: count
    }, (_, i) => offset + (i - (count - 1) / 2) * spacing));
  }

  function waveKillQuota(wave, chapter, seed) {
    var config = waveConfig(wave, chapter);
    if (config.boss) return 1;
    var mixed = Math.imul(seed ^ Math.imul(wave, 0x9e3779b1), 0x85ebca6b);
    var variation = ((mixed ^ mixed >>> 16) >>> 0) % 5 - 2;
    return Math.max(4, config.count + variation);
  }

  function waveConfig(wave, chapter) {
    if (chapter === void 0) {
      chapter = 'corridor';
    }

    if (!(_crd && isChapterId === void 0 ? (_reportPossibleCrUseOfisChapterId({
      error: Error()
    }), isChapterId) : isChapterId)(chapter)) throw new RangeError('Invalid chapter');
    if (!Number.isInteger(wave) || wave < 1 || wave > RULES.maxWaves) throw new RangeError('Invalid wave');
    if (wave > (_crd && TRIAL_WAVES === void 0 ? (_reportPossibleCrUseOfTRIAL_WAVES({
      error: Error()
    }), TRIAL_WAVES) : TRIAL_WAVES)) return expeditionWave(wave, chapter);
    var garden = chapter === 'garden';
    var layout = (garden ? GARDEN_LAYOUTS : WAVE_LAYOUTS)[wave - 1];
    return _extends({}, layout, {
      stage: 1,
      count: layout.boss ? 1 : 6 + Math.floor((wave - 1) * 0.7),
      hp: wave <= 5 ? 52 * 1.12 ** (wave - 1) : 52 * 1.12 ** 4 * 1.31 ** (wave - 5),
      damage: wave <= 5 ? 4 + wave * 0.7 : 11 + (wave - 5) * 1.7,
      interval: wave <= 5 ? 2.8 : Math.max(1.25, 2.3 - (wave - 6) * 0.09),
      projectileSpeed: wave <= 5 ? 155 : Math.min(305, 180 + wave * 7),
      reward: 3 + Math.floor((wave - 1) / 3),
      resistance: Math.min(290, (garden ? 40 : 12) + wave * 6),
      crossResistance: garden ? 18 + wave * 2 : 0,
      fanCount: garden ? 4 : 3,
      fanSpread: garden ? 0.2 : 0.23
    });
  }

  function _reportPossibleCrUseOfCHAPTERS(extras) {
    _reporterNs.report("CHAPTERS", "./chapters", _context.meta, extras);
  }

  function _reportPossibleCrUseOfCHAPTER_WAVES(extras) {
    _reporterNs.report("CHAPTER_WAVES", "./chapters", _context.meta, extras);
  }

  function _reportPossibleCrUseOfTRIAL_WAVES(extras) {
    _reporterNs.report("TRIAL_WAVES", "./chapters", _context.meta, extras);
  }

  function _reportPossibleCrUseOfChapterId(extras) {
    _reporterNs.report("ChapterId", "./chapters", _context.meta, extras);
  }

  function _reportPossibleCrUseOfisChapterId(extras) {
    _reporterNs.report("isChapterId", "./chapters", _context.meta, extras);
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

  function _reportPossibleCrUseOfrgb(extras) {
    _reporterNs.report("rgb", "./color", _context.meta, extras);
  }

  _export({
    bossVolleyOffsets: bossVolleyOffsets,
    waveKillQuota: waveKillQuota,
    waveConfig: waveConfig
  });

  return {
    setters: [function (_unresolved_) {
      _reporterNs = _unresolved_;
    }, function (_cc) {
      _cclegacy = _cc.cclegacy;
    }, function (_unresolved_2) {
      CHAPTERS = _unresolved_2.CHAPTERS;
      CHAPTER_WAVES = _unresolved_2.CHAPTER_WAVES;
      TRIAL_WAVES = _unresolved_2.TRIAL_WAVES;
      isChapterId = _unresolved_2.isChapterId;
    }, function (_unresolved_3) {
      rgb = _unresolved_3.rgb;
    }],
    execute: function () {
      _crd = true;

      _cclegacy._RF.push({}, "27684jhzz9Nn5Ub9FiY54kj", "balance", undefined);

      _export("RULES", RULES = {
        width: 1280,
        height: 720,
        maxWaves: _crd && CHAPTER_WAVES === void 0 ? (_reportPossibleCrUseOfCHAPTER_WAVES({
          error: Error()
        }), CHAPTER_WAVES) : CHAPTER_WAVES,
        rebirthWave: 5,
        fixedStep: 1 / 60,
        playerHp: 100,
        playerSpeed: 265,
        playerRadius: 14,
        playerAttackRange: 360,
        baseDamage: 42,
        attacksPerSecond: 4.2,
        bulletSpeed: 810,
        temporaryCap: 20,
        skillCap: 5,
        permanentSkillCap: 10,
        attributePrice: 6,
        resistancePrice: 8
      });

      _export("SKILLS", SKILLS = {
        bomb: {
          name: '炸弹',
          cooldown: 3,
          unlockPrice: 20,
          baseDamage: 105,
          range: 430
        },
        pulse: {
          name: '波',
          cooldown: 2.5,
          unlockPrice: 20,
          baseDamage: 70,
          range: 169
        }
      });

      _export("COLOR_NAMES", COLOR_NAMES = {
        r: '红',
        g: '绿',
        b: '蓝',
        k: '黑'
      });

      _export("SINGLE", SINGLE = {
        r: (_crd && rgb === void 0 ? (_reportPossibleCrUseOfrgb({
          error: Error()
        }), rgb) : rgb)(1, 0, 0),
        g: (_crd && rgb === void 0 ? (_reportPossibleCrUseOfrgb({
          error: Error()
        }), rgb) : rgb)(0, 1, 0),
        b: (_crd && rgb === void 0 ? (_reportPossibleCrUseOfrgb({
          error: Error()
        }), rgb) : rgb)(0, 0, 1)
      });

      _export("priceAttribute", priceAttribute = level => Math.ceil(RULES.attributePrice * 1.15 ** level));

      _export("priceResistance", priceResistance = level => Math.ceil(RULES.resistancePrice * 1.15 ** level));

      _export("priceSkill", priceSkill = (key, level) => level === 0 ? SKILLS[key].unlockPrice : 14 + level * 10);

      _export("pricePermanentSkill", pricePermanentSkill = level => 3 + level * 2);

      _export("WAVE_LAYOUTS", WAVE_LAYOUTS = [{
        title: '初见赤晶',
        pattern: ['shooter'],
        elite: false
      }, {
        title: '错位弹道',
        pattern: ['shooter'],
        elite: false
      }, {
        title: '交叉火线',
        pattern: ['shooter'],
        elite: false
      }, {
        title: '苍蓝回声',
        pattern: ['shooter'],
        elite: false
      }, {
        title: '精英试炼',
        pattern: ['shooter'],
        elite: true
      }, {
        title: '冲锋预兆',
        pattern: ['charger', 'shooter', 'shooter', 'shooter'],
        elite: false
      }, {
        title: '散射晶片',
        pattern: ['fan', 'shooter', 'shooter', 'charger'],
        elite: false
      }, {
        title: '侧翼夹击',
        pattern: ['charger', 'shooter', 'fan', 'shooter'],
        elite: false
      }, {
        title: '双重压力',
        pattern: ['fan', 'shooter', 'charger', 'shooter'],
        elite: false
      }, {
        title: '精英回响',
        pattern: ['charger', 'shooter', 'fan', 'shooter'],
        elite: true
      }, {
        title: '密集交织',
        pattern: ['fan', 'shooter', 'charger', 'shooter', 'shooter'],
        elite: false
      }, {
        title: '移动考验',
        pattern: ['charger', 'shooter', 'fan', 'shooter'],
        elite: false
      }, {
        title: '晶阵风暴',
        pattern: ['fan', 'shooter', 'shooter', 'charger'],
        elite: false
      }, {
        title: '终门守卫',
        pattern: ['charger', 'shooter', 'fan', 'shooter'],
        elite: true
      }, {
        title: '回廊之心',
        pattern: ['boss'],
        elite: true,
        boss: true
      }]);

      _export("GARDEN_LAYOUTS", GARDEN_LAYOUTS = [{
        title: '翠蓝入口',
        pattern: ['shooter'],
        elite: false
      }, {
        title: '双棱夹击',
        pattern: ['shooter', 'charger', 'shooter'],
        elite: false
      }, {
        title: '初识折射',
        pattern: ['fan', 'shooter', 'shooter'],
        elite: false
      }, {
        title: '蓝晶冲线',
        pattern: ['charger', 'shooter', 'fan', 'shooter'],
        elite: false
      }, {
        title: '庭院守望',
        pattern: ['fan', 'shooter', 'charger'],
        elite: true
      }, {
        title: '绿棱交织',
        pattern: ['fan', 'shooter', 'shooter'],
        elite: false
      }, {
        title: '晶阵侧袭',
        pattern: ['charger', 'fan', 'shooter'],
        elite: false
      }, {
        title: '三色回折',
        pattern: ['shooter', 'fan', 'charger', 'shooter'],
        elite: false
      }, {
        title: '折光回旋',
        pattern: ['fan', 'charger', 'shooter'],
        elite: false
      }, {
        title: '棱镜守卫',
        pattern: ['charger', 'fan', 'shooter'],
        elite: true
      }, {
        title: '交错庭径',
        pattern: ['fan', 'shooter', 'charger', 'shooter'],
        elite: false
      }, {
        title: '晶簇包围',
        pattern: ['charger', 'shooter', 'fan'],
        elite: false
      }, {
        title: '折射风暴',
        pattern: ['fan', 'shooter', 'charger', 'shooter'],
        elite: false
      }, {
        title: '棱心前哨',
        pattern: ['fan', 'charger', 'shooter'],
        elite: true
      }, {
        title: '折光棱心',
        pattern: ['boss'],
        elite: true,
        boss: true
      }]);

      EXPEDITION_STAGES = {
        corridor: [{
          title: '远门火线',
          guardian: '远门守卫',
          pattern: ['shooter', 'shooter', 'charger', 'fan']
        }, {
          title: '穿行晶阵',
          guardian: '巡廊之锋',
          pattern: ['charger', 'shooter', 'charger', 'fan']
        }, {
          title: '共振回路',
          guardian: '双回路守卫',
          pattern: ['fan', 'shooter', 'fan', 'charger', 'shooter']
        }, {
          title: '黑曜狭道',
          guardian: '黑曜门核',
          pattern: ['charger', 'charger', 'fan', 'shooter']
        }, {
          title: '断层伏击',
          guardian: '断层巨晶',
          pattern: ['shooter', 'fan', 'charger', 'charger', 'fan']
        }, {
          title: '回声尽头',
          guardian: (_crd && CHAPTERS === void 0 ? (_reportPossibleCrUseOfCHAPTERS({
            error: Error()
          }), CHAPTERS) : CHAPTERS).corridor.finalBossName,
          pattern: ['fan', 'charger', 'shooter', 'fan']
        }],
        garden: [{
          title: '折枝弹径',
          guardian: '折枝守卫',
          pattern: ['fan', 'shooter', 'charger', 'shooter']
        }, {
          title: '双棱围猎',
          guardian: '并棱卫',
          pattern: ['fan', 'fan', 'charger', 'shooter']
        }, {
          title: '逆光花圃',
          guardian: '逆光花核',
          pattern: ['charger', 'fan', 'shooter', 'charger', 'fan']
        }, {
          title: '镜面交织',
          guardian: '镜面守望者',
          pattern: ['fan', 'shooter', 'fan', 'fan', 'charger']
        }, {
          title: '棱网涌动',
          guardian: '棱网统领',
          pattern: ['charger', 'fan', 'charger', 'fan', 'shooter']
        }, {
          title: '万象深处',
          guardian: (_crd && CHAPTERS === void 0 ? (_reportPossibleCrUseOfCHAPTERS({
            error: Error()
          }), CHAPTERS) : CHAPTERS).garden.finalBossName,
          pattern: ['fan', 'fan', 'charger', 'fan', 'shooter']
        }]
      };

      _cclegacy._RF.pop();

      _crd = false;
    }
  };
});
//# sourceMappingURL=a54ea310806d832de7c5b2b2d71b4423f7b8ea52.js.map
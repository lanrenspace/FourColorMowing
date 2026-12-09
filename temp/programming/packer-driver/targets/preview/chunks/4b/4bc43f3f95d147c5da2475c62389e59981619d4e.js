System.register(["__unresolved_0", "cc", "__unresolved_1", "__unresolved_2"], function (_export, _context) {
  "use strict";

  var _reporterNs, _cclegacy, rgb, CHAPTER_IDS, _crd, EQUIPMENT_IDS, CHARM_IDS, TALENT_IDS, EQUIPMENT, CHARMS, TALENTS, TALENT_RESET_COST, TALENT_MILESTONES, newBuild;

  function _extends() { _extends = Object.assign ? Object.assign.bind() : function (target) { for (var i = 1; i < arguments.length; i++) { var source = arguments[i]; for (var key in source) { if (Object.prototype.hasOwnProperty.call(source, key)) { target[key] = source[key]; } } } return target; }; return _extends.apply(this, arguments); }

  function availableTalents(profile) {
    var earned = (_crd && CHAPTER_IDS === void 0 ? (_reportPossibleCrUseOfCHAPTER_IDS({
      error: Error()
    }), CHAPTER_IDS) : CHAPTER_IDS).reduce((total, id) => total + TALENT_MILESTONES.filter(wave => profile.chapters[id].highestWave >= wave).length, 0);
    return earned - profile.build.talents.length;
  }

  function canEquip(profile, item) {
    if (item.kind !== 'equipment' && item.kind !== 'charm' || item.slot !== 0 && item.slot !== 1) return false;
    if (item.id === null) return true;
    var other = item.slot === 0 ? 1 : 0;

    if (item.kind === 'equipment') {
      return EQUIPMENT_IDS.includes(item.id) && profile.highestWave >= EQUIPMENT[item.id].wave && profile.build.equipment[other] !== item.id;
    }

    if (!CHARM_IDS.includes(item.id) || profile.highestWave < CHARMS[item.id].wave) return false;
    var otherCharm = profile.build.charms[other];
    return otherCharm === null || CHARMS[otherCharm].group !== CHARMS[item.id].group;
  }

  function equip(profile, item) {
    if (!canEquip(profile, item)) return false;
    if (item.kind === 'equipment') profile.build.equipment[item.slot] = item.id;else profile.build.charms[item.slot] = item.id;
    return true;
  }

  function canLearnTalent(profile, id) {
    if (!TALENT_IDS.includes(id) || profile.build.talents.includes(id) || availableTalents(profile) <= 0) return false;
    var prerequisite = TALENTS[id].requires;
    return !prerequisite || profile.build.talents.includes(prerequisite);
  }

  function learnTalent(profile, id) {
    if (!canLearnTalent(profile, id)) return false;
    profile.build.talents.push(id);
    return true;
  }

  function resetTalents(profile) {
    if (profile.points < TALENT_RESET_COST || profile.build.talents.length === 0) return false;
    profile.points -= TALENT_RESET_COST;
    profile.build.talents = [];
    return true;
  }

  function buildEffects(build) {
    var totals = {
      increase: 0,
      redIncrease: 0,
      redWeight: 0,
      greenWeight: 0,
      blueWeight: 0,
      attackSpeed: 0,
      skillDamage: 0,
      damageTaken: 0,
      maxHp: 0,
      moveSpeed: 0,
      coinBonus: 0,
      blueSlow: 0,
      cooldownReduction: 0,
      blackIncrease: 0
    };
    var sources = [...build.equipment.flatMap(id => id ? [EQUIPMENT[id]] : []), ...build.charms.flatMap(id => id ? [CHARMS[id]] : []), ...build.talents.map(id => TALENTS[id])];

    for (var {
      effects
    } of sources) {
      for (var key of Object.keys(effects)) {
        var _effects$key;

        totals[key] += (_effects$key = effects[key]) != null ? _effects$key : 0;
      }
    }

    return _extends({}, totals, {
      colorIncrease: (_crd && rgb === void 0 ? (_reportPossibleCrUseOfrgb({
        error: Error()
      }), rgb) : rgb)(totals.redIncrease),
      colorWeight: (_crd && rgb === void 0 ? (_reportPossibleCrUseOfrgb({
        error: Error()
      }), rgb) : rgb)(totals.redWeight, totals.greenWeight, totals.blueWeight)
    });
  }

  function _reportPossibleCrUseOfProfile(extras) {
    _reporterNs.report("Profile", "./progression", _context.meta, extras);
  }

  function _reportPossibleCrUseOfRGB(extras) {
    _reporterNs.report("RGB", "./color", _context.meta, extras);
  }

  function _reportPossibleCrUseOfrgb(extras) {
    _reporterNs.report("rgb", "./color", _context.meta, extras);
  }

  function _reportPossibleCrUseOfCHAPTER_IDS(extras) {
    _reporterNs.report("CHAPTER_IDS", "./chapters", _context.meta, extras);
  }

  _export({
    availableTalents: availableTalents,
    canEquip: canEquip,
    equip: equip,
    canLearnTalent: canLearnTalent,
    learnTalent: learnTalent,
    resetTalents: resetTalents,
    buildEffects: buildEffects
  });

  return {
    setters: [function (_unresolved_) {
      _reporterNs = _unresolved_;
    }, function (_cc) {
      _cclegacy = _cc.cclegacy;
    }, function (_unresolved_2) {
      rgb = _unresolved_2.rgb;
    }, function (_unresolved_3) {
      CHAPTER_IDS = _unresolved_3.CHAPTER_IDS;
    }],
    execute: function () {
      _crd = true;

      _cclegacy._RF.push({}, "5dc5fyhbQ9Nh5PpgFzFCf0t", "builds", undefined);

      _export("EQUIPMENT_IDS", EQUIPMENT_IDS = ['rubyLens', 'verdantRotor', 'sapphirePrism', 'ivoryPlating', 'blackSeal', 'echoCore']);

      _export("CHARM_IDS", CHARM_IDS = ['wildfire', 'stillwater', 'quickstep', 'echoWard', 'fortune']);

      _export("TALENT_IDS", TALENT_IDS = ['redFocus', 'greenTempo', 'blueControl', 'coreArmor', 'skillResonance', 'salvage', 'prismHeart', 'voidDiscipline']);

      _export("EQUIPMENT", EQUIPMENT = {
        rubyLens: {
          name: '赤曜透镜',
          wave: 20,
          description: '红色属性 +1 · 红色增伤 +10%',
          effects: {
            redWeight: 1,
            redIncrease: 0.1
          }
        },
        verdantRotor: {
          name: '翠速转子',
          wave: 30,
          description: '绿色属性 +1 · 普攻速度 +8%',
          effects: {
            greenWeight: 1,
            attackSpeed: 0.08
          }
        },
        sapphirePrism: {
          name: '苍蓝棱镜',
          wave: 40,
          description: '蓝色属性 +1 · 蓝色减速 +20%',
          effects: {
            blueWeight: 1,
            blueSlow: 0.2
          }
        },
        ivoryPlating: {
          name: '白瓷甲片',
          wave: 50,
          description: '生命 +15，承伤 -5%',
          effects: {
            maxHp: 15,
            damageTaken: -0.05
          }
        },
        blackSeal: {
          name: '黑曜封印',
          wave: 60,
          description: '黑化增伤 +15%',
          effects: {
            blackIncrease: 0.15
          }
        },
        echoCore: {
          name: '回响核心',
          wave: 70,
          description: '技能伤害 +12%，冷却 -5%',
          effects: {
            skillDamage: 0.12,
            cooldownReduction: 0.05
          }
        }
      });

      _export("CHARMS", CHARMS = {
        wildfire: {
          name: '燎原符咒',
          wave: 25,
          group: 'risk',
          description: '全局增伤 +8%，承伤 +5%',
          effects: {
            increase: 0.08,
            damageTaken: 0.05
          }
        },
        stillwater: {
          name: '止水符咒',
          wave: 45,
          group: 'motion',
          description: '蓝色减速 +25%，普攻速度 -5%',
          effects: {
            blueSlow: 0.25,
            attackSpeed: -0.05
          }
        },
        quickstep: {
          name: '疾行符咒',
          wave: 55,
          group: 'motion',
          description: '移动速度 +10%',
          effects: {
            moveSpeed: 0.1
          }
        },
        echoWard: {
          name: '回声护符',
          wave: 60,
          group: 'ward',
          description: '冷却 -10%，生命 +8',
          effects: {
            cooldownReduction: 0.1,
            maxHp: 8
          }
        },
        fortune: {
          name: '丰收符咒',
          wave: 70,
          group: 'risk',
          description: '金币 +25%，承伤 +3%',
          effects: {
            coinBonus: 0.25,
            damageTaken: 0.03
          }
        }
      });

      _export("TALENTS", TALENTS = {
        redFocus: {
          name: '赤色专注',
          description: '红色增伤 +8%',
          effects: {
            redIncrease: 0.08
          }
        },
        greenTempo: {
          name: '翠色节拍',
          description: '普攻速度 +6%',
          effects: {
            attackSpeed: 0.06
          }
        },
        blueControl: {
          name: '苍蓝控制',
          description: '蓝色减速 +15%',
          effects: {
            blueSlow: 0.15
          }
        },
        coreArmor: {
          name: '晶核护壁',
          description: '承伤 -6%',
          requires: 'redFocus',
          effects: {
            damageTaken: -0.06
          }
        },
        skillResonance: {
          name: '战技共鸣',
          description: '技能伤害 +10%',
          requires: 'greenTempo',
          effects: {
            skillDamage: 0.1
          }
        },
        salvage: {
          name: '残片回收',
          description: '金币 +15%',
          requires: 'blueControl',
          effects: {
            coinBonus: 0.15
          }
        },
        prismHeart: {
          name: '棱晶之心',
          description: '生命 +12，移速 +5%',
          requires: 'coreArmor',
          effects: {
            maxHp: 12,
            moveSpeed: 0.05
          }
        },
        voidDiscipline: {
          name: '虚空戒律',
          description: '黑化增伤 +10%，技能冷却 -5%',
          requires: 'skillResonance',
          effects: {
            blackIncrease: 0.1,
            cooldownReduction: 0.05
          }
        }
      });

      _export("TALENT_RESET_COST", TALENT_RESET_COST = 3);

      _export("TALENT_MILESTONES", TALENT_MILESTONES = [15, 40, 70]);

      _export("newBuild", newBuild = () => ({
        equipment: [null, null],
        charms: [null, null],
        talents: []
      }));

      _cclegacy._RF.pop();

      _crd = false;
    }
  };
});
//# sourceMappingURL=4bc43f3f95d147c5da2475c62389e59981619d4e.js.map
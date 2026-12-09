System.register(["__unresolved_0", "cc", "__unresolved_1", "__unresolved_2", "__unresolved_3", "__unresolved_4"], function (_export, _context) {
  "use strict";

  var _reporterNs, _cclegacy, COLORS, normalize, resists, rgb, noBonuses, CHAPTERS, CHAPTER_IDS, CHAPTER_WAVES, TRIAL_WAVES, isChapterId, CHARMS, CHARM_IDS, EQUIPMENT, EQUIPMENT_IDS, TALENTS, TALENT_IDS, availableTalents, buildEffects, newBuild, RULES, priceAttribute, priceResistance, priceSkill, pricePermanentSkill, waveKillQuota, _crd, SAVE_VERSION, newChapterProgress, newProfile, newRun, clone, freshSave, chapterUnlocked, SHOP_ITEMS, SHOP_ITEM_IDS, SHOP_SLOTS, MAX_SHOP_PRICE_STEPS, refreshPrice, integer, object;

  function _extends() { _extends = Object.assign ? Object.assign.bind() : function (target) { for (var i = 1; i < arguments.length; i++) { var source = arguments[i]; for (var key in source) { if (Object.prototype.hasOwnProperty.call(source, key)) { target[key] = source[key]; } } } return target; }; return _extends.apply(this, arguments); }

  function playerColorPoints(profile, run, equipmentWeight) {
    if (equipmentWeight === void 0) {
      equipmentWeight = (_crd && buildEffects === void 0 ? (_reportPossibleCrUseOfbuildEffects({
        error: Error()
      }), buildEffects) : buildEffects)(profile.build).colorWeight;
    }

    var points = (_crd && rgb === void 0 ? (_reportPossibleCrUseOfrgb({
      error: Error()
    }), rgb) : rgb)();

    for (var c of _crd && COLORS === void 0 ? (_reportPossibleCrUseOfCOLORS({
      error: Error()
    }), COLORS) : COLORS) points[c] = profile.attributes[c] + run.attributes[c] + equipmentWeight[c];

    return points;
  }

  function playerRatio(profile, run, equipmentWeight) {
    var points = playerColorPoints(profile, run, equipmentWeight); // The selected starter color only applies while no source supplies a color point.

    if ((_crd && COLORS === void 0 ? (_reportPossibleCrUseOfCOLORS({
      error: Error()
    }), COLORS) : COLORS).every(c => points[c] === 0)) points[profile.mainColor] = 1;
    return (_crd && normalize === void 0 ? (_reportPossibleCrUseOfnormalize({
      error: Error()
    }), normalize) : normalize)(points);
  }

  function playerBonuses(profile, run) {
    var bonuses = (_crd && noBonuses === void 0 ? (_reportPossibleCrUseOfnoBonuses({
      error: Error()
    }), noBonuses) : noBonuses)();

    for (var c of _crd && COLORS === void 0 ? (_reportPossibleCrUseOfCOLORS({
      error: Error()
    }), COLORS) : COLORS) bonuses.colorIncrease[c] = profile.attributes[c] * 0.05 + run.attributes[c] * 0.03;

    return bonuses;
  }

  function playerResistance(profile, run) {
    var result = (_crd && resists === void 0 ? (_reportPossibleCrUseOfresists({
      error: Error()
    }), resists) : resists)();

    for (var c of [...(_crd && COLORS === void 0 ? (_reportPossibleCrUseOfCOLORS({
      error: Error()
    }), COLORS) : COLORS), 'k']) result[c] = Math.min(350, (profile.resistanceLevels[c] + run.resistanceLevels[c]) * 25);

    return result;
  }

  function shopOffer(run, item, profile) {
    if (item.kind === 'attribute') return {
      price: (_crd && priceAttribute === void 0 ? (_reportPossibleCrUseOfpriceAttribute({
        error: Error()
      }), priceAttribute) : priceAttribute)(run.attributes[item.color]),
      capped: run.attributes[item.color] >= (_crd && RULES === void 0 ? (_reportPossibleCrUseOfRULES({
        error: Error()
      }), RULES) : RULES).temporaryCap
    };

    if (item.kind === 'resistance') {
      var _profile$resistanceLe;

      var level = run.resistanceLevels[item.color];
      return {
        price: (_crd && priceResistance === void 0 ? (_reportPossibleCrUseOfpriceResistance({
          error: Error()
        }), priceResistance) : priceResistance)(level),
        capped: level + ((_profile$resistanceLe = profile == null ? void 0 : profile.resistanceLevels[item.color]) != null ? _profile$resistanceLe : 0) >= 14
      };
    }

    return {
      price: (_crd && priceSkill === void 0 ? (_reportPossibleCrUseOfpriceSkill({
        error: Error()
      }), priceSkill) : priceSkill)(item.skill, run.skills[item.skill]),
      capped: run.skills[item.skill] >= (_crd && RULES === void 0 ? (_reportPossibleCrUseOfRULES({
        error: Error()
      }), RULES) : RULES).skillCap
    };
  }

  function buyTemporary(run, profile, item) {
    var offer = shopOffer(run, item, profile);
    if (offer.capped || run.money < offer.price) return false;
    run.money -= offer.price;
    if (item.kind === 'attribute') run.attributes[item.color]++;else if (item.kind === 'resistance') run.resistanceLevels[item.color]++;else run.skills[item.skill]++;
    return true;
  }

  function permanentOffer(profile, item) {
    if (item.kind === 'attribute') return {
      price: 1,
      capped: false
    };
    if (item.kind === 'resistance') return {
      price: 2,
      capped: profile.resistanceLevels[item.color] >= 14
    };
    return {
      price: (_crd && pricePermanentSkill === void 0 ? (_reportPossibleCrUseOfpricePermanentSkill({
        error: Error()
      }), pricePermanentSkill) : pricePermanentSkill)(profile.skills[item.skill]),
      capped: profile.skills[item.skill] >= (_crd && RULES === void 0 ? (_reportPossibleCrUseOfRULES({
        error: Error()
      }), RULES) : RULES).permanentSkillCap
    };
  }

  function buyPermanent(profile, item) {
    var offer = permanentOffer(profile, item);
    if (offer.capped || profile.points < offer.price) return false;
    profile.points -= offer.price;
    if (item.kind === 'attribute') profile.attributes[item.color]++;else if (item.kind === 'resistance') profile.resistanceLevels[item.color]++;else profile.skills[item.skill]++;
    return true;
  }

  function validColors(v, black, cap) {
    return object(v) && (black ? [...(_crd && COLORS === void 0 ? (_reportPossibleCrUseOfCOLORS({
      error: Error()
    }), COLORS) : COLORS), 'k'] : _crd && COLORS === void 0 ? (_reportPossibleCrUseOfCOLORS({
      error: Error()
    }), COLORS) : COLORS).every(c => integer(v[c], cap));
  }

  function validSkills(v, cap) {
    return object(v) && integer(v.bomb, cap) && integer(v.pulse, cap);
  }

  function validBase(value, maxWaves) {
    if (!object(value.profile)) return false;
    var p = value.profile;
    if (!integer(p.points) || !validColors(p.attributes, false, Number.MAX_SAFE_INTEGER) || !validColors(p.resistanceLevels, true, 14) || !validSkills(p.skills, 10) || !(_crd && COLORS === void 0 ? (_reportPossibleCrUseOfCOLORS({
      error: Error()
    }), COLORS) : COLORS).includes(p.mainColor) || !integer(p.highestWave, maxWaves) || !integer(p.rebirths) || !integer(p.clears)) return false;
    if (value.checkpoint === null) return true;
    var r = value.checkpoint;
    return object(r) && integer(r.completed, maxWaves - 1) && r.wave === r.completed && integer(r.money) && validColors(r.attributes, false, 20) && validColors(r.resistanceLevels, true, 14) && validSkills(r.skills, 5);
  }

  function validChapterSave(value, version) {
    var maxWaves = version === 2 ? _crd && TRIAL_WAVES === void 0 ? (_reportPossibleCrUseOfTRIAL_WAVES({
      error: Error()
    }), TRIAL_WAVES) : TRIAL_WAVES : _crd && CHAPTER_WAVES === void 0 ? (_reportPossibleCrUseOfCHAPTER_WAVES({
      error: Error()
    }), CHAPTER_WAVES) : CHAPTER_WAVES;
    if (!validBase(value, maxWaves)) return false;
    var profile = value.profile;
    if (!(_crd && isChapterId === void 0 ? (_reportPossibleCrUseOfisChapterId({
      error: Error()
    }), isChapterId) : isChapterId)(profile.selectedChapter) || !object(profile.chapters)) return false;
    var chapters = profile.chapters;

    for (var id of _crd && CHAPTER_IDS === void 0 ? (_reportPossibleCrUseOfCHAPTER_IDS({
      error: Error()
    }), CHAPTER_IDS) : CHAPTER_IDS) {
      var progress = chapters[id];
      if (!object(progress) || !integer(progress.highestWave, maxWaves) || !integer(progress.clears)) return false;
      if (progress.clears > 0 && progress.highestWave !== maxWaves) return false;
      if (version !== 2 && (!integer(progress.trialClears) || progress.trialClears < progress.clears || progress.trialClears > 0 && progress.highestWave < (_crd && TRIAL_WAVES === void 0 ? (_reportPossibleCrUseOfTRIAL_WAVES({
        error: Error()
      }), TRIAL_WAVES) : TRIAL_WAVES))) return false;
    }

    var chapterProgress = chapters;
    if (profile.clears !== chapterProgress.corridor.clears + chapterProgress.garden.clears || profile.highestWave !== Math.max(...(_crd && CHAPTER_IDS === void 0 ? (_reportPossibleCrUseOfCHAPTER_IDS({
      error: Error()
    }), CHAPTER_IDS) : CHAPTER_IDS).map(id => chapterProgress[id].highestWave))) return false;
    var gardenUnlocked = (version === 2 ? chapterProgress.corridor.clears : chapterProgress.corridor.trialClears) > 0;
    if (!gardenUnlocked && (profile.selectedChapter === 'garden' || chapterProgress.garden.highestWave > 0)) return false;
    if (value.checkpoint === null) return true;
    var run = value.checkpoint;
    return run.chapter === profile.selectedChapter && run.completed < (version === 2 ? _crd && TRIAL_WAVES === void 0 ? (_reportPossibleCrUseOfTRIAL_WAVES({
      error: Error()
    }), TRIAL_WAVES) : TRIAL_WAVES : (_crd && CHAPTERS === void 0 ? (_reportPossibleCrUseOfCHAPTERS({
      error: Error()
    }), CHAPTERS) : CHAPTERS)[profile.selectedChapter].waves);
  }

  function validBuild(profile) {
    var build = profile.build;
    if (!object(build) || !Array.isArray(build.equipment) || build.equipment.length !== 2 || !Array.isArray(build.charms) || build.charms.length !== 2 || !Array.isArray(build.talents)) return false;
    var [first, second] = build.equipment;
    if (first !== null && first === second) return false;

    for (var id of build.equipment) {
      if (id !== null && (!(_crd && EQUIPMENT_IDS === void 0 ? (_reportPossibleCrUseOfEQUIPMENT_IDS({
        error: Error()
      }), EQUIPMENT_IDS) : EQUIPMENT_IDS).includes(id) || profile.highestWave < (_crd && EQUIPMENT === void 0 ? (_reportPossibleCrUseOfEQUIPMENT({
        error: Error()
      }), EQUIPMENT) : EQUIPMENT)[id].wave)) return false;
    }

    for (var _id of build.charms) {
      if (_id !== null && (!(_crd && CHARM_IDS === void 0 ? (_reportPossibleCrUseOfCHARM_IDS({
        error: Error()
      }), CHARM_IDS) : CHARM_IDS).includes(_id) || profile.highestWave < (_crd && CHARMS === void 0 ? (_reportPossibleCrUseOfCHARMS({
        error: Error()
      }), CHARMS) : CHARMS)[_id].wave)) return false;
    }

    var [a, b] = build.charms;
    if (a !== null && b !== null && (_crd && CHARMS === void 0 ? (_reportPossibleCrUseOfCHARMS({
      error: Error()
    }), CHARMS) : CHARMS)[a].group === (_crd && CHARMS === void 0 ? (_reportPossibleCrUseOfCHARMS({
      error: Error()
    }), CHARMS) : CHARMS)[b].group) return false;
    if (new Set(build.talents).size !== build.talents.length || (_crd && availableTalents === void 0 ? (_reportPossibleCrUseOfavailableTalents({
      error: Error()
    }), availableTalents) : availableTalents)(profile) < 0) return false;
    return build.talents.every(id => {
      if (!(_crd && TALENT_IDS === void 0 ? (_reportPossibleCrUseOfTALENT_IDS({
        error: Error()
      }), TALENT_IDS) : TALENT_IDS).includes(id)) return false;
      var prerequisite = (_crd && TALENTS === void 0 ? (_reportPossibleCrUseOfTALENTS({
        error: Error()
      }), TALENTS) : TALENTS)[id].requires;
      return !prerequisite || build.talents.includes(prerequisite);
    });
  }

  function validRunState(run, profile) {
    var {
      seed,
      waveKills,
      stock,
      resume
    } = run;
    if (!integer(waveKills) || seed !== null && !integer(seed, 0xffffffff)) return false;
    if (seed === null) return waveKills === 0 && stock === null && resume === null;
    if (waveKills >= (_crd && waveKillQuota === void 0 ? (_reportPossibleCrUseOfwaveKillQuota({
      error: Error()
    }), waveKillQuota) : waveKillQuota)(run.completed + 1, run.chapter, seed)) return false;
    if (!object(stock) || !integer(stock.rng, 0xffffffff) || !integer(stock.refreshes, MAX_SHOP_PRICE_STEPS) || !Array.isArray(stock.cards) || stock.cards.length !== SHOP_SLOTS) return false;
    var cards = stock.cards.filter(id => id !== null);
    if (new Set(cards).size !== cards.length || !cards.every(id => SHOP_ITEM_IDS.includes(id))) return false;
    if (resume === null) return waveKills === 0;
    return object(resume) && Number.isFinite(resume.x) && Number.isFinite(resume.y) && Number.isFinite(resume.hp) && resume.hp > 0 && resume.hp <= (_crd && RULES === void 0 ? (_reportPossibleCrUseOfRULES({
      error: Error()
    }), RULES) : RULES).playerHp + (_crd && buildEffects === void 0 ? (_reportPossibleCrUseOfbuildEffects({
      error: Error()
    }), buildEffects) : buildEffects)(profile.build).maxHp && object(resume.cooldowns) && ['bomb', 'pulse'].every(key => Number.isFinite(resume.cooldowns[key]) && resume.cooldowns[key] >= 0 && resume.cooldowns[key] <= 3);
  }

  function validateSave(value) {
    return object(value) && value.version === SAVE_VERSION && validChapterSave(value, SAVE_VERSION) && validBuild(value.profile) && (value.checkpoint === null || validRunState(value.checkpoint, value.profile));
  }

  function upgradeRun(checkpoint) {
    if (!checkpoint) return null;
    return _extends({}, checkpoint, {
      seed: null,
      waveKills: 0,
      stock: null,
      resume: null
    });
  }
  /** Legacy trial clears retain chapter access and count toward wave-15 rewards. */


  function migrateSave(value) {
    if (validateSave(value)) return clone(value);
    if (!object(value)) return null;

    if (value.version === 3 && validChapterSave(value, 3) && validBuild(value.profile)) {
      var expedition = clone(value);
      return {
        version: SAVE_VERSION,
        profile: expedition.profile,
        checkpoint: upgradeRun(expedition.checkpoint)
      };
    }

    var trial;

    if (value.version === 1 && validBase(value, _crd && TRIAL_WAVES === void 0 ? (_reportPossibleCrUseOfTRIAL_WAVES({
      error: Error()
    }), TRIAL_WAVES) : TRIAL_WAVES)) {
      var legacy = clone(value);
      var highestWave = legacy.profile.clears > 0 ? _crd && TRIAL_WAVES === void 0 ? (_reportPossibleCrUseOfTRIAL_WAVES({
        error: Error()
      }), TRIAL_WAVES) : TRIAL_WAVES : legacy.profile.highestWave;
      trial = {
        version: 2,
        profile: _extends({}, legacy.profile, {
          highestWave,
          selectedChapter: 'corridor',
          chapters: {
            corridor: {
              highestWave,
              clears: legacy.profile.clears
            },
            garden: {
              highestWave: 0,
              clears: 0
            }
          }
        }),
        checkpoint: legacy.checkpoint ? _extends({}, legacy.checkpoint, {
          chapter: 'corridor'
        }) : null
      };
    } else if (value.version === 2 && validChapterSave(value, 2)) {
      trial = clone(value);
    } else return null;

    var progress = chapter => ({
      highestWave: trial.profile.chapters[chapter].highestWave,
      trialClears: trial.profile.chapters[chapter].clears,
      clears: 0
    });

    var save = {
      version: SAVE_VERSION,
      profile: _extends({}, trial.profile, {
        build: (_crd && newBuild === void 0 ? (_reportPossibleCrUseOfnewBuild({
          error: Error()
        }), newBuild) : newBuild)(),
        clears: 0,
        chapters: {
          corridor: progress('corridor'),
          garden: progress('garden')
        }
      }),
      checkpoint: upgradeRun(trial.checkpoint)
    };
    return validateSave(save) ? save : null;
  }

  function _reportPossibleCrUseOfColorKey(extras) {
    _reporterNs.report("ColorKey", "./color", _context.meta, extras);
  }

  function _reportPossibleCrUseOfCOLORS(extras) {
    _reporterNs.report("COLORS", "./color", _context.meta, extras);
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

  function _reportPossibleCrUseOfnormalize(extras) {
    _reporterNs.report("normalize", "./color", _context.meta, extras);
  }

  function _reportPossibleCrUseOfresists(extras) {
    _reporterNs.report("resists", "./color", _context.meta, extras);
  }

  function _reportPossibleCrUseOfrgb(extras) {
    _reporterNs.report("rgb", "./color", _context.meta, extras);
  }

  function _reportPossibleCrUseOfnoBonuses(extras) {
    _reporterNs.report("noBonuses", "./color", _context.meta, extras);
  }

  function _reportPossibleCrUseOfBonuses(extras) {
    _reporterNs.report("Bonuses", "./color", _context.meta, extras);
  }

  function _reportPossibleCrUseOfChapterId(extras) {
    _reporterNs.report("ChapterId", "./chapters", _context.meta, extras);
  }

  function _reportPossibleCrUseOfCHAPTERS(extras) {
    _reporterNs.report("CHAPTERS", "./chapters", _context.meta, extras);
  }

  function _reportPossibleCrUseOfCHAPTER_IDS(extras) {
    _reporterNs.report("CHAPTER_IDS", "./chapters", _context.meta, extras);
  }

  function _reportPossibleCrUseOfCHAPTER_WAVES(extras) {
    _reporterNs.report("CHAPTER_WAVES", "./chapters", _context.meta, extras);
  }

  function _reportPossibleCrUseOfTRIAL_WAVES(extras) {
    _reporterNs.report("TRIAL_WAVES", "./chapters", _context.meta, extras);
  }

  function _reportPossibleCrUseOfisChapterId(extras) {
    _reporterNs.report("isChapterId", "./chapters", _context.meta, extras);
  }

  function _reportPossibleCrUseOfBuild(extras) {
    _reporterNs.report("Build", "./builds", _context.meta, extras);
  }

  function _reportPossibleCrUseOfCHARMS(extras) {
    _reporterNs.report("CHARMS", "./builds", _context.meta, extras);
  }

  function _reportPossibleCrUseOfCHARM_IDS(extras) {
    _reporterNs.report("CHARM_IDS", "./builds", _context.meta, extras);
  }

  function _reportPossibleCrUseOfEQUIPMENT(extras) {
    _reporterNs.report("EQUIPMENT", "./builds", _context.meta, extras);
  }

  function _reportPossibleCrUseOfEQUIPMENT_IDS(extras) {
    _reporterNs.report("EQUIPMENT_IDS", "./builds", _context.meta, extras);
  }

  function _reportPossibleCrUseOfTALENTS(extras) {
    _reporterNs.report("TALENTS", "./builds", _context.meta, extras);
  }

  function _reportPossibleCrUseOfTALENT_IDS(extras) {
    _reporterNs.report("TALENT_IDS", "./builds", _context.meta, extras);
  }

  function _reportPossibleCrUseOfavailableTalents(extras) {
    _reporterNs.report("availableTalents", "./builds", _context.meta, extras);
  }

  function _reportPossibleCrUseOfbuildEffects(extras) {
    _reporterNs.report("buildEffects", "./builds", _context.meta, extras);
  }

  function _reportPossibleCrUseOfnewBuild(extras) {
    _reporterNs.report("newBuild", "./builds", _context.meta, extras);
  }

  function _reportPossibleCrUseOfRULES(extras) {
    _reporterNs.report("RULES", "./balance", _context.meta, extras);
  }

  function _reportPossibleCrUseOfSkillKey(extras) {
    _reporterNs.report("SkillKey", "./balance", _context.meta, extras);
  }

  function _reportPossibleCrUseOfpriceAttribute(extras) {
    _reporterNs.report("priceAttribute", "./balance", _context.meta, extras);
  }

  function _reportPossibleCrUseOfpriceResistance(extras) {
    _reporterNs.report("priceResistance", "./balance", _context.meta, extras);
  }

  function _reportPossibleCrUseOfpriceSkill(extras) {
    _reporterNs.report("priceSkill", "./balance", _context.meta, extras);
  }

  function _reportPossibleCrUseOfpricePermanentSkill(extras) {
    _reporterNs.report("pricePermanentSkill", "./balance", _context.meta, extras);
  }

  function _reportPossibleCrUseOfwaveKillQuota(extras) {
    _reporterNs.report("waveKillQuota", "./balance", _context.meta, extras);
  }

  _export({
    playerColorPoints: playerColorPoints,
    playerRatio: playerRatio,
    playerBonuses: playerBonuses,
    playerResistance: playerResistance,
    shopOffer: shopOffer,
    buyTemporary: buyTemporary,
    permanentOffer: permanentOffer,
    buyPermanent: buyPermanent,
    validateSave: validateSave,
    migrateSave: migrateSave
  });

  return {
    setters: [function (_unresolved_) {
      _reporterNs = _unresolved_;
    }, function (_cc) {
      _cclegacy = _cc.cclegacy;
    }, function (_unresolved_2) {
      COLORS = _unresolved_2.COLORS;
      normalize = _unresolved_2.normalize;
      resists = _unresolved_2.resists;
      rgb = _unresolved_2.rgb;
      noBonuses = _unresolved_2.noBonuses;
    }, function (_unresolved_3) {
      CHAPTERS = _unresolved_3.CHAPTERS;
      CHAPTER_IDS = _unresolved_3.CHAPTER_IDS;
      CHAPTER_WAVES = _unresolved_3.CHAPTER_WAVES;
      TRIAL_WAVES = _unresolved_3.TRIAL_WAVES;
      isChapterId = _unresolved_3.isChapterId;
    }, function (_unresolved_4) {
      CHARMS = _unresolved_4.CHARMS;
      CHARM_IDS = _unresolved_4.CHARM_IDS;
      EQUIPMENT = _unresolved_4.EQUIPMENT;
      EQUIPMENT_IDS = _unresolved_4.EQUIPMENT_IDS;
      TALENTS = _unresolved_4.TALENTS;
      TALENT_IDS = _unresolved_4.TALENT_IDS;
      availableTalents = _unresolved_4.availableTalents;
      buildEffects = _unresolved_4.buildEffects;
      newBuild = _unresolved_4.newBuild;
    }, function (_unresolved_5) {
      RULES = _unresolved_5.RULES;
      priceAttribute = _unresolved_5.priceAttribute;
      priceResistance = _unresolved_5.priceResistance;
      priceSkill = _unresolved_5.priceSkill;
      pricePermanentSkill = _unresolved_5.pricePermanentSkill;
      waveKillQuota = _unresolved_5.waveKillQuota;
    }],
    execute: function () {
      _crd = true;

      _cclegacy._RF.push({}, "858be7F3NpJ9ZrwMgyOd4GC", "progression", undefined);

      _export("SAVE_VERSION", SAVE_VERSION = 4);

      newChapterProgress = () => ({
        highestWave: 0,
        trialClears: 0,
        clears: 0
      });

      _export("newProfile", newProfile = () => ({
        build: (_crd && newBuild === void 0 ? (_reportPossibleCrUseOfnewBuild({
          error: Error()
        }), newBuild) : newBuild)(),
        selectedChapter: 'corridor',
        chapters: {
          corridor: newChapterProgress(),
          garden: newChapterProgress()
        },
        points: 0,
        attributes: (_crd && rgb === void 0 ? (_reportPossibleCrUseOfrgb({
          error: Error()
        }), rgb) : rgb)(),
        resistanceLevels: (_crd && resists === void 0 ? (_reportPossibleCrUseOfresists({
          error: Error()
        }), resists) : resists)(),
        skills: {
          bomb: 0,
          pulse: 0
        },
        mainColor: 'r',
        highestWave: 0,
        rebirths: 0,
        clears: 0
      }));

      _export("newRun", newRun = function newRun(chapter) {
        if (chapter === void 0) {
          chapter = 'corridor';
        }

        return {
          seed: null,
          waveKills: 0,
          stock: null,
          resume: null,
          chapter,
          wave: 0,
          completed: 0,
          money: 0,
          attributes: (_crd && rgb === void 0 ? (_reportPossibleCrUseOfrgb({
            error: Error()
          }), rgb) : rgb)(),
          resistanceLevels: (_crd && resists === void 0 ? (_reportPossibleCrUseOfresists({
            error: Error()
          }), resists) : resists)(),
          skills: {
            bomb: 0,
            pulse: 0
          }
        };
      });

      _export("clone", clone = value => JSON.parse(JSON.stringify(value)));

      _export("freshSave", freshSave = () => ({
        version: SAVE_VERSION,
        profile: newProfile(),
        checkpoint: null
      }));

      _export("chapterUnlocked", chapterUnlocked = (profile, chapter) => chapter === 'corridor' || profile.chapters.corridor.trialClears > 0);

      _export("SHOP_ITEMS", SHOP_ITEMS = {
        red: {
          kind: 'attribute',
          color: 'r'
        },
        green: {
          kind: 'attribute',
          color: 'g'
        },
        blue: {
          kind: 'attribute',
          color: 'b'
        },
        redGuard: {
          kind: 'resistance',
          color: 'r'
        },
        greenGuard: {
          kind: 'resistance',
          color: 'g'
        },
        blueGuard: {
          kind: 'resistance',
          color: 'b'
        },
        blackGuard: {
          kind: 'resistance',
          color: 'k'
        },
        bomb: {
          kind: 'skill',
          skill: 'bomb'
        },
        pulse: {
          kind: 'skill',
          skill: 'pulse'
        }
      });

      _export("SHOP_ITEM_IDS", SHOP_ITEM_IDS = Object.keys(SHOP_ITEMS));

      _export("SHOP_SLOTS", SHOP_SLOTS = 3);

      _export("MAX_SHOP_PRICE_STEPS", MAX_SHOP_PRICE_STEPS = 5);

      _export("refreshPrice", refreshPrice = stock => 8 + stock.refreshes * 4);

      integer = function integer(v, max) {
        if (max === void 0) {
          max = Number.MAX_SAFE_INTEGER;
        }

        return Number.isSafeInteger(v) && v >= 0 && v <= max;
      };

      object = v => v !== null && typeof v === 'object' && !Array.isArray(v);

      _cclegacy._RF.pop();

      _crd = false;
    }
  };
});
//# sourceMappingURL=8f715834034e319ab731c87f572a61919b2a15b9.js.map
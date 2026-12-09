System.register(["__unresolved_0", "cc", "__unresolved_1"], function (_export, _context) {
  "use strict";

  var _reporterNs, _cclegacy, CHARMS, EQUIPMENT, buildEffects, canEquip, _crd, CHARM_GROUPS;

  function loadoutCard(profile, item, sessionLocked) {
    const spec = item.kind === 'equipment' ? item.id && (_crd && EQUIPMENT === void 0 ? (_reportPossibleCrUseOfEQUIPMENT({
      error: Error()
    }), EQUIPMENT) : EQUIPMENT)[item.id] : item.id && (_crd && CHARMS === void 0 ? (_reportPossibleCrUseOfCHARMS({
      error: Error()
    }), CHARMS) : CHARMS)[item.id];
    if (!spec || !item.id) throw new Error('A loadout card must have an item id');
    const slots = item.kind === 'equipment' ? profile.build.equipment : profile.build.charms;
    const equippedSlot = slots.indexOf(item.id);
    const active = equippedSlot === item.slot,
          unlocked = profile.highestWave >= spec.wave;
    const conflict = item.kind === 'charm' && equippedSlot < 0 && !active && unlocked && !(_crd && canEquip === void 0 ? (_reportPossibleCrUseOfcanEquip({
      error: Error()
    }), canEquip) : canEquip)(profile, item);
    const enabled = !sessionLocked && unlocked && (active || (_crd && canEquip === void 0 ? (_reportPossibleCrUseOfcanEquip({
      error: Error()
    }), canEquip) : canEquip)(profile, item));
    const reason = sessionLocked ? '远征中锁定' : !unlocked ? `第${spec.wave}波解锁` : active ? '点击卸下' : equippedSlot >= 0 ? `已在槽${equippedSlot + 1}` : conflict ? '同组互斥' : `装入槽${item.slot + 1}`;
    return {
      spec,
      active,
      unlocked,
      equippedSlot,
      conflict,
      enabled,
      reason,
      action: active ? { ...item,
        id: null
      } : item
    };
  }

  function loadoutItem(kind, slot, id) {
    return kind === 'equipment' ? {
      kind,
      slot,
      id: id
    } : {
      kind,
      slot,
      id: id
    };
  }
  /** Equipment + charms only: includes all drawbacks, not talents or a fake sample build. */


  function loadoutEffectLines(profile) {
    const e = (_crd && buildEffects === void 0 ? (_reportPossibleCrUseOfbuildEffects({
      error: Error()
    }), buildEffects) : buildEffects)({ ...profile.build,
      talents: []
    });
    const names = [['redWeight', '红色属性', false], ['greenWeight', '绿色属性', false], ['blueWeight', '蓝色属性', false], ['redIncrease', '红色增伤', true], ['increase', '全局增伤', true], ['attackSpeed', '普攻速度', true], ['skillDamage', '技能伤害', true], ['blueSlow', '蓝色降攻速强度', true], ['blackIncrease', '黑化增伤', true], ['damageTaken', '承伤', true], ['maxHp', '生命', false], ['moveSpeed', '移动速度', true], ['cooldownReduction', '冷却缩减', true], ['coinBonus', '金币', true]];
    const parts = names.flatMap(([key, label, percent]) => {
      const value = e[key];
      if (typeof value !== 'number' || Math.abs(value) < 1e-8) return [];
      return [`${label}${value > 0 ? '+' : ''}${Math.round(value * (percent ? 100 : 1))}${percent ? '%' : ''}`];
    });
    if (!parts.length) return ['当前生效：暂无装备 / 符咒加成'];
    const lines = ['当前生效：'];

    for (const part of parts) {
      const last = lines.length - 1,
            join = lines[last].endsWith('：') ? '' : '  |  ';
      if ((lines[last] + join + part).length > 59) lines.push(part);else lines[last] += join + part;
    }

    return lines;
  }

  function _reportPossibleCrUseOfBuildItem(extras) {
    _reporterNs.report("BuildItem", "../core/builds", _context.meta, extras);
  }

  function _reportPossibleCrUseOfBuildSlot(extras) {
    _reporterNs.report("BuildSlot", "../core/builds", _context.meta, extras);
  }

  function _reportPossibleCrUseOfCHARMS(extras) {
    _reporterNs.report("CHARMS", "../core/builds", _context.meta, extras);
  }

  function _reportPossibleCrUseOfCharmId(extras) {
    _reporterNs.report("CharmId", "../core/builds", _context.meta, extras);
  }

  function _reportPossibleCrUseOfEQUIPMENT(extras) {
    _reporterNs.report("EQUIPMENT", "../core/builds", _context.meta, extras);
  }

  function _reportPossibleCrUseOfEquipmentId(extras) {
    _reporterNs.report("EquipmentId", "../core/builds", _context.meta, extras);
  }

  function _reportPossibleCrUseOfbuildEffects(extras) {
    _reporterNs.report("buildEffects", "../core/builds", _context.meta, extras);
  }

  function _reportPossibleCrUseOfcanEquip(extras) {
    _reporterNs.report("canEquip", "../core/builds", _context.meta, extras);
  }

  function _reportPossibleCrUseOfProfile(extras) {
    _reporterNs.report("Profile", "../core/progression", _context.meta, extras);
  }

  _export({
    loadoutCard: loadoutCard,
    loadoutItem: loadoutItem,
    loadoutEffectLines: loadoutEffectLines
  });

  return {
    setters: [function (_unresolved_) {
      _reporterNs = _unresolved_;
    }, function (_cc) {
      _cclegacy = _cc.cclegacy;
    }, function (_unresolved_2) {
      CHARMS = _unresolved_2.CHARMS;
      EQUIPMENT = _unresolved_2.EQUIPMENT;
      buildEffects = _unresolved_2.buildEffects;
      canEquip = _unresolved_2.canEquip;
    }],
    execute: function () {
      _crd = true;

      _cclegacy._RF.push({}, "7eb3areuhxCFpgrLzkn8qQZ", "buildPresentation", undefined);

      _export("CHARM_GROUPS", CHARM_GROUPS = {
        risk: '风险',
        motion: '机动',
        ward: '防护'
      });

      _cclegacy._RF.pop();

      _crd = false;
    }
  };
});
//# sourceMappingURL=c3c2090d53eb2f18c69f2506857a0b4603bc7ae2.js.map
System.register(["cc"], function (_export, _context) {
  "use strict";

  var _cclegacy, _crd, CHAPTER_IDS, TRIAL_WAVES, CHAPTER_WAVES, CHAPTERS, isChapterId;

  return {
    setters: [function (_cc) {
      _cclegacy = _cc.cclegacy;
    }],
    execute: function () {
      _crd = true;

      _cclegacy._RF.push({}, "16b754PUkJFO5s88oWV7PCF", "chapters", undefined);

      /** Stable IDs are stored on disk; display names can change without migrating saves. */
      _export("CHAPTER_IDS", CHAPTER_IDS = ['corridor', 'garden']);

      _export("TRIAL_WAVES", TRIAL_WAVES = 15);

      _export("CHAPTER_WAVES", CHAPTER_WAVES = 70);

      _export("CHAPTERS", CHAPTERS = {
        corridor: {
          id: 'corridor',
          number: 1,
          name: '残响回廊',
          subtitle: '扇形弹幕 · 锁向冲锋',
          description: '从赤晶弹道入门，穿过交叉火线。\n第 15 波击败回廊之心可解锁庭院。',
          waves: CHAPTER_WAVES,
          trialBonus: 5,
          firstClearBonus: 15,
          finalBossName: '回廊终响',
          bossHint: '扇形弹幕 / 锁向冲锋'
        },
        garden: {
          id: 'garden',
          number: 2,
          name: '折光庭院',
          subtitle: '三向折射 · 高抗晶阵',
          description: '绿蓝弹道交织，散射与冲锋更早出现。\n后期需在折射弹幕间寻找通路。',
          waves: CHAPTER_WAVES,
          trialBonus: 8,
          firstClearBonus: 20,
          finalBossName: '万象棱心',
          bossHint: '三向折射 / 锁向冲锋'
        }
      });

      _export("isChapterId", isChapterId = value => CHAPTER_IDS.includes(value));

      _cclegacy._RF.pop();

      _crd = false;
    }
  };
});
//# sourceMappingURL=6f0f6e0380f70210fbd00efc215ccd009e76e2ba.js.map
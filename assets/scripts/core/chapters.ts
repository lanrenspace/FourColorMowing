/** Stable IDs are stored on disk; display names can change without migrating saves. */
export const CHAPTER_IDS = ['corridor', 'garden'] as const;
export type ChapterId = typeof CHAPTER_IDS[number];
export const TRIAL_WAVES = 15;
export const CHAPTER_WAVES = 70;
export interface Chapter {
  id: ChapterId; number: number; name: string; subtitle: string; description: string;
  waves: number; trialBonus: number; firstClearBonus: number; finalBossName: string; bossHint: string;
  /** Data-driven unlock: requires the trial (wave 15) or a full clear of a previous chapter. */
  unlock?: { after: ChapterId; trial: boolean; hint: string };
}
export const CHAPTERS: Record<ChapterId, Chapter> = {
  corridor: { id: 'corridor', number: 1, name: '残响回廊', subtitle: '扇形弹幕 · 锁向冲锋',
    description: '从赤晶弹道入门，穿过交叉火线。\n第 15 波击败回廊之心可解锁庭院。',
    waves: CHAPTER_WAVES, trialBonus: 5, firstClearBonus: 15, finalBossName: '回廊终响', bossHint: '扇形弹幕 / 锁向冲锋' },
  garden: { id: 'garden', number: 2, name: '折光庭院', subtitle: '三向折射 · 高抗晶阵',
    description: '绿蓝弹道交织，散射与冲锋更早出现。\n后期需在折射弹幕间寻找通路。',
    waves: CHAPTER_WAVES, trialBonus: 8, firstClearBonus: 20, finalBossName: '万象棱心', bossHint: '三向折射 / 锁向冲锋',
    unlock: { after: 'corridor', trial: true, hint: '回廊第 15 波试炼后解锁' } },
};
export const isChapterId = (value: unknown): value is ChapterId => CHAPTER_IDS.includes(value as ChapterId);

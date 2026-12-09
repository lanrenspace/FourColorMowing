import { StoragePort } from './save';
export interface Preferences { music: number; effects: number; range: 'auto' | 'always' | 'off'; lowEffects: boolean; tutorialSeen: boolean }
export const PREFERENCES_KEY = 'four-color-mowing.preferences.v1';
export const defaultPreferences = (): Preferences => ({ music: 1, effects: 1, range: 'auto', lowEffects: false, tutorialSeen: false });
export function loadPreferences(port: StoragePort): Preferences {
  const value = defaultPreferences();
  try {
    const text = port.get(PREFERENCES_KEY); if (!text) return value;
    const data = JSON.parse(text);
    for (const key of ['music','effects'] as const) if (typeof data[key] === 'number' && Number.isFinite(data[key])) value[key] = Math.max(0, Math.min(1, data[key]));
    if (['auto','always','off'].includes(data.range)) value.range = data.range;
    if (typeof data.lowEffects === 'boolean') value.lowEffects = data.lowEffects;
    if (typeof data.tutorialSeen === 'boolean') value.tutorialSeen = data.tutorialSeen;
  } catch { /* Settings corruption never overwrites game progress. */ }
  return value;
}
export function savePreferences(port: StoragePort, value: Preferences): boolean {
  try { port.set(PREFERENCES_KEY, JSON.stringify(value)); return true; } catch { return false; }
}

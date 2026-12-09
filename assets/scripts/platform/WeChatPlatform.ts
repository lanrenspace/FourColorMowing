import { sys } from 'cc';
import { ControlRect, ScreenInsets } from '../core/controls';
import { StoragePort } from '../core/save';

interface WeChatApi {
  getStorageSync(key: string): unknown;
  setStorageSync(key: string, value: string): void;
  onHide(callback: () => void): void;
  offHide(callback: () => void): void;
  onShow(callback: () => void): void;
  offShow(callback: () => void): void;
  getWindowInfo?(): { windowWidth: number; windowHeight: number; safeArea?: { left: number; right: number; top: number; bottom: number } };
  getMenuButtonBoundingClientRect?(): { left: number; right: number; top: number; bottom: number };
}
export class WeChatPlatform implements StoragePort {
  private readonly wx = (globalThis as unknown as { wx?: WeChatApi }).wx;
  readonly isWeChat = !!this.wx;
  get(key: string): string | null {
    if (this.wx) {
      const value = this.wx.getStorageSync(key);
      if (value === undefined || value === null || value === '') return null;
      return typeof value === 'string' ? value : JSON.stringify(value);
    }
    return sys.localStorage.getItem(key);
  }
  set(key: string, value: string): void {
    if (this.wx) this.wx.setStorageSync(key, value);
    else sys.localStorage.setItem(key, value);
  }
  listen(hide: () => void, show: () => void): () => void {
    if (!this.wx) return () => {};
    this.wx.onHide(hide); this.wx.onShow(show);
    return () => { this.wx!.offHide(hide); this.wx!.offShow(show); };
  }
  /** Window/CSS pixels, never framebuffer pixels. Native menu is a top-only obstacle. */
  combatScreen(): { width: number; height: number; insets: Partial<ScreenInsets>; menu?: ControlRect } | null {
    try {
      const info = this.wx?.getWindowInfo?.();
      if (!info || !Number.isFinite(info.windowWidth) || !Number.isFinite(info.windowHeight) || info.windowWidth <= 0 || info.windowHeight <= 0) return null;
      const area = info.safeArea;
      let menu: ControlRect | undefined;
      try {
        const box = this.wx?.getMenuButtonBoundingClientRect?.();
        if (box) menu = { x: box.left, y: box.top, width: box.right-box.left, height: box.bottom-box.top };
      } catch { /* Safe-area information remains usable when the optional menu API fails. */ }
      return { width: info.windowWidth, height: info.windowHeight, insets: area
        ? { left: area.left, right: info.windowWidth-area.right, top: area.top, bottom: info.windowHeight-area.bottom } : {}, menu };
    } catch { return null; }
  }
  /** Legacy lobby margin. Combat uses independent safe edges and menu geometry. */
  rightSafeMargin(): number {
    try {
      const info = this.wx?.getWindowInfo?.();
      const capsule = this.wx?.getMenuButtonBoundingClientRect?.();
      if (!info) return 24;
      const safe = info.safeArea ? info.windowWidth - info.safeArea.right : 0;
      const menu = capsule ? info.windowWidth - capsule.left : 0;
      return Math.max(24, Math.min(230, (safe + menu) / info.windowWidth * 1280));
    } catch { return 140; }
  }
}

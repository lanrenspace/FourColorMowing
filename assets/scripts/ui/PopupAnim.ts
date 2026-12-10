import { _decorator, Component, Node, Tween, tween, UIOpacity, Vec3 } from 'cc';

const { ccclass, property } = _decorator;

@ccclass('PopupAnim')
export class PopupAnim extends Component {
  @property(Node) maskNode: Node | null = null;
  @property(Node) contentNode: Node | null = null;
  @property playOnEnable = true;
  @property openDuration = 0.28;
  @property closeDuration = 0.16;
  @property maskOpacity = 200;
  reducedMotion = false;

  private state: 'idle' | 'opening' | 'closing' = 'idle';
  private maskFade: UIOpacity | null = null;
  private contentFade: UIOpacity | null = null;
  get isAnimating(): boolean { return this.state !== 'idle'; }
  get isClosing(): boolean { return this.state === 'closing'; }

  onEnable(): void {
    if (this.playOnEnable && this.state === 'idle') this.playOpen();
  }

  playOpen(onComplete?: () => void): void {
    this.stopTweens();
    this.state = 'opening';
    this.node.active = true;
    const content = this.contentNode;
    this.maskFade = this.opacityFor(this.maskNode);
    this.contentFade = this.opacityFor(content);
    if (!content || this.reducedMotion || this.openDuration <= 0) {
      if (this.maskFade) this.maskFade.opacity = this.maskOpacity;
      if (this.contentFade) this.contentFade.opacity = 255;
      content?.setScale(1, 1, 1);
      this.state = 'idle';
      onComplete?.();
      return;
    }

    const duration = this.openDuration;
    if (this.maskFade) {
      this.maskFade.opacity = 0;
      tween(this.maskFade).to(duration * 0.8, { opacity: this.maskOpacity }, { easing: 'quadOut' }).start();
    }
    if (this.contentFade) {
      this.contentFade.opacity = 0;
      tween(this.contentFade).to(duration * 0.45, { opacity: 255 }).start();
    }
    content.setScale(0.65, 0.65, 1);
    tween(content)
      .to(duration * 0.65, { scale: new Vec3(1.06, 1.06, 1) }, { easing: 'quadOut' })
      .to(duration * 0.35, { scale: new Vec3(1, 1, 1) }, { easing: 'sineOut' })
      .call(() => { this.state = 'idle'; onComplete?.(); })
      .start();
  }

  playClose(onClosed?: () => void): void {
    if (this.isClosing || !this.node.active) return;
    this.stopTweens();
    this.state = 'closing';
    const finish = () => {
      this.state = 'idle';
      this.node.active = false;
      onClosed?.();
    };
    const content = this.contentNode;
    if (!content || this.reducedMotion || this.closeDuration <= 0) {
      finish();
      return;
    }

    const duration = this.closeDuration;
    if (this.maskFade) tween(this.maskFade).to(duration, { opacity: 0 }, { easing: 'quadIn' }).start();
    if (this.contentFade) tween(this.contentFade).delay(duration * 0.3).to(duration * 0.7, { opacity: 0 }).start();
    tween(content).to(duration, { scale: new Vec3(0.75, 0.75, 1) }, { easing: 'backIn' }).call(finish).start();
  }

  onDisable(): void {
    this.stopTweens();
    this.state = 'idle';
  }

  private opacityFor(node: Node | null): UIOpacity | null {
    return node && (node.getComponent(UIOpacity) ?? node.addComponent(UIOpacity));
  }

  private stopTweens(): void {
    if (this.contentNode) Tween.stopAllByTarget(this.contentNode);
    if (this.maskFade) Tween.stopAllByTarget(this.maskFade);
    if (this.contentFade) Tween.stopAllByTarget(this.contentFade);
  }
}

import { _decorator, Color, Component, Graphics, isValid, Layers, math, Node, tween, Tween, UITransform, UIOpacity, Vec3 } from 'cc';

const { ccclass, property } = _decorator;

@ccclass('BattleFeedbackManager')
export class BattleFeedbackManager extends Component {
  private static _instance: BattleFeedbackManager | null = null;
  public static get instance(): BattleFeedbackManager | null { return this._instance; }

  @property({ type: Node, tooltip: 'Battle world root to shake without moving controls.' })
  public shakeTargetNode: Node | null = null;

  @property({ type: Node, tooltip: 'Optional full-screen vignette node. Leave empty to generate one.' })
  public lowHpVignetteNode: Node | null = null;

  @property({ tooltip: 'Low HP alert threshold.' })
  public lowHpThreshold = 0.3;

  private shakeTimer = 0;
  private shakeDuration = 0;
  private shakeIntensity = 0;
  private readonly currentOffset = new Vec3();
  private vignetteOpacity: UIOpacity | null = null;
  private vignetteGraphics: Graphics | null = null;
  private fade: Tween<UIOpacity> | null = null;
  private lowHpActive = false;
  private pulseTime = 0;
  lowEffects = false;

  onLoad(): void {
    BattleFeedbackManager._instance = this;
    this.initLowHpVignette();
  }

  onDestroy(): void {
    this.reset();
    this.vignetteGraphics?.node.destroy();
    if (BattleFeedbackManager._instance === this) BattleFeedbackManager._instance = null;
  }

  private initLowHpVignette(): void {
    if (!this.lowHpVignetteNode) {
      const node = new Node('VFX_LowHpVignette');
      node.layer = Layers.Enum.UI_2D;
      node.parent = this.node;
      node.addComponent(UITransform);
      this.vignetteGraphics = node.addComponent(Graphics);
      this.lowHpVignetteNode = node;
      const parent = this.node.getComponent(UITransform);
      this.resizeVignette(parent?.width || 1280, parent?.height || 720);
    }
    this.vignetteOpacity = this.lowHpVignetteNode.getComponent(UIOpacity) || this.lowHpVignetteNode.addComponent(UIOpacity);
    this.vignetteOpacity.opacity = 0;
    this.lowHpVignetteNode.active = false;
  }

  public resizeVignette(width: number, height: number): void {
    const graphics = this.vignetteGraphics;
    if (!graphics) return;
    const transform = graphics.getComponent(UITransform)!;
    if (transform.width === width && transform.height === height) return;
    transform.setContentSize(width, height);
    graphics.clear();
    const layers = 8;
    const maxThickness = Math.min(48, Math.min(width, height) * 0.08);
    for (let i = layers; i > 0; i--) {
      const thickness = maxThickness * i / layers;
      graphics.strokeColor = new Color(255, 35, 65, 35);
      graphics.lineWidth = thickness;
      graphics.rect(-width / 2 + thickness / 2, -height / 2 + thickness / 2, width - thickness, height - thickness);
      graphics.stroke();
    }
  }

  public shakeScreen(intensity = 8, duration = 0.18): void {
    if (!this.shakeTargetNode || this.lowEffects || intensity <= 0 || duration <= 0) return;
    if (this.shakeTimer > 0) {
      this.shakeIntensity = Math.max(this.shakeIntensity, intensity);
      this.shakeDuration = Math.max(this.shakeTimer, duration);
      this.shakeTimer = this.shakeDuration;
    } else {
      this.shakeIntensity = intensity;
      this.shakeDuration = duration;
      this.shakeTimer = duration;
    }
  }

  public updatePlayerHpState(currentHp: number, maxHp: number): void {
    const ratio = maxHp > 0 ? currentHp / maxHp : 0;
    const shouldAlert = ratio > 0 && ratio <= this.lowHpThreshold;
    const opacity = this.vignetteOpacity;
    const node = this.lowHpVignetteNode;
    if (!opacity || !node || this.lowHpActive === shouldAlert) return;
    this.lowHpActive = shouldAlert;
    this.fade?.stop();
    this.fade = null;
    if (shouldAlert) {
      this.pulseTime = 0;
      node.active = true;
    } else {
      this.fade = tween(opacity).to(0.25, { opacity: 0 }).call(() => {
        node.active = false;
        this.fade = null;
      }).start();
    }
  }

  public reset(): void {
    this.resetShake();
    this.fade?.stop();
    this.fade = null;
    this.lowHpActive = false;
    if (isValid(this.vignetteOpacity)) this.vignetteOpacity!.opacity = 0;
    if (isValid(this.lowHpVignetteNode)) this.lowHpVignetteNode!.active = false;
  }

  private resetShake(): void {
    if (this.currentOffset.lengthSqr() && this.shakeTargetNode?.isValid) {
      const position = this.shakeTargetNode.position;
      this.shakeTargetNode.setPosition(position.x - this.currentOffset.x, position.y - this.currentOffset.y, position.z);
    }
    this.currentOffset.set(0, 0, 0);
    this.shakeTimer = 0;
  }

  lateUpdate(dt: number): void {
    if (this.lowEffects && this.shakeTimer > 0) this.resetShake();
    if (this.shakeTimer > 0 && this.shakeTargetNode) {
      const position = this.shakeTargetNode.position;
      const baseX = position.x - this.currentOffset.x;
      const baseY = position.y - this.currentOffset.y;
      this.shakeTimer -= dt;
      if (this.shakeTimer <= 0) {
        this.currentOffset.set(0, 0, 0);
        this.shakeTargetNode.setPosition(baseX, baseY, position.z);
      } else {
        const decay = this.shakeDuration > 0 ? this.shakeTimer / this.shakeDuration : 0;
        const amplitude = this.shakeIntensity * decay;
        this.currentOffset.set(math.randomRange(-amplitude, amplitude), math.randomRange(-amplitude, amplitude), 0);
        this.shakeTargetNode.setPosition(baseX + this.currentOffset.x, baseY + this.currentOffset.y, position.z);
      }
    }
    if (this.lowHpActive && this.vignetteOpacity) {
      this.pulseTime += dt * 5.5;
      const wave = this.lowEffects ? 0.5 : (Math.sin(this.pulseTime) + 1) * 0.5;
      this.vignetteOpacity.opacity = Math.round(math.lerp(85, 230, wave));
    }
  }
}

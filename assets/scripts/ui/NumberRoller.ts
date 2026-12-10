import { _decorator, Component, Label, Color, Node, Vec3, Tween, tween } from 'cc';

const { ccclass, property } = _decorator;

@ccclass('NumberRoller')
export class NumberRoller extends Component {
  @property({ tooltip: '单次滚动的默认持续时间（秒）' })
  public defaultDuration = 0.35;

  @property({ tooltip: '数值变化时启用高亮和弹跳' })
  public highlightOnIncrease = true;

  @property({ tooltip: '数值上涨时的高亮颜色' })
  public increaseColor = new Color(255, 226, 89, 255);

  @property({ tooltip: '数值减少时的高亮颜色' })
  public decreaseColor = new Color(255, 92, 114, 255);

  @property({ tooltip: '数字后的单位（需要时包含空格）' })
  public suffix = '';

  private label: Label | null = null;
  private originColor = new Color();
  private originScale = new Vec3(1, 1, 1);
  private currentDisplayValue = 0;
  private targetValue = 0;
  private readonly rollProxy = { val: 0 };
  private bump: Tween<Node> | null = null;

  onLoad(): void {
    this.label = this.getComponent(Label);
    if (this.label) this.originColor = this.label.color.clone();
    this.originScale = this.node.scale.clone();
  }

  public setImmediate(value: number): void {
    Tween.stopAllByTarget(this.rollProxy);
    this.bump?.stop();
    this.bump = null;
    this.node.setScale(this.originScale);
    this.targetValue = this.rollProxy.val = this.currentDisplayValue = Math.round(value);
    this.updateLabelText(this.currentDisplayValue);
    if (this.label) this.label.color = this.originColor;
  }

  public rollTo(newTargetValue: number, duration = this.defaultDuration): void {
    const target = Math.round(newTargetValue);
    if (target === this.targetValue) return;
    if (duration <= 0) { this.setImmediate(target); return; }

    const isIncrease = target > this.targetValue;
    this.targetValue = target;
    // Retarget the running tween from the interpolated value without jumping on rapid pickups.
    Tween.stopAllByTarget(this.rollProxy);
    if (this.highlightOnIncrease && this.label) {
      this.label.color = isIncrease ? this.increaseColor : this.decreaseColor;
      this.playBumpScale();
    }
    tween(this.rollProxy)
      .to(duration, { val: target }, {
        easing: 'cubicOut',
        onUpdate: () => {
          const rounded = Math.round(this.rollProxy.val);
          if (rounded === this.currentDisplayValue) return;
          this.currentDisplayValue = rounded;
          this.updateLabelText(rounded);
        },
      })
      .call(() => {
        this.currentDisplayValue = target;
        this.updateLabelText(target);
        if (this.label) this.label.color = this.originColor;
      })
      .start();
  }

  onDestroy(): void {
    Tween.stopAllByTarget(this.rollProxy);
    this.bump?.stop();
  }

  private playBumpScale(): void {
    if (this.bump) return;
    const scale = this.originScale;
    this.bump = tween(this.node)
      .to(0.07, { scale: new Vec3(scale.x * 1.16, scale.y * 1.16, scale.z) }, { easing: 'quadOut' })
      .to(0.10, { scale }, { easing: 'backOut' })
      .call(() => { this.bump = null; })
      .start();
  }

  private updateLabelText(value: number): void {
    if (this.label) this.label.string = value.toLocaleString('en-US') + this.suffix;
  }
}

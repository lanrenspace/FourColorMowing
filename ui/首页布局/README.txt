这张新版首页视觉效果图已经整合了我们优化后的三段式布局与所有配套组件：
• 左上与左侧： 精简后的主副标题（留出顶部安全区）+「残响回廊」远征信息卡与【选择章节】/【红色晶核】标签
• 正中央： 保留原有遗迹拱门与三色晶核立体视觉焦点，石台边缘增加了青色全息投影光环
• 右上与右侧： 替换为切角图标化的【设置】与【帮助】按钮、紧凑的「觉醒与构筑」养成面板，以及迁移至右下角右手黄金操作区的【继续远征 · 第 1 波】主行动按钮

以下是生成该“全息投影光幕与动态分层切图素材表”所使用的完整英文设计描述 Prompt:
Create a clean, flat 2D mobile game VFX & holographic pedestal sprite sheet on a solid uniform pure black/dark navy background (#050A10) for a minimalist sci-fi geometric roguelike shooter (Cocos Creator assets), matching the exact cyan holographic projection light-beam cone and pedestal rings shown around the hovering crystal core in the reference image. Strictly NO text, numbers, or labels anywhere in the image, and NO crystal core inside so the developer can layer these VFX sprites in front of and behind their existing crystal sprite.

Arrange 4 isolated, modular holographic projection VFX layers in a neat single horizontal row with generous spacing (designed for additive blending and code-driven animation in Cocos Creator):

1. Complete Assembled Holographic Light Curtain Preview (完整光幕组装预览): A glowing cyan (#2EE6D6) upward-flaring conical holographic light beam/curtain rising from an isometric/perspective circular glowing energy ring base, featuring delicate vertical light scanlines, faint horizontal holographic scan rings, and tiny rising cyan energy particles.
2. Layer 1 - Upward Holographic Light Cone / Curtain (光幕光束锥体图层): The isolated translucent cyan (#2EE6D6) upward-flaring volumetric light cone with soft vertical gradient fade (brightest at bottom ring, fading smoothly to transparent at top) and subtle vertical holographic scan lines, designed to pulse opacity and scale gently.
3. Layer 2 - Perspective Holographic Base Rings (底座发光全息光环图层): The isolated concentric glowing cyan (#2EE6D6) perspective ellipse energy rings with subtle geometric tick marks and soft bloom glow for the stone pedestal surface, designed to rotate/pulse independently.
4. Layer 3 - Rising Holographic Scan Ring & Spark Particles (上升扫描环与漂浮光点粒子图层): Isolated thin glowing cyan horizontal scan ring and crisp tiny glowing cyan diamond/dot particles rising upward inside the beam cone, designed to animate upward in a continuous loop in Cocos Creator.

Ensure crisp glowing cyan neon energy lines, smooth alpha-friendly gradients against solid #050A10 black background (ideal for Additive / Screen blend mode in Cocos Creator), zero text, and generous spacing around each sprite.

请帮我为首页中央的三色晶核石台添加动态全息光幕特效，按以下节点层级与 Tween 动画实现：

1. **夹心层级结构（在石台节点 `Pedestal_Root` 下按渲染顺序从底到顶排列）**：
   - `VFX_BaseRings`（图层 2：底座透视发光全息光环，铺在石台表面，设置 Y 轴缩放为 0.45 匹配透视角度，持续做缓慢呼吸缩放与透明度脉冲）。
   - `VFX_BackCone`（图层 1：半透明全息光锥后层，放在晶核背后，透明度设为 140，混合模式设为 BlendFactor.SRC_ALPHA + BlendFactor.ONE 实现发光叠加）。
   - `Hero_CrystalCore`（你现有的三色晶核节点，保持在正中间悬浮，做上下 8px、周期 2.4 秒的平滑正弦浮动）。
   - `VFX_FrontScanAndParticles`（图层 3：上升扫描环与漂浮光点，放在晶核正前方遮罩层，混合模式设为 ADD，使用 Tween 控制其从底座位置 Y=0 匀速上升至 Y=140，同时透明度从 255 平滑渐变为 0 后重置循环，模拟全息扫描波纹与能量粒子不断升腾的动态效果）。

以下是生成该普攻 UI 原型与分层切图所使用的完整英文设计描述 Prompt:
Create a clean, flat 2D game UI sprite sheet on a solid uniform dark navy background (#0D1520) showing the standalone 'Basic Attack' (普攻) circular button prototype and its modular sliceable layers for a minimalist sci-fi geometric roguelike shooter mobile game (Cocos Creator assets). Arrange 4 crisp, high-resolution circular UI components in a neat single horizontal row with generous spacing and strictly NO text or labels:

1. Complete Assembled Prototype (Auto-Aim Active State): A sleek golden-amber double-ring circular attack button (#F5C242) with a subtle dark translucent interior and a glowing white-gold geometric crystal shard / projectile emblem in the center, surrounded by a vibrant glowing cyan segmented orbital aura ring (#2EE6D6) with fine tactical tick marks.
2. Layer 1 - Base Golden Button Frame (Empty): The standalone golden-amber double-ring circular button frame with dark translucent interior, empty center for modular assembly.
3. Layer 2 - Center Attack Icon (Isolated): The standalone glowing white-gold geometric crystal shard / projectile emblem on solid dark background.
4. Layer 3 - Outer Cyan Auto-Aim Orbital Ring (Isolated): The standalone glowing cyan segmented orbital aura ring (#2EE6D6) with fine tactical tick marks and empty dark center, designed to rotate or pulse independently around the base button when auto-fire is active.

Ensure strict flat 2D orthographic UI view, crisp glowing neon vector lines, zero text anywhere in the image, and generous solid #0D1520 margin around each circular asset.
如果你要把切出来的这 3 个独立图层组装进 Cocos Creator 的 Btn_Attack 预制体中，建议让 OhMyGame 按以下层级挂载：
• Btn_Attack（按钮根节点，挂载 Button 组件与触摸监听）
	• Ring_AutoAura（图层 3：外圈青色自动索敌轨道光环，自动模式时显示并做缓慢旋转动画；手指按住/手动模式时隐藏）
	• Bg_BaseFrame（图层 1：金色双环基础底框）
	• Icon_Shard（图层 2：中心白金几何晶簇图标，也可替换为“普攻”文字或随武器切换图标）


以下是生成该“手动按住/拖拽状态”橙红色瞄准环切图所使用的完整英文设计描述 Prompt:
Create a clean, flat 2D game UI sprite sheet on a solid uniform dark navy background (#0D1520) showing the standalone 'Manual Hold / Drag Aiming' state (橙红色手动瞄准状态) for the circular Basic Attack button in a minimalist sci-fi geometric roguelike shooter mobile game (Cocos Creator assets). Match the exact proportions, line weights, and vector style of the cyan auto-aim prototype, arranged in a neat single horizontal row of 3 components with generous spacing and strictly NO text or labels:

1. Complete Assembled Manual Aim Prototype: A glowing fiery orange-red double-ring circular attack button (#FF6B2B) with a subtle warm dark interior and a glowing bright orange-gold geometric crystal shard emblem in the center, surrounded by an active fiery orange-red tactical directional aiming ring with a prominent directional chevron / pointer indicator on the top-right edge showing manual aim direction.
2. Layer 1 - Base Orange-Red Button Frame (Empty): The standalone fiery orange-red (#FF6B2B) double-ring circular button frame with dark translucent interior, empty center for modular assembly.
3. Layer 2 - Outer Orange-Red Manual Aiming Directional Ring (Isolated): The standalone glowing fiery orange-red tactical outer ring (#FF6B2B) with sharp geometric tick marks, a directional aiming pointer/chevron protruding on the edge, and an empty dark center, designed to rotate dynamically to match the player's finger drag angle.

Ensure strict flat 2D orthographic UI view, crisp glowing neon vector lines, zero text anywhere in the image, and generous solid #0D1520 margin around each circular asset.
在 Cocos Creator 的 Btn_Attack 预制体中，与之前的青色自动环配合即可实现完整的无感状态切换：
• 默认松手状态（自动索敌）： 激活金色底框 + 青色自动轨道环（持续慢速旋转），战场内显示青色自动索敌虚线。
• 手指按住/拖拽状态（手动接管）： 隐藏青色环，切换为橙红色底框 + 橙红色方向指针环，并根据手指拖拽的弧度实时更新外环的 angle（注意：由于切图中指针默认朝向右上角 45°，代码中设置旋转角度时需加上 -45 度的偏移校正），同时战场内切换为橙红色手动激光瞄准线。
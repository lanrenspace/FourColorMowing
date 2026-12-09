这张设计图涵盖了左侧的「核心武装总览」局外角色穿戴全息预览面板（装备与符咒实时连线核心并汇总全局属性加成）以及右侧的「冲刺残影（疾行特效）」与「受击护盾碎裂反馈」战局视觉规范。

这张玩家角色（RGB 三原色几何核心）状态与分层切图素材表从左到右依次展示了：默认均衡态、红属性主导爆发态、K/黑化形态，以及供程序动态组装的独立核心/指向标/判定圈图层。

Create a clean, flat 2D game character sprite & modular UI state sheet on a solid uniform dark navy background (#0D1520) for a minimalist sci-fi geometric roguelike shooter mobile game (Cocos Creator assets). Match the exact neon geometric vector aesthetic of the previous UI sheets, arranged in a neat single horizontal row of 4 player character states/layers with generous spacing and strictly NO text or labels:

1. Default Balanced State (RGB Trinity Core): A sleek geometric player avatar viewed top-down: a central glowing white-cyan core triangle/prism surrounded by three orbiting interlocking RGB geometric armor petals/blades (one glowing Crimson Red #FF3B5C, one Emerald Green #2EE68A, one Cobalt Blue #3B82F6) and a sharp glowing white-cyan directional nose chevron pointing right (0 degrees) to indicate aiming/facing direction.
2. Red-Dominant Overdrive State (Crimson Aggression): The same geometric core avatar, but the crimson-red geometric blades expand outward with sharp glowing red energy edges and a subtle red tactical outer ring, signifying high Red RGB stack / offensive mode.
3. Blackout / Corruption State (K-Mode): The same geometric core avatar transformed into a sleek dark obsidian-violet silhouette (#8B5CF6 / #1E1B2E) with glowing purple-magenta geometric fracture lines and dark aura shards, representing the 'K / 黑化' mechanic.
4. Modular Isolated Components (For Code Assembly): Side-by-side isolated parts: a clean central glowing white-cyan geometric core ship/triangle, a single glowing directional nose pointer chevron, and a subtle translucent circular player hitbox/range ring.

Ensure strict flat 2D orthographic top-down game view, crisp glowing neon vector lines, zero text anywhere in the image, and generous solid #0D1520 margin around each sprite.


请帮我重构玩家角色预制体 @Player.prefab 及其表现控制脚本 PlayerVisual.ts，实现【RGB 占比与黑化状态动态驱动外甲】的效果：

### 1. 节点层级结构（在 Player 根节点下建立）
- `Player`（根节点，负责物理移动与受击碰撞）
  ├── `Ring_Hitbox`（底层半透明战术判定圆环，视觉大小与实际受击半径一致，提升躲弹幕手感）
  ├── `Body_RotateRoot`（旋转容器，实时朝向当前自动索敌或手动瞄准的角度）
  │     ├── `Armor_Red`（左后侧红色外甲翼片，使用白色/浅灰底图配合 Sprite.color = #FF3B5C，默认 rotation: 120°）
  │     ├── `Armor_Green`（正前方绿色外甲翼片，Sprite.color = #2EE68A，默认 rotation: 0°）
  │     ├── `Armor_Blue`（右后侧蓝色外甲翼片，Sprite.color = #3B82F6，默认 rotation: -120°）
  │     ├── `Core_Prism`（中心白青色几何核心三角，始终保持高亮清晰）
  │     └── `Nose_Chevron`（最前端的发射指向标箭头，随开火后坐力做轻微前后位移反馈）
  └── `Form_Blackout`（黑化专属形态节点，默认隐藏；进入 K/黑化状态时激活并播放暗紫能量扩散动效）

### 2. 动态数值驱动规则（在 PlayerVisual.ts 中实现）
- **常规 RGB 模式（非黑化）：**
  - 接收当前局内的 `rRatio, gRatio, bRatio`（总和为 1.0，如 0.36, 0.32, 0.32）；
  - 三片外甲的缩放比例（`scale`）与向外扩张距离（`offset`）随各自占比动态插值计算（例如占比 33% 时 scale=1.0；占比升至 60% 时 scale 线性平滑放大至 1.35 并提高发光透明度；占比低于 15% 时缩小至 0.75），让玩家不用看左上角数字也能凭角色外甲形态直观感知当前主修色。
- **黑化模式（K-Mode）：**
  - 当触发黑化状态时，平滑淡出 `Armor_Red / Green / Blue`，激活 `Form_Blackout` 暗紫黑化形态并叠加微弱的周期性脉冲呼吸缩放。


  这张纯白色可染色几何外甲翼片（普通态 + 高占比过载爆发态）+ 独立黑化形态（K-Mode）切图素材表已生成。你可以直接将左侧两片纯白底图导入 Cocos Creator，通过修改 Sprite.color 分别染成红（#FF3B5C）、绿（#2EE68A）、蓝（#3B82F6），右侧黑化形态作为 Form_Blackout 独立节点使用。
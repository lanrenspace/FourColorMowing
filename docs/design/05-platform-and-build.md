# 05 · 微信平台、构建与验收

**状态：本次射程/音频源码已由Creator CLI实际导出；微信新版运行和真机验收仍待做。**

## 运行栈

- Cocos Creator 3.8.8，当前选择微信小游戏、landscape、1280×720逻辑UI；不替换为HTML/H5壳。
- 场景入口是`assets/scenes/Main.scene`，由`FourColorGame`创建UI/3D世界/音频节点并管理生命周期。
- `core/`保持引擎独立；微信同步存档与显示安全区只在平台适配层；`audio/`是Cocos实现层。
- 微信导出写到`build/wechatgame`。`build:wechat`保留用户AppID与现有存档结构；`wechat:check`用于配置预检，`wechat:save`只在用户明确同步时导入已填写AppID。

## 推荐检查与构建

本次已用下列命令检查并从Creator 3.8.8实际导出当前源码：

```powershell
npm run check
npm run wechat:check
npm run build:wechat
```

当前`build/wechatgame`包含73个文件（4,044,675字节）；12个WAV已由Creator资源清单解析为AudioClip。构建成功尚不代表手机音频可听或运行流畅。

音频资源由项目资源数据库导入，不要手动改生成的构建文件。Creator若自动生成了`.meta`，保留其UUID。构建后检查`assets/resources/audio`在Creator资源表/导出设置中被包含、运行包中可加载，不要将音乐路径硬编码为打包目录的绝对路径。

## AppID与数据安全

- 个人AppID位于本机配置`config/wechat.local.json`（不纳入版本控制）；构建输出中的游客旧包不是当前正式AppID，也不是本轮新增声音的包。
- 不清数据缓存/存档，不覆盖用户AppID，不伪造导出成功，不自动上传审核。
- 用户改过AppID时先显式同步，再检查并构建。正常构建脚本从本地配置读取，且使用已有Creator 3.8.8。

## 验收边界

- 规则单元测试证明逻辑行为；Creator构建证明可导出；Creator预览证明特定版本桌面渲染。这三者都不能替代微信小游戏工具/实体手机。
- 当前新版必须再次在微信开发者工具编译，检查音频模块、WAV资源、首个用户手势解锁、暂停/恢复及全部游戏交互。
- 手机要验证横屏安全区、32:9/16:9类宽屏技能位置、摇杆和技能多指同时操作、自动接敌不妨碍走位、射程能看懂、音量/静音行为、发热/帧率/内存。
- 若开发者工具显示旧包，只清文件/编译缓存并重新构建，**不要清存档数据缓存**。
- 此次代码完成并非微信真机验收报告；若AppID权限、工具登录、系统音频策略或设备不可用，记录为待办，不要冒称通过。

# game-core Specification

## Purpose
TBD - created by archiving change add-shooting-game-mvp. Update Purpose after archive.
## Requirements
### Requirement: Screen Size
游戏画布 SHALL 使用手机竖屏比例 (390x844)，居中显示在浏览器中。

#### Scenario: Fixed canvas size
- **WHEN** 游戏加载
- **THEN** 画布尺寸为 390x844 像素，居中显示

---

### Requirement: Player Movement
玩家 SHALL 只能左右移动，不能上下移动。

#### Scenario: Left/right movement
- **WHEN** 按下左箭头或 A 键
- **THEN** 玩家向左移动

#### Scenario: Right movement
- **WHEN** 按下右箭头或 D 键
- **THEN** 玩家向右移动

#### Scenario: Screen bounds
- **WHEN** 玩家到达屏幕边缘
- **THEN** 玩家位置被限制在屏幕内

---

### Requirement: Auto Shooting
玩家 SHALL 自动向上发射子弹。

#### Scenario: Continuous fire
- **WHEN** 游戏处于 playing 状态
- **THEN** 玩家按固定射速自动发射子弹

#### Scenario: Multiple bullets spread
- **WHEN** 玩家升级子弹数量
- **THEN** 子弹横向展开发射（如 3 发子弹成扇形）

---

### Requirement: Enemy Behavior
敌人 SHALL 从屏幕上方生成，向下移动，不发射子弹。

#### Scenario: Enemy spawn
- **WHEN** 波次开始
- **THEN** 敌人从屏幕上方随机位置生成

#### Scenario: Enemy movement
- **WHEN** 敌人存活
- **THEN** 敌人持续向下移动

#### Scenario: No enemy shooting
- **WHEN** 敌人存活
- **THEN** 敌人不会发射任何子弹

---

### Requirement: Lose Condition
当敌人到达屏幕底部时，游戏 SHALL 判定为失败。

#### Scenario: Enemy reaches bottom
- **WHEN** 任意敌人 Y 坐标超过屏幕底部
- **THEN** 游戏进入 game over 状态

---

### Requirement: Collision Detection
游戏 SHALL 检测子弹与敌人的碰撞。

#### Scenario: Bullet hits enemy
- **WHEN** 子弹与敌人碰撞
- **THEN** 敌人扣除伤害，子弹消失

#### Scenario: Enemy destroyed
- **WHEN** 敌人 HP 归零
- **THEN** 敌人被移除，玩家获得分数

---

### Requirement: Upgrade System
击杀精英敌人后 SHALL 弹出升级选择界面。

#### Scenario: Elite kill triggers upgrade
- **WHEN** 精英敌人被击杀
- **THEN** 游戏暂停，显示 3 个升级选项

#### Scenario: Upgrade options
- **WHEN** 升级界面显示
- **THEN** 提供以下选项：子弹数量+1（横向展开）、射速提升、伤害提升

#### Scenario: Resume after upgrade
- **WHEN** 玩家选择升级
- **THEN** 应用升级效果，游戏继续

---

### Requirement: Boss Battle
关卡 SHALL 包含一个 Boss 战。

#### Scenario: Boss spawn
- **WHEN** 所有普通波次完成
- **THEN** Boss 从屏幕上方出现

#### Scenario: Boss behavior
- **WHEN** Boss 存活
- **THEN** Boss 缓慢向下移动，拥有高 HP

#### Scenario: Victory condition
- **WHEN** Boss HP 归零
- **THEN** 游戏进入 victory 状态

---

### Requirement: Game States
游戏 SHALL 支持以下状态：menu, playing, paused, gameover, victory。

#### Scenario: Start game
- **WHEN** 在 menu 状态点击开始
- **THEN** 进入 playing 状态

#### Scenario: Pause game
- **WHEN** 在 playing 状态按 ESC
- **THEN** 进入 paused 状态

#### Scenario: Game over
- **WHEN** 敌人到达底部
- **THEN** 进入 gameover 状态，显示最终分数

#### Scenario: Victory
- **WHEN** Boss 被击败
- **THEN** 进入 victory 状态，显示最终分数

---

### Requirement: Data Persistence
游戏 SHALL 使用 Cookie 保存最高分。

#### Scenario: Save high score
- **WHEN** 游戏结束且分数高于历史最高
- **THEN** 新最高分保存到 Cookie

#### Scenario: Load high score
- **WHEN** 游戏加载
- **THEN** 从 Cookie 读取并显示历史最高分

---

### Requirement: Static Deployment
游戏 SHALL 为纯静态文件，可本地运行。

#### Scenario: Local play
- **WHEN** 用户双击 index.html
- **THEN** 游戏可正常运行（无需服务器）

#### Scenario: Share game
- **WHEN** 用户复制游戏文件夹给朋友
- **THEN** 朋友可直接运行游戏


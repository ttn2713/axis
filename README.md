# AXIS

原生 HTML5 Canvas 塔防。当前为 `v2.0.0-alpha`。

## 运行

项目使用原生 ES module，必须通过 HTTP 打开，不能直接双击 `index.html`。

```powershell
python -m http.server 8137
```

然后打开 `http://127.0.0.1:8137/`。

## 测试

单元测试：

```powershell
npm test
```

浏览器行为测试（需要 Python Selenium 和 Chrome）：

```powershell
npm run test:browser
```

## 目录

- `game.js`：入口、输入、模拟、渲染和 DOM 界面；仍在继续拆分。
- `src/config/`：静态数值。
- `src/data/`：关卡数据。
- `src/math/`：方程与几何。
- `src/core/`：运行状态和进度存档。
- `src/systems/`：波次、敌人/Boss 生成、建筑生成、火球范围。
- `tests/`：单元测试和浏览器冒烟测试。

## 当前规则

- 一章三关，核心位于原点。
- 核心血量归零失败；玩家倒地后 3 秒在核心旁复活。
- 敌人以核心为目标，治疗仪修复核心。
- 波次间隔 40 秒，允许重叠。
- 战斗中可以实时建造；配置方程时暂停。
- 玩家等级与 XP 跨关保存，炮塔等级每关重置。
- 炮塔是主要输出，玩家负责补漏和控制。

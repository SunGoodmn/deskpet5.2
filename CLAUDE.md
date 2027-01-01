# DeskPet 桌宠，5.2 四季版
用户说中文，回复用中文，短句、不用术语。工程结构与模块边界见 [AGENTS.md](AGENTS.md)；业务背景先读 `docs/HANDOFF.md`（从“下一版：四季”往后），再读规则总表（没有放进仓库，需要时请用户导出一份）；`docs/总表-冬天.md` 是冬天部分的抄本。规则以总表为准，用户后来当面改的记在 HANDOFF。

## 规矩
- 按总表的“制作分步”一步一步来：每张预览用户看过、定了，才做下一张；第 5 步定了才装进程序。用户现在用的 4.2 不要动
- 预览是单个 HTML：`legacy/previews/<名字>/gen.py` 拼出 `index.html`。滑杆的默认值 = 用户定的数，页面有“复制这组数”
- 不用从 claude.ai 扒出来的代码；雪的计算借 powder-snow（MIT，许可在 `third_party/snowcore/LICENSE`）
- 改了 `src/parts/winter/snow.js`、`man.js`、`ice.js`，改完要 `npm run build` 再跑 `npm run test:unit`、`tests/ci/smoke_ci.py` 和 `tests/soak/soak_winter.py`，别弄坏已经定稿的

## 做到哪了
0 钟和存档 ✔ · 1 雪 ✔ · 2 雪人 ✔ · 3 冰和温泉 ✔ · 4 乌鸦过冬 ✔ · 5 菜和蜂巢 ✔ · **冬天已装进程序，封了 5.0 试用版** · 6 夏 ✔ · 7 秋 ✔ · 8 草垛和火 ✔ · 9 春 ✔ · **四季和新界面已装进程序，封了 5.2**（写法见 `docs/HANDOFF.md` 最后一节）

## 命令
- 第一次：`python3 scripts/setup.py --tools`（装 electron、esbuild、playwright）
- 拼程序：`npm run build` 或 `./scripts/build.sh`　拼预览：`python3 legacy/previews/ice1/gen.py`
- 单元测试：`npm run test:unit`　冒烟测试：`python3 tests/ci/smoke_ci.py`　预览测试：`python3 tests/manual/season-previews/soak_ice.py`
- `scripts/run.sh` 用 xvfb，是给 Linux 写的；本地直接用 `npm start` 开窗口

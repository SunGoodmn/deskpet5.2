# DeskPet 5.2（四季版）

一个基于 Electron 的桌面宠物小世界，包含 **「七月流火」**（乌鸦、蜗牛、蜜蜂、青蛙、菜地与春夏秋冬四季生态）和 **「茶壶蜗牛」** 两种模式，支持多屏显示、托盘控制面板与自动存档恢复。

## 目录结构

```text
.
├── .github/workflows/  # CI 质量门限与自动 Release 流程
├── assets/             # 应用图标与打包资源
│   ├── icons/          # icon.icns / icon.ico
│   └── macos/          # macOS Info.extra.xml
├── docs/               # 规则说明、交接文档与开发记录
├── legacy/             # 历史版本与早期预览归档
│   ├── old/            # 旧版代码
│   └── previews/       # 各阶段独立 HTML 预览与生成脚本
├── scripts/            # 构建、启动、打包与环境安装脚本
├── src/                # 核心源码（由构建脚本生成 app/）
│   ├── parts/          # 各生态模块、季节零件与静态资源
│   ├── gen_main.py     # 生成 Electron 主进程入口 src/main.js
│   ├── build.py        # 组装生成 app/ 目录
│   └── package.json    # 应用元信息与版本号
├── tests/              # Playwright / Electron 自动化测试与冒烟测试
├── third_party/        # 第三方参考与开源许可（powder-snow MIT）
├── tool/               # Electron / 打包工具依赖锁文件
├── CLAUDE.md           # AI 协作规范
├── package.json        # 统一任务入口脚本
└── README.md
```

> 说明：`app/`、`src/main.js` 和 `out/` 均为构建/打包产物，已在 `.gitignore` 中忽略，统一通过构建命令生成。

## 快速开始

### 环境要求

- Node.js >= 20
- Python >= 3.10

### 1. 安装运行与打包工具

```bash
npm run setup:tools
```

如需运行 Playwright 浏览器自动化测试，也可以直接运行：

```bash
python3 scripts/setup.py --tools
```

### 2. 构建应用

```bash
npm run build
# 或在 macOS / Linux 下使用 Shell 脚本：
./scripts/build.sh
```

构建脚本会从 `src/` 生成 `app/` 目录，并自动对生成的 JS 文件执行 `node --check` 语法检查。

### 3. 本地启动

```bash
npm start
```

### 4. 运行测试

```bash
# 快速 CI 冒烟测试（需要 Playwright Chromium）
python3 tests/smoke_ci.py

# 季节时钟与存档容错测试
python3 tests/season.py
```

### 5. 本地打包

```bash
npm run pack:mac   # 生成 out/DeskPet5-<version>-mac-arm64.zip
npm run pack:win   # 生成 out/DeskPet5-<version>-win-x64.zip
npm run pack:all   # 同时打包 macOS 和 Windows
```

> macOS 打包默认使用 ad-hoc 签名；首次打开如遇系统安全提示，可在终端执行 `xattr -dr com.apple.quarantine /Applications/DeskPet5.app` 后打开。

## CI/CD 与发布流程

- **CI 门限（`.github/workflows/ci.yml`）**：每次 Push / PR 到 `main` 时自动触发：
  1. 在 Linux 与 Windows 上从 `src/` 干净构建 `app/`，执行 JS 与 Python 语法校验。
  2. 校验根目录与 `src/package.json` 版本号一致。
  3. 在无头 Chromium 中运行 `tests/smoke_ci.py` 与 `tests/season.py`。
- **自动发布（`.github/workflows/release.yml`）**：推送形如 `v5.2.0` 的 Git Tag 时自动触发：
  1. 校验 Tag 版本号与 `src/package.json` 一致，并先通过冒烟测试门限。
  2. 在 `macos-latest` 与 `windows-latest` 上并行打包生成 `.zip` 与 `SHA256SUMS.txt`。
  3. 自动创建 GitHub Release 并上传产物。

发布新版本示例：

```bash
# 1. 更新 package.json 与 src/package.json 中的 version（如 5.2.1）
# 2. 提交并打 tag
git tag v5.2.1
git push origin v5.2.1
```

## 开源致谢

- 积雪物理模拟借鉴了 `powder-snow`（MIT License，详见 [third_party/snowcore/LICENSE](third_party/snowcore/LICENSE)）。

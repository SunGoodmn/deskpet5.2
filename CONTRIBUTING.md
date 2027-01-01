# 贡献指南（Contributing to DeskPet 5.2）

欢迎参与 DeskPet 5.2 的开发！为保证多人协作顺畅与代码长期可维护，提交 PR 前请遵循以下约定。

## 1. 开发流程

1. 从最新 `main` 切出语义化分支（例如 `feat/spring-flowers`、`fix/win-tray-focus`、`refactor/world-esm`）。
2. 阅读 [AGENTS.md](AGENTS.md) 了解模块边界，避免把无关逻辑塞进同一个大文件，也不要让 `src/` 反向依赖 `legacy/`。
3. 切勿提交构建产物（`/app/`、`/out/`）；它们统一由 `npm run build` 生成。

## 2. 提交前本地必跑检查

```bash
# 1. 从 src/ 重新构建 app/ 并校验全部生成的 JS 语法
npm run build

# 2. 运行零依赖 Node 单元测试（秒级完成）
npm run test:unit

# 3. 如已安装 Playwright，运行 CI 冒烟与季节测试
python3 tests/ci/smoke_ci.py
python3 tests/ci/season.py
```

## 3. 版本号与发布规范

- `package.json` 与 `src/package.json` 的 `version` 必须保持一致（CI 会自动拦截不一致）。
- 发布新版本时，推送与版本号一致的 Tag（例如 `git tag v5.2.1 && git push origin v5.2.1`），GitHub Actions 会自动通过冒烟门限并打包 macOS / Windows / Linux 三平台成品上传至 Release。

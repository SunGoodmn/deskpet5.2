"""Install local development and test dependencies for DeskPet 5.2."""
import os
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def main() -> None:
    os.chdir(ROOT)
    if "--tools" not in sys.argv:
        print("测试脚本已支持自动定位仓库路径，不再需要替换硬编码路径。")
        print("如需安装 Electron / 打包工具 / Playwright 测试依赖，请运行：python3 scripts/setup.py --tools")
        return

    npm = "npm.cmd" if os.name == "nt" else "npm"
    subprocess.check_call([npm, "ci"], cwd=os.path.join(ROOT, "tool"))
    subprocess.check_call([sys.executable, "-m", "pip", "install", "playwright", "pillow"])
    subprocess.check_call([sys.executable, "-m", "playwright", "install", "chromium"])
    print("工具安装完成。")


if __name__ == "__main__":
    main()

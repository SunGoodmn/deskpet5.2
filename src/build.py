"""Compatibility wrapper: delegates build assembly to scripts/build.mjs."""
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def main() -> int:
    return subprocess.call(["node", str(ROOT / "scripts" / "build.mjs")], cwd=str(ROOT))


if __name__ == "__main__":
    raise SystemExit(main())

"""
SHESH9094 MASTER TEST RUNNER

Single entrypoint for the maintained automated test suite.
"""

import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def main():
    command = [
        sys.executable,
        "-m",
        "pytest",
        "-q",
        "tests",
    ]

    print("=" * 70)
    print("SHESH9094 MASTER TEST")
    print("=" * 70)
    print("Running maintained tests under tests/")
    print()

    result = subprocess.run(
        command,
        cwd=ROOT,
        env={**__import__("os").environ, "PYTHONPATH": "backend"},
    )

    print()
    print("=" * 70)
    print(f"MASTER TEST EXIT CODE: {result.returncode}")
    print("=" * 70)

    return result.returncode


if __name__ == "__main__":
    raise SystemExit(main())

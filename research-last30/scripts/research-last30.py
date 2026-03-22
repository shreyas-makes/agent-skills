#!/usr/bin/env python3

from __future__ import annotations

import runpy
import sys
from pathlib import Path


LEGACY_ENTRYPOINT = Path(__file__).with_name("last30days.py")


if __name__ == "__main__":
    sys.argv[0] = str(LEGACY_ENTRYPOINT)
    runpy.run_path(str(LEGACY_ENTRYPOINT), run_name="__main__")

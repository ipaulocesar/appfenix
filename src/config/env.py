"""Simple environment loader to mimic dotenv behaviour without extra dependencies."""
from __future__ import annotations

import os
from pathlib import Path


ENV_FILE = Path(__file__).resolve().parents[1] / ".env"


def load_env() -> None:
    """Load environment variables from a local .env file if present."""
    if not ENV_FILE.exists():
        return

    with ENV_FILE.open("r", encoding="utf-8") as handler:
        for raw_line in handler:
            line = raw_line.strip()
            if not line or line.startswith("#"):
                continue
            if "=" not in line:
                continue
            key, value = line.split("=", 1)
            key = key.strip()
            value = value.strip().strip('"').strip("'")
            os.environ.setdefault(key, value)


__all__ = ["load_env"]

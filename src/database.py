"""SQLite database configuration and helpers."""
from __future__ import annotations

import os
import sqlite3
from pathlib import Path
from typing import Any, Dict, Iterable, List

from .config.env import load_env

load_env()

BASE_DIR = Path(__file__).resolve().parents[1]
DATA_DIR = BASE_DIR / "data"
DATA_DIR.mkdir(exist_ok=True)

DB_STORAGE = os.getenv("DB_STORAGE") or str(DATA_DIR / os.getenv("DB_NAME", "appfenix.db"))
DB_HOST = os.getenv("DB_HOST", "localhost")
DB_PORT = int(os.getenv("DB_PORT", "5432"))
DB_USER = os.getenv("DB_USER", "app_user")
DB_PASSWORD = os.getenv("DB_PASSWORD", "changeme")


def get_connection() -> sqlite3.Connection:
    """Return a sqlite connection enforcing foreign keys."""
    conn = sqlite3.connect(DB_STORAGE)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON;")
    return conn


def run_script(path: Path) -> None:
    conn = get_connection()
    with path.open("r", encoding="utf-8") as handler:
        conn.executescript(handler.read())
    conn.commit()
    conn.close()


def init_db() -> None:
    """Ensure the schema exists."""
    schema_path = BASE_DIR / "src" / "db" / "schema.sql"
    if not schema_path.exists():
        raise FileNotFoundError("Schema definition not found")
    run_script(schema_path)


def fetch_all(query: str, params: Iterable[Any] | None = None) -> List[Dict[str, Any]]:
    conn = get_connection()
    cursor = conn.execute(query, params or [])
    rows = [dict(row) for row in cursor.fetchall()]
    conn.close()
    return rows


def fetch_one(query: str, params: Iterable[Any] | None = None) -> Dict[str, Any] | None:
    conn = get_connection()
    cursor = conn.execute(query, params or [])
    row = cursor.fetchone()
    conn.close()
    return dict(row) if row else None


def execute(query: str, params: Iterable[Any] | None = None) -> int:
    conn = get_connection()
    cursor = conn.execute(query, params or [])
    conn.commit()
    last_id = cursor.lastrowid
    conn.close()
    return last_id


__all__ = [
    "DB_HOST",
    "DB_PORT",
    "DB_USER",
    "DB_PASSWORD",
    "DB_STORAGE",
    "init_db",
    "fetch_all",
    "fetch_one",
    "execute",
]

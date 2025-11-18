"""Utility helpers for building HTTP responses."""
from __future__ import annotations

import json
from typing import Any, Dict, Tuple

_STATUS_TEXT = {
    200: "OK",
    201: "Created",
    400: "Bad Request",
    404: "Not Found",
    500: "Internal Server Error",
}


def _status_line(code: int) -> str:
    return f"{code} {_STATUS_TEXT.get(code, 'OK')}"


def json_response(payload: Dict[str, Any], status: str | int = "200 OK") -> Tuple[bytes, str, list]:
    code = status if isinstance(status, int) else None
    status_line = _status_line(code) if code is not None else status
    body = json.dumps(payload).encode("utf-8")
    headers = [
        ("Content-Type", "application/json; charset=utf-8"),
        ("Content-Length", str(len(body))),
    ]
    return body, status_line, headers


def error_response(message: str, status_code: int = 400) -> Tuple[bytes, str, list]:
    body = json.dumps({"error": message}).encode("utf-8")
    headers = [
        ("Content-Type", "application/json; charset=utf-8"),
        ("Content-Length", str(len(body))),
    ]
    return body, _status_line(status_code), headers


__all__ = ["json_response", "error_response"]

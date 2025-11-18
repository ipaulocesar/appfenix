"""Minimal routing layer for the WSGI application."""
from __future__ import annotations

import json
from typing import Dict

from .repositories.bancas import list_bancas
from .repositories.cambistas import create_cambista
from .repositories.gerentes import create_gerente
from .utils.http import error_response, json_response


def parse_body(environ) -> Dict:
    try:
        length = int(environ.get("CONTENT_LENGTH") or 0)
    except (TypeError, ValueError):
        length = 0
    body_bytes = environ["wsgi.input"].read(length) if length > 0 else b""
    if not body_bytes:
        return {}
    try:
        return json.loads(body_bytes.decode("utf-8"))
    except json.JSONDecodeError as exc:
        raise ValueError("JSON inválido") from exc


def router(environ, start_response):
    method = environ["REQUEST_METHOD"].upper()
    path = environ.get("PATH_INFO", "/")

    try:
        if method == "GET" and path == "/bancas":
            payload = list_bancas()
            body, status, headers = json_response({"bancas": payload})
        elif method == "POST" and path == "/gerentes":
            data = parse_body(environ)
            gerente = create_gerente(data)
            body, status, headers = json_response({"gerente": gerente}, 201)
        elif method == "POST" and path == "/cambistas":
            data = parse_body(environ)
            cambista = create_cambista(data)
            body, status, headers = json_response({"cambista": cambista}, 201)
        else:
            body, status, headers = error_response("Rota não encontrada", 404)
    except ValueError as exc:
        body, status, headers = error_response(str(exc), 400)
    except Exception as exc:  # pylint: disable=broad-except
        body, status, headers = error_response(f"Erro interno: {exc}", 500)

    start_response(status, headers)
    return [body]


__all__ = ["router"]

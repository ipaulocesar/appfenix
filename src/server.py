"""Entry-point for the REST API."""
from __future__ import annotations

import os
from wsgiref.simple_server import make_server

from .config.env import load_env
from .database import DB_HOST, DB_PASSWORD, DB_PORT, DB_STORAGE, DB_USER, init_db
from .routes import router


def create_app():
    load_env()
    init_db()
    return router


def main() -> None:
    app = create_app()
    port = int(os.getenv("APP_PORT", "8080"))
    with make_server("0.0.0.0", port, app) as server:
        print(
            "Servidor iniciado",
            {
                "port": port,
                "db_storage": DB_STORAGE,
                "db_host": DB_HOST,
                "db_port": DB_PORT,
                "db_user": DB_USER,
                "db_password_set": bool(DB_PASSWORD),
            },
        )
        server.serve_forever()


if __name__ == "__main__":
    main()

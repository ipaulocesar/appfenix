"""Utility scripts to seed the database with initial data."""
from __future__ import annotations

from typing import Iterable

from ..database import execute, init_db


DEFAULT_BANCAS = (
    {"nome": "Banca Centro", "cidade": "Fortaleza", "estado": "CE", "status": "ativa"},
    {"nome": "Banca Praia", "cidade": "Recife", "estado": "PE", "status": "ativa"},
)


def seed_bancas(bancas: Iterable[dict] | None = None) -> None:
    init_db()
    for banca in bancas or DEFAULT_BANCAS:
        execute(
            """
            INSERT INTO bancas (nome, cidade, estado, status)
            VALUES (?, ?, ?, ?)
            """,
            (
                banca.get("nome"),
                banca.get("cidade"),
                banca.get("estado"),
                banca.get("status", "ativa"),
            ),
        )


if __name__ == "__main__":
    seed_bancas()

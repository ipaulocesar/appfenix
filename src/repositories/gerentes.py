"""Repository helpers for Gerente entity."""
from __future__ import annotations

import hashlib
from typing import Dict, List, Optional

from ..database import execute, fetch_all, fetch_one


def hash_password(password: str) -> str:
    return hashlib.sha256(password.encode("utf-8")).hexdigest()


def create_gerente(payload: Dict[str, str]) -> Dict[str, str]:
    senha = payload.get("senha")
    if not senha:
        raise ValueError("O campo 'senha' é obrigatório")

    gerente_id = execute(
        """
        INSERT INTO gerentes (nome, email, telefone, senha_hash)
        VALUES (?, ?, ?, ?)
        """,
        (
            payload.get("nome"),
            payload.get("email"),
            payload.get("telefone"),
            hash_password(senha),
        ),
    )
    return get_gerente_by_id(gerente_id)


def get_gerente_by_id(gerente_id: int) -> Optional[Dict[str, str]]:
    return fetch_one("SELECT id, nome, email, telefone, created_at FROM gerentes WHERE id = ?", (gerente_id,))


def list_gerentes() -> List[Dict[str, str]]:
    return fetch_all("SELECT id, nome, email, telefone, created_at FROM gerentes ORDER BY nome")


__all__ = ["create_gerente", "list_gerentes", "get_gerente_by_id"]

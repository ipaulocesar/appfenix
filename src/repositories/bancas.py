"""Repository helpers for Bancas."""
from __future__ import annotations

from typing import Dict, List

from ..database import fetch_all


def list_bancas() -> List[Dict]:
    query = """
    SELECT b.id,
           b.nome,
           b.cidade,
           b.estado,
           b.status,
           b.gerente_id,
           g.nome AS gerente_nome,
           g.email AS gerente_email,
           (
               SELECT COUNT(1)
               FROM cambistas c
               WHERE c.banca_id = b.id
           ) AS total_cambistas
    FROM bancas b
    LEFT JOIN gerentes g ON g.id = b.gerente_id
    ORDER BY b.nome
    """
    return fetch_all(query)


__all__ = ["list_bancas"]

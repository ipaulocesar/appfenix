"""Repository helpers for Cambistas and uploads."""
from __future__ import annotations

from typing import Dict, Iterable, List, Sequence

from ..database import execute, fetch_one


REQUIRED_FIELDS: Sequence[str] = (
    "nome_completo",
    "cpf",
    "banca_id",
)


def create_cambista(payload: Dict) -> Dict:
    for field in REQUIRED_FIELDS:
        if not payload.get(field):
            raise ValueError(f"O campo '{field}' é obrigatório")

    cambista_id = execute(
        """
        INSERT INTO cambistas (
            nome_completo,
            cpf,
            data_nascimento,
            telefone,
            email,
            endereco,
            numero_matricula,
            banca_id,
            gerente_id,
            status,
            documento_identidade_url,
            comprovante_residencia_url,
            foto_url
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """,
        (
            payload.get("nome_completo"),
            payload.get("cpf"),
            payload.get("data_nascimento"),
            payload.get("telefone"),
            payload.get("email"),
            payload.get("endereco"),
            payload.get("numero_matricula"),
            payload.get("banca_id"),
            payload.get("gerente_id"),
            payload.get("status", "pendente"),
            payload.get("documento_identidade_url"),
            payload.get("comprovante_residencia_url"),
            payload.get("foto_url"),
        ),
    )

    uploads = payload.get("uploads") or []
    persist_upload_referencias(cambista_id, uploads)

    return get_cambista(cambista_id)


def persist_upload_referencias(cambista_id: int, uploads: Iterable[Dict]) -> None:
    for upload in uploads:
        if not upload.get("caminho_referencia"):
            continue
        execute(
            """
            INSERT INTO upload_referencias (cambista_id, tipo, caminho_referencia, observacoes)
            VALUES (?, ?, ?, ?)
            """,
            (
                cambista_id,
                upload.get("tipo", "documento"),
                upload.get("caminho_referencia"),
                upload.get("observacoes"),
            ),
        )


def get_cambista(cambista_id: int) -> Dict | None:
    return fetch_one(
        """
        SELECT c.id,
               c.nome_completo,
               c.cpf,
               c.data_nascimento,
               c.telefone,
               c.email,
               c.endereco,
               c.numero_matricula,
               c.banca_id,
               c.gerente_id,
               c.status,
               c.documento_identidade_url,
               c.comprovante_residencia_url,
               c.foto_url,
               c.created_at
        FROM cambistas c
        WHERE c.id = ?
        """,
        (cambista_id,),
    )


__all__ = ["create_cambista", "get_cambista"]

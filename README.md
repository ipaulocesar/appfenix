# appfenix

Serviço REST minimalista em Python 3 que controla bancas, gerentes, cambistas e ocorrências.
O projeto utiliza apenas bibliotecas da própria linguagem para contornar ambientes sem acesso a registries,
mas ainda assim respeita o requisito de conexão configurável via variáveis de ambiente.

## Requisitos
- Python 3.11+

## Configuração
1. Copie o arquivo de exemplo e ajuste as credenciais/conexão do banco.
   ```bash
   cp .env.example .env
   ```
2. (Opcional) Crie um ambiente virtual.
   ```bash
   python -m venv .venv
   source .venv/bin/activate
   ```
3. Popule o banco com algumas bancas iniciais para que os testes sejam mais fáceis.
   ```bash
   python -m src.services.bootstrap
   ```
4. Inicie o servidor REST.
   ```bash
   python -m src.server
   ```

O arquivo `.env` aceita os seguintes campos:

| Variável       | Descrição                                            |
|----------------|------------------------------------------------------|
| `DB_HOST`      | Host do banco de dados (mantido para compatibilidade)|
| `DB_PORT`      | Porta do banco                                       |
| `DB_USER`      | Usuário                                              |
| `DB_PASSWORD`  | Senha                                                |
| `DB_NAME`      | Nome do banco                                       |
| `DB_STORAGE`   | Caminho completo do arquivo SQLite                   |
| `APP_PORT`     | Porta HTTP do servidor                               |

Mesmo utilizando SQLite local, os campos de host/usuário/senha continuam sendo lidos do ambiente,
facilitando a troca futura para um servidor remoto.

## Estrutura do banco
A pasta `src/db/schema.sql` define as tabelas obrigatórias:
- `gerentes`
- `bancas`
- `cambistas`
- `ocorrencias`
- `upload_referencias` (tabela auxiliar que guarda apenas caminhos/URLs dos arquivos enviados)

Os relacionamentos utilizam `FOREIGN KEY` e índices para acelerar as consultas.

## Endpoints REST
| Método | Rota         | Descrição                                                                 |
|--------|--------------|---------------------------------------------------------------------------|
| `POST` | `/gerentes`  | Cria um gerente (seed inicial). Campos: `nome`, `email`, `telefone`, `senha`. |
| `GET`  | `/bancas`    | Lista todas as bancas, incluindo gerente responsável e total de cambistas. |
| `POST` | `/cambistas` | Registra um novo cambista com todos os campos do formulário e uploads.      |

### Exemplo de cadastro de cambista
```json
POST /cambistas
{
  "nome_completo": "Maria Lira",
  "cpf": "12345678901",
  "data_nascimento": "1990-05-20",
  "telefone": "+55 85 99999-0000",
  "email": "maria@example.com",
  "endereco": "Rua das Flores, 100",
  "numero_matricula": "CMB-001",
  "banca_id": 1,
  "gerente_id": 1,
  "status": "pendente",
  "documento_identidade_url": "https://files.exemplo.com/doc1.pdf",
  "comprovante_residencia_url": "https://files.exemplo.com/comp.pdf",
  "foto_url": "https://files.exemplo.com/foto.png",
  "uploads": [
    {"tipo": "documento", "caminho_referencia": "s3://bucket/doc1.pdf"},
    {"tipo": "selfie", "caminho_referencia": "s3://bucket/selfie.png", "observacoes": "Imagem em alta resolução"}
  ]
}
```

Os arquivos não são armazenados no disco pelo serviço; apenas referências (URLs/caminhos) são persistidas na tabela `upload_referencias`.

## Teste rápido das rotas
Com o servidor em execução:
```bash
curl -X POST http://localhost:8080/gerentes \
  -H "Content-Type: application/json" \
  -d '{"nome":"João","email":"joao@example.com","telefone":"85999990000","senha":"123456"}'

curl http://localhost:8080/bancas
```

## Scripts auxiliares
- `python -m src.services.bootstrap`: insere bancas iniciais.

## Próximos passos sugeridos
- Substituir o SQLite por Postgres ou MySQL utilizando as mesmas variáveis de ambiente.
- Adicionar autenticação JWT para proteger os endpoints.
- Incluir testes automatizados de integração.

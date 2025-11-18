# Plano de acesso a credenciais de cambistas

## 1. Mecanismo de armazenamento
- As senhas dos cambistas serão armazenadas em banco de dados apenas em formato criptografado.
- Utilizaremos **AES-256-GCM** para garantir confidencialidade e integridade do dado.
- A chave simétrica `K_cambista` não ficará persistida na aplicação. Ela será provisionada pelo **Gerenciador de Segredos (ex.: Hashicorp Vault ou AWS KMS)** e carregada em memória somente quando o serviço "Vault Adapter" solicitar um decrypt.
- Rotação: `K_cambista` terá validade de 90 dias. Um job de rotação gera nova chave, recriptografa as senhas e invalida a chave antiga.
- Para ambientes locais/homologação, a chave poderá ser definida via variável de ambiente, mas o procedimento deve replicar a mesma interface (Vault Adapter) para manter o código idêntico em produção.

## 2. Endpoint/Tela para o gerente
### Fluxo
1. Gerente acessa a tela "Visualizar credenciais de cambistas" no backoffice.
2. A tela exige **autenticação do gerente** com MFA (senha + token temporário).
3. O gerente informa o login do cambista e confirma a requisição.
4. O backend chama o endpoint `POST /api/v1/credential-access` com payload `{ "cambistaLogin": "string" }` e token do gerente.
5. O serviço valida permissões (feature flag + role `ROLE_VISUALIZAR_SENHA` + MFA recente <= 5 min).
6. O serviço consulta o registro do cambista, obtém o campo `senha_criptografada`, solicita ao Vault Adapter o decrypt com `K_cambista`, registra auditoria e retorna a senha em texto claro.
7. A UI exibe a senha somente uma vez, com botão de "copiar" e banner avisando que o acesso será auditado.

### Considerações de segurança
- Limitar a 3 visualizações por gerente em uma janela de 24h para o mesmo cambista.
- Respostas devem expirar em 60 segundos e nunca ser armazenadas em cache/front-end storage.
- Todas as respostas serão mascaradas no log da aplicação.

## 3. Auditoria
### Eventos a registrar
- Visualização de senha (`PASSWORD_VIEWED`).
- Alteração manual de senha (`PASSWORD_UPDATED`).

### Campos sugeridos
| Campo | Descrição |
| --- | --- |
| `id` | UUID do evento |
| `timestamp` | Data/hora UTC |
| `gerente_id` | Identificador do gerente autenticado |
| `cambista_id` | Referência ao cambista |
| `acao` | Tipo (`PASSWORD_VIEWED`, `PASSWORD_UPDATED`) |
| `origem` | UI, API, script de rotação |
| `justificativa` | Texto opcional preenchido pelo gerente |
| `ip` | IP e user-agent para rastreabilidade |

### Implementação
- Persistir em tabela `auditoria_credenciais` (PostgreSQL) com índices por `cambista_id`, `gerente_id`, `timestamp`.
- Publicar o evento também em Kafka para que o time de compliance possa ingerir em SIEM.
- Dashboard mensal mostra quantidade de visualizações por gerente/cambista.
- Alertas automáticos quando alguém exceder o limite diário ou acessar fora do horário comercial.

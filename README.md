# appfenix

## Visão Geral
O appfenix é uma iniciativa para concentrar, em um único produto, as ferramentas
operacionais necessárias para times que precisam lançar funcionalidades com
ritmo elevado e acompanhá-las em produção. A proposta é disponibilizar uma base
que combina gerenciamento de produtos, acompanhamento de métricas e um painel
de automação para fluxos repetitivos, reduzindo o tempo entre concepção e
entrega de novas experiências digitais.

Além de consolidar os módulos em um único repositório, o projeto procura manter
uma documentação de fácil leitura para orientar contribuidoras e contribuidores
desde o primeiro contato até a publicação em produção.

## Stack Técnica
A stack prevista se baseia em tecnologias amplamente adotadas pela comunidade e
prioriza componentes fáceis de manter e evoluir.

- **Front-end:** React com Vite para desenvolvimento local rápido e testes de
  integração leves.
- **Back-end:** Node.js (Express) para disponibilizar APIs REST simples e
  escaláveis.
- **Banco de dados:** PostgreSQL com Prisma ORM para modelagem consistente e
  migrações versionadas.
- **Infraestrutura:** Docker para padronizar os ambientes e GitHub Actions para
  automações de CI/CD.

> _Observação:_ A stack definitiva pode ser ajustada conforme novas necessidades
surgirem, mas estes componentes representam o ponto de partida atual.

## Dependências Conhecidas
- Node.js 20+ e npm (ou pnpm) para executar o front-end e o back-end.
- Docker 24+ para orquestrar serviços locais (banco de dados, workers, etc.).
- PostgreSQL 15+ (local ou em container) quando o banco precisar ser executado
  fora do Docker.
- Conta no GitHub com acesso a GitHub Actions para pipelines automatizados.

## Como executar
1. **Instale os pré-requisitos:** garanta que Node.js, npm/pnpm e Docker estejam
   instalados.
2. **Clone o repositório:** `git clone git@github.com:sua-organizacao/appfenix.git`
   e execute `cd appfenix`.
3. **Configure variáveis de ambiente:** copie `.env.example` para `.env` e ajuste
   os valores (URLs, credenciais do banco e chaves externas). Caso os arquivos
   ainda não existam, crie-os seguindo o padrão de variáveis utilizado pela
   equipe.
4. **Instale as dependências:** `npm install` (ou `pnpm install`) para cada
   pacote presente (front-end e back-end).
5. **Suba os serviços auxiliares:** `docker compose up -d` para disponibilizar
   banco de dados, caches e outros componentes.
6. **Execute o ambiente local:**
   - Back-end: `npm run dev` dentro do diretório da API.
   - Front-end: `npm run dev` dentro do diretório do aplicativo web.
7. **Rode os testes:** `npm test` para garantir que a contribuição não quebre o
   pipeline.

> Caso esteja adicionando novos módulos, atualize os scripts de execução e as
variáveis de ambiente para manter consistência entre ambientes.

## Roadmap
- [ ] **MVP operacional:** definir os domínios principais, criar as primeiras
  rotas da API e estruturar o front-end com autenticação básica.
- [ ] **Observabilidade:** integrar coleta de métricas de uso, logs centralizados
  e alertas para falhas críticas.
- [ ] **Automação de deploy:** configurar pipelines de CI/CD e ambientes de
  staging/produção com versionamento de infraestrutura.
- [ ] **Documentação colaborativa:** publicar guias de contribuição, padrões de
  código e exemplos de workflows para onboardings mais rápidos.
- [ ] **Integrações externas:** adicionar conectores com ferramentas de CRM,
  billing e comunicação para ampliar os cenários de uso.

Contribuições são bem-vindas! Abra uma issue para discutir novas ideias antes de
abrir um pull request, descrevendo claramente o problema, a motivação e o
impacto esperado.

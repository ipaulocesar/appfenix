# App Fênix · Base de pré-cadastro

Projeto mínimo com front-end em React (via CDN) e backend Node.js puro para demonstrar login e
roteamento protegido para o painel de pré-cadastro.

## Estrutura

```
appfenix/
├─ client/           # SPA em React carregada via CDN
│  ├─ index.html     # ponto de entrada e import das dependências
│  ├─ main.jsx       # componentes, rotas públicas/privadas e lógica de sessão
│  └─ styles.css     # camada visual
└─ server/
   ├─ server.js      # servidor HTTP simples + endpoints de autenticação
   └─ package.json   # script `start`
```

## Pré-requisitos

- Node.js 18+

## Como executar

1. Instale as dependências globais necessárias (nenhuma dependência externa é usada no projeto,
   apenas o runtime do Node).
2. Suba o backend que também serve os arquivos estáticos do front:

```bash
cd server
npm start
```

3. Acesse `http://localhost:4000` no navegador. As bibliotecas React/ReactDOM/Babel são carregadas
   via CDN.

## Fluxo implementado

- **Login controlado**: formulário com validação em tempo real e feedback.
- **Credenciais padrão**: `Admin/Admin` (também validadas no backend com token fake).
- **Sessão local**: token fictício persistido no `localStorage`.
- **Rotas públicas/privadas**: roteamento baseado em hash para liberar o painel apenas após login.
- **Painel de pré-cadastro**: cartão protegido com mensagem e ação de logout.

## Próximos passos sugeridos

- Trocar o backend mínimo por Express ou Laravel, conforme preferido.
- Persistir tokens reais (JWT) e conectar com APIs futuras.
- Evoluir o painel para listar e criar registros de pré-cadastro.

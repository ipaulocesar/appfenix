# App Fênix – Formulário de Cadastro de Prospect

Aplicação front-end 100% estática (HTML, CSS e JavaScript puro) que disponibiliza um formulário completo para cadastro de prospects, com validações básicas, campos condicionais e anexos com armazenamento local provisório dos metadados.

## Funcionalidades

- **Validações essenciais**: campos obrigatórios, máscaras automáticas para telefone e validação básica de URLs.
- **Uploads controlados**: dois inputs para imagens e um para vídeo. Para cada arquivo são salvos metadados (nome, tipo, tamanho e URL temporária) no `localStorage` do navegador.
- **Campos condicionais**: checkbox "Possui dívida?" que exibe/oculta o campo numérico de valor.
- **Ocorridos com grau**: textarea para detalhamento e select de grau (Baixo a Crítico).
- **Vínculo automático com o gerente autenticado**: o payload final sempre inclui o identificador e a banca definidos no objeto `authenticatedManager` dentro de `src/main.js`.
- **Pré-visualização do payload**: após o envio, o JSON pronto para seguir para uma API/backoffice é exibido em tela.

## Estrutura do projeto

```
index.html       # Container principal da aplicação
styles.css       # Estilos modernos responsivos
src/main.js      # Lógica do formulário, validações e armazenamento local
package.json     # Script utilitário para testes (mensagem)
```

## Como executar

Basta abrir o arquivo `index.html` em qualquer navegador moderno. Para colaborar com o projeto:

```bash
# opcional: rodar o script de teste (placeholder)
npm run test
```

> Como não há dependências externas, nenhum passo adicional de build é necessário.

## Próximos passos sugeridos

1. Integrar o payload final com a API real do App Fênix.
2. Trocar o armazenamento local por upload para um bucket seguro (S3, GCS etc.).
3. Internacionalização e testes automatizados (Cypress/Playwright) quando houver build pipeline.

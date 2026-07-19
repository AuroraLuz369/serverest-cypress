# ServeRest — Automação de Testes com Cypress

Suíte de automação de testes **E2E (front-end)** e **de API** para a aplicação
[ServeRest](https://serverest.dev/), desenvolvida com **Cypress** e **JavaScript**.

- **Front-end sob teste:** https://front.serverest.dev/
- **API sob teste (Swagger):** https://serverest.dev/

---

## 📌 Escopo entregue

| Tipo | Cenário | Casos (positivo / negativo) |
|------|---------|------------------------------|
| E2E  | Login | válido ✅ · senha inválida ❌ · formulário vazio ❌ |
| E2E  | Cadastro de usuário | novo admin ✅ · e-mail duplicado ❌ · formulário vazio ❌ |
| E2E  | Cadastro de produto (admin) | novo produto ✅ · nome duplicado ❌ |
| API  | `POST /login` | credenciais válidas ✅ · inválidas ❌ · campos ausentes ❌ |
| API  | `/usuarios` | criação ✅ · e-mail duplicado ❌ · listagem ✅ |
| API  | `POST /produtos` | token válido ✅ · sem token ❌ · nome duplicado ❌ |

---

## 🗂️ Estrutura do projeto

```
serverest-cypress/
├─ .github/workflows/ci.yml        # Pipeline de CI (GitHub Actions)
├─ cypress/
│  ├─ e2e/
│  │  ├─ api/                       # Testes de API (login, usuarios, produtos)
│  │  └─ ui/                        # Testes E2E (login, cadastro, produtos)
│  ├─ fixtures/                     # Massa de dados estática de exemplo
│  ├─ pages/                        # Page Objects (LoginPage, CadastroPage, ProdutoPage)
│  ├─ support/
│  │  ├─ commands.js                # Comandos customizados reutilizáveis
│  │  └─ e2e.js                     # Bootstrap dos testes
│  └─ utils/
│     ├─ config.js                 # Configuração central (URL pública da API)
│     └─ dataFactory.js             # Fábrica de massa de dados dinâmica (faker)
├─ cypress.config.js               # Configuração do Cypress
├─ package.json
└─ README.md
```

---

## 🚀 Como executar

### Pré-requisitos
- **Node.js 20+** (ver `.nvmrc`)
- npm

### Instalação
```bash
npm install
```

### Execução
```bash
# Abre a interface interativa do Cypress
npm run cy:open

# Executa TODA a suíte em modo headless
npm test

# Executa apenas os testes de API
npm run test:api

# Executa apenas os testes de E2E (UI)
npm run test:ui
```

### Relatório Allure
Após executar os testes (que geram a pasta `allure-results/`):
```bash
# Gera o relatório HTML em ./allure-report
npm run allure:generate

# Abre o relatório no navegador
npm run allure:open

# Atalho: gera e abre em seguida
npm run allure:report
```
> O CLI do Allure requer **Java** instalado na máquina.

---

## 🧱 Decisões técnicas

- **Page Object Model (POM):** cada tela tem um objeto que centraliza seletores
  e ações, isolando os testes de mudanças de UI e favorecendo a manutenção.
- **Comandos customizados** (`cypress/support/commands.js`): encapsulam chamadas
  de API e fluxos recorrentes (login, criação de admin/token), reduzindo
  duplicação e mantendo os specs legíveis.
- **Fábrica de massa de dados** (`cypress/utils/dataFactory.js`): usa `@faker-js/faker`
  para gerar dados únicos (e-mails e nomes de produto), evitando colisões na API
  pública e garantindo testes independentes e repetíveis.
- **Seletores por `data-testid`:** priorizados por serem estáveis e desacoplados
  de estilo/estrutura.
- **Limpeza de massa:** os testes de API removem (`DELETE`) os dados que criam,
  mantendo o ambiente íntegro.
- **Assertivas claras:** validação de status HTTP, mensagens de negócio e
  redirecionamentos, cobrindo tanto o caminho feliz quanto os de erro.
- **Retries em modo headless:** mitigam instabilidade típica de ambiente público
  compartilhado sem mascarar falhas reais.

## 🔐 Segurança e tratamento de credenciais

- **Nenhuma credencial é versionada.** Cada execução **cria dinamicamente** seu
  próprio usuário de teste via API e obtém o token em tempo de execução.
- A URL pública da API fica centralizada em `cypress/utils/config.js` (ponto
  único de manutenção), sem segredos embutidos.
- O nosso código de teste **não usa** `Cypress.env()`; o acesso permanece
  habilitado apenas porque o plugin do Allure o utiliza internamente.
- Senhas não são registradas nos logs do Cypress (`{ log: false }` no `type`).

## ⚙️ CI/CD

O workflow [`.github/workflows/ci.yml`](.github/workflows/ci.yml) executa a suíte
a cada `push`/`pull_request` na branch `main` (e sob demanda via `workflow_dispatch`):

- Usa a action oficial `cypress-io/github-action@v6`.
- Executa as suítes **API** e **UI** em paralelo (matrix), isolando falhas.
- Publica **screenshots/vídeos como artefatos** apenas quando há falha.
- Gera o **relatório Allure** consolidado (job dedicado), publica como artefato
  e o disponibiliza no **GitHub Pages** a cada execução na `main`.

---

## 📖 Referências

- ServeRest — https://github.com/ServeRest/ServeRest
- Documentação Cypress — https://docs.cypress.io

# Guia de Estudo — Teste Técnico ServeRest (Cypress)

> Material para defender tecnicamente o projeto em entrevista.
> Repositório: https://github.com/AuroraLuz369/serverest-cypress

---

## 1. Visão geral (resumo de 30 segundos)

> "Desenvolvi uma suíte de automação para a aplicação **ServeRest** (uma loja
> virtual fake usada para estudo de testes), com **Cypress + JavaScript**.
> São **3 cenários E2E** (front-end) e **3 cenários de API**, cada um com casos
> **positivos e negativos**. A arquitetura usa **Page Object Model**, **comandos
> customizados**, uma **fábrica de massa de dados** com faker, e tem **CI no
> GitHub Actions**. Todo o cuidado com **segurança** (nenhuma credencial
> versionada) e **estabilidade** (retries e resiliência a instabilidade do
> ambiente público)."

- **Front-end sob teste:** https://front.serverest.dev/
- **API sob teste:** https://serverest.dev/ (Swagger)
- **Total:** 17 testes (9 de API + 8 de E2E), todos verdes.

---

## 2. Por que Cypress?

- **All-in-one:** runner, asserções (Chai), mocks e relatórios já vêm juntos.
- **Retry-ability automático:** cada comando (`cy.get`, `cy.contains`) re-tenta
  até o timeout, reduzindo flakiness sem `sleep` manual.
- **Time-travel debugging:** o Test Runner guarda snapshots do DOM em cada passo.
- **`cy.request`** para testes de API no mesmo framework — não preciso de outra
  ferramenta (ex.: Postman/RestAssured) para cobrir API.
- **Sintaxe declarativa** e legível, próxima do comportamento do usuário.

**Trade-off que sei defender:** Cypress roda dentro do navegador (mesmo loop de
eventos da aplicação), o que limita cenários multi-aba/multi-domínio e testes
mobile nativos. Para este escopo (web app + API REST) é a escolha ideal.

---

## 3. Estrutura do projeto e responsabilidades

```
serverest-cypress/
├─ .github/workflows/ci.yml     # Pipeline de CI
├─ cypress/
│  ├─ e2e/
│  │  ├─ api/                    # Testes de API (login, usuarios, produtos)
│  │  └─ ui/                     # Testes E2E (login, cadastro, produtos)
│  ├─ fixtures/                  # Massa de dados estática de exemplo
│  ├─ pages/                     # Page Objects
│  ├─ support/
│  │  ├─ commands.js             # Comandos customizados
│  │  └─ e2e.js                  # Bootstrap (carregado antes de cada spec)
│  └─ utils/
│     ├─ config.js               # URL pública da API (ponto único)
│     └─ dataFactory.js          # Geração de massa de dados (faker)
├─ cypress.config.js             # Configuração central
├─ package.json
└─ README.md
```

**Princípio de organização:** separação de responsabilidades (SRP).
- *Specs* dizem **o que** testar (intenção).
- *Page Objects* dizem **onde** estão os elementos e **como** interagir.
- *Commands* encapsulam **fluxos reutilizáveis** (API, login).
- *dataFactory/config* isolam **dados e configuração**.

---

## 4. Padrões de projeto aplicados (o que a banca mais pergunta)

### 4.1 Page Object Model (POM)
Cada tela vira uma classe com um objeto `elements` (seletores) e métodos de ação.

```js
class LoginPage {
  elements = {
    email: () => cy.get('[data-testid="email"]'),
    senha: () => cy.get('[data-testid="senha"]'),
    botaoEntrar: () => cy.get('[data-testid="entrar"]'),
  };
  visitar() { cy.visit('/login'); return this; }
  autenticar(email, senha) { /* preenche e clica */ return this; }
}
module.exports = new LoginPage();
```

**Por que:** se um seletor mudar, altero em **um lugar** só. Os testes ficam
legíveis e desacoplados da estrutura do HTML. Retorno `this` para permitir
**encadeamento** (`login.visitar().autenticar(...)`).

> Detalhe fino: uso **funções** nos elementos (`email: () => cy.get(...)`) e não
> a referência direta, porque no Cypress os comandos devem ser criados no momento
> do uso (são enfileirados de forma assíncrona), nunca guardados de antemão.

### 4.2 Custom Commands
`Cypress.Commands.add(...)` cria comandos reutilizáveis (`cy.apiCriarUsuario`,
`cy.apiLogin`, `cy.loginViaApi`, `cy.obterTokenAdmin`). Evita duplicação e
mantém os specs focados na intenção.

### 4.3 Factory / Test Data Builder
`dataFactory.js` gera usuários e produtos com dados **únicos** via faker.

### 4.4 Módulo de configuração (Singleton simples)
`config.js` centraliza a URL pública da API — ponto único de manutenção.

---

## 5. Os 3 cenários de API (detalhado)

Base: `const apiUrl = API_URL` (importado de `utils/config.js`).
Uso de `cy.request` com `failOnStatusCode: false` para poder **testar erros**
(por padrão o Cypress falharia em status >= 400).

### 5.1 `POST /login` — `api/login.cy.js`
| Caso | Entrada | Esperado |
|------|---------|----------|
| ✅ Positivo | credenciais válidas | `200`, `message: "Login realizado com sucesso"`, `authorization` no formato `Bearer <jwt>` |
| ❌ Negativo | senha errada | `401`, `message: "Email e/ou senha inválidos"` |
| ❌ Negativo | body vazio `{}` | `400`, corpo com propriedades `email` e `password` (validação) |

Assertiva do token com regex: `expect(res.body.authorization).to.match(/^Bearer\s.+/)`.

### 5.2 `/usuarios` — `api/usuarios.cy.js`
| Caso | Ação | Esperado |
|------|------|----------|
| ✅ | `POST /usuarios` | `201`, `message: "Cadastro realizado com sucesso"`, `_id` string |
| ❌ | `POST` com e-mail duplicado | `400`, `message: "Este email já está sendo usado"` |
| ✅ | `GET /usuarios` | `200`, `quantidade` (number) e `usuarios` (array) |

**Limpeza de massa:** após criar, faço `DELETE /usuarios/:id` para não sujar o
ambiente (importante numa API pública compartilhada).

### 5.3 `POST /produtos` (autenticado) — `api/produtos.cy.js`
| Caso | Ação | Esperado |
|------|------|----------|
| ✅ | `POST` com token de admin válido | `201`, `_id` |
| ❌ | `POST` **sem** token | `401`, message contém "Token de acesso ausente" |
| ❌ | `POST` com nome duplicado | `400`, `message: "Já existe produto com esse nome"` |

O token vem de `cy.obterTokenAdmin()` (cria admin + faz login → retorna `Bearer`).
Header enviado: `headers: { authorization: token }`.

---

## 6. Os 3 cenários E2E / UI (detalhado)

Seletores por `data-testid` (estáveis, desacoplados de layout/CSS).

### 6.1 Login — `ui/login.cy.js`
- ✅ credenciais válidas → cai em `/admin/home`, vê `Bem Vindo <nome>` e botão logout.
- ❌ senha inválida → mensagem `Email e/ou senha inválidos`, permanece em `/login`.
- ❌ formulário vazio → mensagens `Email é obrigatório` / `Password é obrigatório`.

O admin é criado **via API** no hook `before()` (mais rápido e confiável que
cadastrá-lo pela tela).

### 6.2 Cadastro de usuário — `ui/cadastro.cy.js`
- ✅ cadastra admin → autenticado e redirecionado para `/admin/home`.
- ❌ e-mail já usado (pré-criado via API) → `Este email já está sendo usado`.
- ❌ formulário vazio → validações de Nome/Email/Password.

### 6.3 Cadastro de produto (admin) — `ui/produtos.cy.js`
- ✅ cadastra produto → redireciona para `/admin/listarprodutos`, produto aparece.
- ❌ nome duplicado → `Já existe produto com esse nome`.

**Detalhe que rende ponto na entrevista:** descobri que o `data-testid` do botão
de submit de produto tem um **typo na própria aplicação** — é `cadastarProdutos`
(sem o segundo "r"). Mantive o seletor fiel ao DOM real e documentei no código.
Isso mostra atenção a detalhes e inspeção real da aplicação.

---

## 7. Comandos customizados (o coração da reutilização)

### 7.1 Retry automático em erros 5xx
```js
function requisicaoComRetry(options, tentativas = 3) {
  const opts = { failOnStatusCode: false, ...options };
  return cy.request(opts).then((resposta) => {
    if (resposta.status >= 500 && tentativas > 1) {
      cy.wait(1000);
      return requisicaoComRetry(options, tentativas - 1);
    }
    return resposta;
  });
}
```
**Por quê:** o ServeRest é público e, sob carga, devolve **503** transitório.
Este wrapper re-tenta só em **5xx** — os **4xx continuam passando** normalmente,
o que **preserva os cenários negativos** (não mascara erro de negócio).
Todos os comandos de API (`apiCriarUsuario`, `apiLogin`, `apiCriarProduto`,
deletes) passam por ele.

### 7.2 Login programático — `cy.loginViaApi`
```js
Cypress.Commands.add('loginViaApi', (email, password, nome) => {
  cy.apiLogin(email, password).then((res) => {
    expect(res.status).to.eq(200);
    cy.visit('/admin/home', {
      onBeforeLoad(win) {
        win.localStorage.setItem('serverest/userNome', nome);
        win.localStorage.setItem('serverest/userEmail', email);
        win.localStorage.setItem('serverest/userToken', res.body.authorization);
      },
    });
  });
});
```
**Por quê:** no `beforeEach` do teste de produto, o objetivo **não** é testar o
login — é testar o produto. Fazer login pela UI a cada teste é lento e depende
da chamada de login interna do app (sujeita a 503). Então **injeto o estado de
sessão direto no `localStorage`** que o front usa (descobri as 3 chaves
inspecionando o app ao vivo: `serverest/userNome`, `serverest/userEmail`,
`serverest/userToken`). O login pela UI continua **coberto** no `login.cy.js`.

> Boa prática reconhecida: "não teste login pela UI repetidamente; use login
> programático nas pré-condições".

### 7.3 `cy.obterTokenAdmin`
Cria um admin dinâmico + faz login → retorna `{ token, usuario }`. Usado nos
testes de produto de API. **Segurança:** em vez de credencial fixa, cada execução
gera seu próprio usuário.

---

## 8. Massa de dados (`dataFactory.js`)

```js
const gerarEmailUnico = () =>
  `qa.serverest.${Date.now()}.${faker.string.alphanumeric(6)}@teste.com`;

const gerarUsuario = (overrides = {}) => ({
  nome: faker.person.fullName(),
  email: gerarEmailUnico(),
  password: faker.internet.password({ length: 12 }),
  administrador: 'true',
  ...overrides,
});
```
- **Unicidade:** `Date.now()` + sufixo aleatório evita o erro de e-mail/produto
  duplicado numa base compartilhada.
- **Independência:** cada teste tem sua própria massa → sem dependência de ordem.
- **`overrides`:** flexível para sobrescrever campos em casos específicos.
- **Fixtures** (`cypress/fixtures/`) existem como exemplo de massa estática, mas a
  geração dinâmica é a estratégia principal.

---

## 9. Estabilidade (o critério "qualidade e estabilidade")

1. **Retry-ability do Cypress:** asserções web-first re-tentam até o timeout.
2. **`retries: { runMode: 2 }`** no `cypress.config.js`: re-executa o teste
   inteiro até 2x no modo headless (CI) para absorver instabilidade transitória.
3. **Retry em 5xx** nas chamadas de API (seção 7.1).
4. **Login programático** para não depender do login via UI em pré-condições.
5. **Timeouts ajustados** (`defaultCommandTimeout`, `requestTimeout`, `responseTimeout`).

**História real para contar:** numa execução, o ServeRest devolveu **503** e 3
testes falharam. Diagnostiquei pelo log (`expected 201, got 503`), confirmei que
era o ambiente (não o código — a suíte passava antes), e adicionei a resiliência
a 5xx + login programático. Isso demonstra **capacidade de diagnóstico** e de não
"forçar verde" mascarando problema.

---

## 10. Segurança (critério explícito do teste)

- **Nenhuma credencial versionada.** Usuários e tokens são gerados **em runtime**.
- **`allowCypressEnv: false`** (Cypress 15): o código de navegador **não** pode
  ler `Cypress.env()`, reduzindo a superfície de exposição de dados.
- **URL pública** centralizada em `config.js` (sem segredos embutidos).
- **Senhas fora dos logs:** `cy.get(...).type(senha, { log: false })`.
- **`.gitignore`** cobre `node_modules`, vídeos, screenshots e `cypress.env.json`.
- **Sem `node_modules` no repositório** (requisito de entrega).

---

## 11. CI/CD — `.github/workflows/ci.yml`

Dispara em `push`/`pull_request` na `main` e via `workflow_dispatch` (manual).

```yaml
strategy:
  matrix:
    suite: [api, ui]     # roda API e UI em paralelo, isolando falhas
steps:
  - uses: actions/checkout@v4
  - uses: actions/setup-node@v4  (node 20, cache npm)
  - uses: cypress-io/github-action@v6  (browser: chrome, spec por suite)
  - upload-artifact  (screenshots/vídeos só em falha)
```
**Por quê matrix:** separa API de UI, dá feedback mais rápido e isola onde
quebrou. **Artefatos só em falha:** economiza espaço e facilita o diagnóstico.

---

## 12. Decisões técnicas & trade-offs (prováveis perguntas)

- **Por que login via API no `before` do teste de UI de login?**
  Porque criar o usuário é pré-condição, não o objeto do teste; API é mais rápida
  e determinística que cadastrar pela tela.
- **Por que `failOnStatusCode: false`?** Para conseguir asserir respostas de erro
  (4xx) sem o Cypress abortar o teste.
- **Por que atualizei o Cypress para a v15?** A Launchpad (`cypress open`)
  abria em branco por um bug de GPU do Electron antigo (`bad IPC message, reason
  114`). A v15 traz Electron novo e resolveu. Revalidei os 17 testes na v15.
- **Por que `allowCypressEnv: false`?** A v15 alerta que ler `Cypress.env()` no
  navegador é inseguro; como não preciso disso, desliguei e centralizei a config.
- **Como garante que não há flaky test?** Retry-ability + retries no CI + retry em
  5xx + dados únicos + login programático + asserções específicas.

---

## 13. Referência rápida da API ServeRest

| Método | Rota | Auth | Sucesso | Erros comuns |
|--------|------|------|---------|--------------|
| POST | `/login` | não | 200 + `authorization` | 401 inválido / 400 validação |
| GET | `/usuarios` | não | 200 (lista) | — |
| POST | `/usuarios` | não | 201 + `_id` | 400 e-mail duplicado |
| DELETE | `/usuarios/:id` | não | 200 | — |
| GET | `/produtos` | não | 200 (lista) | — |
| POST | `/produtos` | **sim** (Bearer) | 201 + `_id` | 401 sem token / 400 nome duplicado |

Token = `Bearer <jwt>` no header `Authorization`. Expira em ~10 min.

---

## 14. Conceitos de Cypress que você deve saber explicar

- **Retry-ability:** comandos de query e asserções re-tentam automaticamente até
  o timeout — por isso quase nunca se usa `wait` fixo.
- **Assíncrono + fila de comandos:** `cy.*` não retorna valor direto; enfileira
  comandos. Por isso usamos `.then()` para acessar valores (ex.: `res.body`).
- **`testIsolation` (padrão true):** cada teste começa com estado limpo
  (cookies/localStorage/sessão zerados) → independência entre testes.
- **Hooks:** `before` (1x por spec), `beforeEach` (antes de cada teste).
- **`cy.request` vs `cy.visit`:** `request` é chamada HTTP direta (API);
  `visit` carrega a página no navegador (UI).
- **Time-travel:** o runner guarda snapshots do DOM por comando (hover no
  Command Log para "voltar no tempo").
- **`data-testid`:** atributo dedicado a testes, resistente a mudanças de CSS/texto.

---

## 15. Como rodar (decorar)

```bash
npm install          # instala dependências (baixa o binário do Cypress)
npm run cy:open      # abre o Test Runner interativo (visual + time-travel)
npm test             # roda tudo headless
npm run test:api     # só API
npm run test:ui      # só E2E/UI
```

- **Ver os passos visualmente:** `cy:open` → escolher um spec da pasta **`ui/`**
  (os de `api/` não têm tela, só requisições).

---

## 16. Pergunta-armadilha: "esse código foi feito com IA?"

Resposta honesta e forte:
> "Usei IA como ferramenta de apoio, mas **revisei, entendi e validei** tudo.
> Sei explicar cada decisão: por que POM, por que login programático, por que
> retry só em 5xx, por que `allowCypressEnv: false`. Inclusive **diagnostiquei
> problemas reais** durante o desenvolvimento — como o 503 do ambiente e o typo
> `cadastarProdutos` no `data-testid` da aplicação — e tratei cada um com critério."

---

### Checklist final de confiança
- [ ] Sei explicar POM e por que os elementos são funções.
- [ ] Sei explicar retry-ability e por que evito `wait` fixo.
- [ ] Sei explicar o retry em 5xx e por que não afeta os negativos.
- [ ] Sei explicar login programático e as 3 chaves do localStorage.
- [ ] Sei explicar `failOnStatusCode: false`.
- [ ] Sei explicar a matrix do CI e os artefatos.
- [ ] Sei explicar as decisões de segurança.
- [ ] Sei rodar os 4 comandos npm de cabeça.

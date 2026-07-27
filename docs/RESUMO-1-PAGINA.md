# Cola de Revisão — 1 Página (ServeRest + Cypress)

**Pitch:** Suíte de automação para o **ServeRest** com **Cypress + JS**: 3 E2E + 3 API,
positivos e negativos. POM, custom commands, faker, CI no GitHub Actions, foco em
segurança e estabilidade. **17 testes, todos verdes.**

## Stack & porquê
Cypress = runner + asserções + API (`cy.request`) num só lugar; **retry-ability**
automático; **time-travel**. Trade-off: roda dentro do navegador (limita multi-domínio).

## Arquitetura (SRP)
- **specs** = o quê testar · **pages** = onde/como interagir · **commands** = fluxos reusáveis
- **dataFactory** = massa dinâmica · **config.js** = URL pública (ponto único)

## Cenários API (`cy.request`, `failOnStatusCode:false`)
- **POST /login:** 200+token `Bearer` · 401 inválido · 400 sem campos
- **/usuarios:** 201 criar · 400 e-mail duplicado · 200 listar (+DELETE limpa massa)
- **POST /produtos (auth):** 201 c/ token · 401 sem token · 400 nome duplicado

## Cenários E2E (`data-testid`)
- **Login:** válido→/admin/home · senha errada→"Email e/ou senha inválidos" · vazio→validações
- **Cadastro:** admin ok · e-mail duplicado · vazio→validações
- **Produto:** cadastra→/admin/listarprodutos · nome duplicado ("Já existe produto...")
  - *Detalhe:* o testid do botão tem typo na app: `cadastarProdutos` (fiel ao DOM).

## Comandos-chave
- **retry 5xx:** re-tenta só em ≥500 (503 do ambiente); 4xx passam → não mascara negativo.
- **loginViaApi:** injeta `serverest/userNome|userEmail|userToken` no localStorage
  (login programático nas pré-condições; UI login coberto no login.cy.js).
- **obterTokenAdmin:** cria admin + login → retorna `Bearer` (sem credencial fixa).

## Massa de dados
faker + `Date.now()` → e-mails/nomes **únicos** (evita duplicado); testes independentes;
`overrides` para casos específicos.

## Estabilidade
retry-ability · `retries.runMode:2` · retry 5xx · login programático · timeouts ajustados.
*História:* ambiente devolveu 503 → diagnostiquei pelo log → resiliência a 5xx (sem forçar verde).

## Segurança
sem credencial versionada (geradas em runtime) · `allowCypressEnv:false` ·
senha com `{log:false}` · `.gitignore` (node_modules, cypress.env.json, vídeos, screenshots).

## CI/CD (.github/workflows/ci.yml)
push/PR/manual · **matrix [api, ui]** paralelo · `cypress-io/github-action@v6` ·
artefatos (screenshot/vídeo) **só em falha**.

## Conceitos Cypress
retry-ability (evita `wait` fixo) · fila assíncrona (`.then` p/ valores) ·
`testIsolation` (estado limpo por teste) · `before`/`beforeEach` · `cy.request` vs `cy.visit`.

## Rodar
`npm install` · `npm run cy:open` (visual; usar specs **ui/**) · `npm test` ·
`npm run test:api` · `npm run test:ui`

## "Foi feito com IA?"
"Usei como apoio, mas revisei e entendo tudo — sei justificar cada decisão e
diagnostiquei problemas reais (503 do ambiente, typo `cadastarProdutos`)."

# Simulado de Entrevista — Perguntas & Respostas

> Pratique respondendo em voz alta antes de ler a resposta sugerida.
> Respostas curtas, técnicas e seguras — do jeito que a banca gosta.

---

## A. Fundamentos & decisões de arquitetura

**1. Fale sobre o projeto em 1 minuto.**
> Automatizei a aplicação ServeRest com Cypress e JavaScript: 3 cenários E2E de
> front-end e 3 de API, cada um com casos positivos e negativos. Usei Page Object
> Model, comandos customizados, uma fábrica de massa de dados com faker, e montei
> CI no GitHub Actions. Priorizei segurança (nenhuma credencial versionada) e
> estabilidade (retries e resiliência à instabilidade do ambiente público).

**2. Por que escolheu Cypress e não Playwright/Selenium?**
> Cypress entrega runner, asserções e testes de API (`cy.request`) num só pacote,
> com retry-ability automático e time-travel, o que acelera desenvolvimento e
> reduz flakiness. Para uma web app + API REST é ideal. Sei que o Playwright é
> mais forte em multi-aba/multi-domínio e paralelismo nativo — se o escopo
> exigisse isso, reconsideraria.

**3. Como organizou o código para escalar e manter?**
> Separação de responsabilidades: specs dizem *o que* testar, page objects dizem
> *onde/como* interagir, commands encapsulam fluxos reutilizáveis, e dataFactory/
> config isolam dados e configuração. Assim, mudança de seletor ou de URL é feita
> em um único lugar.

**4. O que é Page Object Model e qual a vantagem?**
> É um padrão onde cada tela vira um objeto com seletores e ações. Vantagem:
> desacopla o teste da estrutura do HTML, elimina duplicação e centraliza a
> manutenção. Se um `data-testid` muda, ajusto só o page object.

**5. Por que os elementos do seu Page Object são funções (`() => cy.get(...)`)?**
> Porque no Cypress os comandos são assíncronos e enfileirados no momento do uso.
> Se eu guardasse `cy.get(...)` numa propriedade, ele seria resolvido cedo demais.
> Envolvendo numa função, o comando só é criado quando o método é chamado.

---

## B. Testes de API

**6. Como testa a API sem outra ferramenta?**
> Com `cy.request`, que faz a chamada HTTP direta e me dá status, headers e body
> para asserir. Fica tudo no mesmo framework dos testes de UI.

**7. Por que usa `failOnStatusCode: false`?**
> Por padrão o Cypress falha em status >= 400. Como quero **testar** respostas de
> erro (401, 400), desligo esse comportamento para poder asserir o erro
> explicitamente.

**8. Quais asserções fez no login de API?**
> Status 200, `message` igual a "Login realizado com sucesso" e o `authorization`
> batendo no regex `/^Bearer\s.+/`. No negativo, 401 com "Email e/ou senha
> inválidos"; e 400 com as propriedades de validação quando o body vem vazio.

**9. Como testa uma rota autenticada (POST /produtos)?**
> Gero um admin dinâmico, faço login para obter o token `Bearer` e envio no header
> `authorization`. Testo o positivo (201), o negativo sem token (401) e o de nome
> duplicado (400).

**10. Como evita sujar a base de dados?**
> Faço a limpeza da massa: depois de criar usuário/produto, chamo o `DELETE`
> correspondente. Numa API pública compartilhada isso é importante.

---

## C. Testes E2E

**11. Que estratégia de seletores usou e por quê?**
> `data-testid`. São atributos dedicados a testes, resistentes a mudanças de CSS,
> texto ou estrutura — muito mais estáveis que XPath ou seletores de classe.

**12. Por que cria o usuário via API dentro de um teste de UI?**
> Quando criar o usuário é só uma **pré-condição** (não o objeto do teste), a API
> é mais rápida e determinística que preencher o formulário. Reservo o fluxo de
> UI para o que realmente estou validando.

**13. Você encontrou algo inesperado na aplicação?**
> Sim: o `data-testid` do botão de cadastrar produto tem um typo na própria app —
> é `cadastarProdutos`, sem o segundo "r". Mantive o seletor fiel ao DOM real e
> documentei com um comentário. Descobri inspecionando o app ao vivo.

---

## D. Estabilidade & flakiness

**14. Como garante que os testes não são flaky?**
> Combino várias camadas: retry-ability do Cypress (asserções re-tentam até o
> timeout, sem `wait` fixo), `retries.runMode: 2` no CI, retry em erros 5xx nas
> chamadas de API, dados únicos por teste e login programático nas pré-condições.

**15. Conte um problema que enfrentou e como resolveu.**
> Numa execução, 3 testes falharam. Pelo log vi `expected 201, got 503` — o
> ServeRest, que é público, tinha caído com 503 transitório. Confirmei que era o
> ambiente (a suíte passava antes) e adicionei um wrapper que re-tenta só em 5xx,
> além de trocar o login de UI por login programático nas pré-condições. Não
> "forcei verde" — tratei a causa.

**16. Por que o retry só em 5xx, e não em qualquer erro?**
> Porque 4xx são respostas de negócio legítimas (401, 400) que os meus cenários
> negativos precisam validar. Re-tentar 4xx mascararia bugs. 5xx é falha de
> servidor/infra, aí faz sentido re-tentar.

**17. O que é retry-ability no Cypress?**
> Comandos de consulta e asserções são re-executados automaticamente até
> passarem ou estourar o timeout. Isso elimina a maioria dos `sleep`/`wait`
> manuais e reduz flakiness.

---

## E. Login programático

**18. O que é login programático e por que usou?**
> É autenticar sem passar pela tela — no meu caso, faço login via API e injeto o
> estado de sessão direto no `localStorage` que o front usa. Uso nas
> pré-condições do teste de produto, porque ali o objetivo não é testar login. É
> mais rápido e não depende da chamada de login interna do app (que sofria com o
> 503). O login pela UI continua coberto no `login.cy.js`.

**19. Como descobriu o que injetar no localStorage?**
> Inspecionei o app logado e vi três chaves: `serverest/userNome`,
> `serverest/userEmail` e `serverest/userToken` (com o prefixo `Bearer`). Injeto
> as três no `onBeforeLoad` do `cy.visit`.

---

## F. Segurança

**20. Como tratou credenciais e dados sensíveis?**
> Nenhuma credencial é versionada. Cada execução gera seu próprio usuário e token
> em runtime. Defini `allowCypressEnv: false` para o navegador não ler
> `Cypress.env()`, senhas não vão para o log (`{ log: false }`), e o `.gitignore`
> cobre `node_modules`, vídeos, screenshots e `cypress.env.json`.

**21. O que é o `allowCypressEnv` e por que desligou?**
> No Cypress 15 ele controla se o código de navegador pode ler `Cypress.env()`.
> O próprio Cypress alerta que isso é uma superfície insegura. Como centralizei a
> config pública em `config.js` e não preciso de env no browser, desliguei.

---

## G. CI/CD

**22. Como é o seu pipeline?**
> GitHub Actions, disparando em push/PR na main e manualmente. Uso uma matrix que
> roda as suítes de API e UI em paralelo, com a action oficial
> `cypress-io/github-action@v6`, e publico screenshots/vídeos como artefato só
> quando há falha.

**23. Por que separar API e UI em matrix?**
> Feedback mais rápido e isolamento: se a UI quebra, os testes de API continuam
> rodando, e fica claro onde está o problema.

---

## H. Dados de teste

**24. Como gerencia massa de dados?**
> Uma fábrica com faker gera usuários e produtos. Uso `Date.now()` + sufixo
> aleatório no e-mail e no nome do produto para garantir unicidade — a base é
> compartilhada e recusa duplicados. Cada teste tem massa própria, então não há
> dependência de ordem. Também suporto `overrides` para casos específicos.

**25. Por que dados dinâmicos em vez de fixos?**
> Dados fixos colidiriam entre execuções (e-mail já usado) e criariam acoplamento.
> Dinâmicos deixam os testes independentes e repetíveis.

---

## I. Perguntas "curinga"

**26. O que você melhoraria com mais tempo?**
> Adicionaria relatórios (ex.: Mochawesome), cobertura de contrato/schema da API,
> testes de acessibilidade, e talvez paralelização no CI com Cypress Cloud.

**27. Como escalaria essa suíte para 200 testes?**
> Mantendo a separação por domínio (pages/commands/data), tags para suites
> (smoke/regressão), paralelização no CI e relatórios agregados. A arquitetura
> atual já suporta isso sem refatoração grande.

**28. Esse código foi feito com IA?**
> Usei IA como apoio, mas revisei, entendi e validei tudo. Sei justificar cada
> decisão técnica e diagnostiquei problemas reais durante o desenvolvimento — como
> o 503 do ambiente e o typo `cadastarProdutos` no `data-testid`.

---

### Como treinar
1. Leia a pergunta, **responda em voz alta**, só então confira a resposta.
2. Reduza cada resposta ao essencial (30–60s).
3. Fixe os "porquês": retry só em 5xx, login programático, `allowCypressEnv:false`,
   `data-testid`, `failOnStatusCode:false`.

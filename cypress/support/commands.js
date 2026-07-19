const { gerarUsuario } = require('../utils/dataFactory');
const { API_URL } = require('../utils/config');

/**
 * Comandos customizados do Cypress.
 *
 * Encapsulam chamadas de API e fluxos recorrentes, promovendo reuso e
 * mantendo os specs focados na intenção do teste (padrão "given/when/then").
 */

const apiUrl = () => API_URL;

/**
 * Executa uma requisição com retry automático em erros 5xx.
 *
 * O ServeRest é um ambiente público e compartilhado que, sob carga, pode
 * responder transitoriamente com 503 (Service Unavailable). Este wrapper
 * reduz a instabilidade decorrente do ambiente sem mascarar erros de negócio
 * (4xx são retornados normalmente, o que preserva os cenários negativos).
 */
function requisicaoComRetry(options, tentativas = 3) {
  const opts = { failOnStatusCode: false, ...options };
  return cy.request(opts).then((resposta) => {
    if (resposta.status >= 500 && tentativas > 1) {
      cy.log(`API respondeu ${resposta.status}; tentando novamente (${tentativas - 1})`);
      cy.wait(1000);
      return requisicaoComRetry(options, tentativas - 1);
    }
    return resposta;
  });
}

/** POST /usuarios — cria um usuário. Não falha automaticamente para permitir testes negativos. */
Cypress.Commands.add('apiCriarUsuario', (usuario) =>
  requisicaoComRetry({
    method: 'POST',
    url: `${apiUrl()}/usuarios`,
    body: usuario,
  })
);

/** DELETE /usuarios/:id — remove um usuário (usado em limpeza de massa). */
Cypress.Commands.add('apiExcluirUsuario', (id) =>
  requisicaoComRetry({
    method: 'DELETE',
    url: `${apiUrl()}/usuarios/${id}`,
  })
);

/** POST /login — autentica e retorna a resposta completa. */
Cypress.Commands.add('apiLogin', (email, password) =>
  requisicaoComRetry({
    method: 'POST',
    url: `${apiUrl()}/login`,
    body: { email, password },
  })
);

/** POST /produtos — cadastra um produto autenticado. */
Cypress.Commands.add('apiCriarProduto', (token, produto) =>
  requisicaoComRetry({
    method: 'POST',
    url: `${apiUrl()}/produtos`,
    headers: { authorization: token },
    body: produto,
  })
);

/** DELETE /produtos/:id — remove um produto (limpeza de massa). */
Cypress.Commands.add('apiExcluirProduto', (token, id) =>
  requisicaoComRetry({
    method: 'DELETE',
    url: `${apiUrl()}/produtos/${id}`,
    headers: { authorization: token },
  })
);

/**
 * Cria um usuário administrador e retorna { token, usuario }.
 * Estratégia de segurança: em vez de credenciais fixas no repositório,
 * cada execução gera dinamicamente seu próprio usuário de teste.
 */
Cypress.Commands.add('obterTokenAdmin', () => {
  const usuario = gerarUsuario();
  return cy.apiCriarUsuario(usuario).then((resposta) => {
    expect(resposta.status, 'criação do usuário admin').to.eq(201);
    return cy.apiLogin(usuario.email, usuario.password).then((login) => {
      expect(login.status, 'login do usuário admin').to.eq(200);
      return { token: login.body.authorization, usuario };
    });
  });
});

/** Realiza login pela interface (UI). */
Cypress.Commands.add('uiLogin', (email, password) => {
  cy.visit('/login');
  cy.get('[data-testid="email"]').clear().type(email);
  cy.get('[data-testid="senha"]').clear().type(password, { log: false });
  cy.get('[data-testid="entrar"]').click();
});

/**
 * Login programático: autentica via API e injeta o estado de sessão no
 * localStorage que o front do ServeRest utiliza, abrindo a área logada.
 *
 * Usado em pré-condições (beforeEach) onde o objetivo do teste NÃO é validar
 * o login em si. Isso deixa a suíte mais rápida e estável (não depende da
 * chamada de login interna do app, sujeita a instabilidade do ambiente
 * público). O login pela UI continua coberto em login.cy.js.
 */
Cypress.Commands.add('loginViaApi', (email, password, nome) => {
  cy.apiLogin(email, password).then((resposta) => {
    expect(resposta.status, 'login via API').to.eq(200);
    cy.visit('/admin/home', {
      onBeforeLoad(win) {
        win.localStorage.setItem('serverest/userNome', nome);
        win.localStorage.setItem('serverest/userEmail', email);
        win.localStorage.setItem('serverest/userToken', resposta.body.authorization);
      },
    });
  });
});

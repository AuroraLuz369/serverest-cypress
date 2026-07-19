const { gerarUsuario } = require('../utils/dataFactory');

/**
 * Comandos customizados do Cypress.
 *
 * Encapsulam chamadas de API e fluxos recorrentes, promovendo reuso e
 * mantendo os specs focados na intenção do teste (padrão "given/when/then").
 */

const apiUrl = () => Cypress.env('apiUrl');

/** POST /usuarios — cria um usuário. Não falha automaticamente para permitir testes negativos. */
Cypress.Commands.add('apiCriarUsuario', (usuario) =>
  cy.request({
    method: 'POST',
    url: `${apiUrl()}/usuarios`,
    body: usuario,
    failOnStatusCode: false,
  })
);

/** DELETE /usuarios/:id — remove um usuário (usado em limpeza de massa). */
Cypress.Commands.add('apiExcluirUsuario', (id) =>
  cy.request({
    method: 'DELETE',
    url: `${apiUrl()}/usuarios/${id}`,
    failOnStatusCode: false,
  })
);

/** POST /login — autentica e retorna a resposta completa. */
Cypress.Commands.add('apiLogin', (email, password) =>
  cy.request({
    method: 'POST',
    url: `${apiUrl()}/login`,
    body: { email, password },
    failOnStatusCode: false,
  })
);

/** POST /produtos — cadastra um produto autenticado. */
Cypress.Commands.add('apiCriarProduto', (token, produto) =>
  cy.request({
    method: 'POST',
    url: `${apiUrl()}/produtos`,
    headers: { authorization: token },
    body: produto,
    failOnStatusCode: false,
  })
);

/** DELETE /produtos/:id — remove um produto (limpeza de massa). */
Cypress.Commands.add('apiExcluirProduto', (token, id) =>
  cy.request({
    method: 'DELETE',
    url: `${apiUrl()}/produtos/${id}`,
    headers: { authorization: token },
    failOnStatusCode: false,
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

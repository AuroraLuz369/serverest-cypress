const { gerarProduto } = require('../../utils/dataFactory');
const { API_URL } = require('../../utils/config');

/**
 * API - POST /produtos (rota protegida por token de administrador).
 * Cobre criação com token válido (positivo), ausência de token e
 * nome de produto duplicado (negativos).
 */
describe('API | POST /produtos (autenticado)', () => {
  const apiUrl = API_URL;
  let token;

  before(() => {
    // Cria um admin dinâmico e obtém seu token de autenticação.
    cy.obterTokenAdmin().then((auth) => {
      token = auth.token;
    });
  });

  it('deve cadastrar um produto com token válido (201)', () => {
    const produto = gerarProduto();

    cy.apiCriarProduto(token, produto).then((resposta) => {
      expect(resposta.status).to.eq(201);
      expect(resposta.body.message).to.eq('Cadastro realizado com sucesso');
      expect(resposta.body._id).to.be.a('string').and.not.be.empty;

      cy.apiExcluirProduto(token, resposta.body._id).its('status').should('eq', 200);
    });
  });

  it('não deve cadastrar produto sem token de autenticação (401)', () => {
    const produto = gerarProduto();

    cy.request({
      method: 'POST',
      url: `${apiUrl}/produtos`,
      body: produto,
      failOnStatusCode: false,
    }).then((resposta) => {
      expect(resposta.status).to.eq(401);
      expect(resposta.body.message).to.contain('Token de acesso ausente');
    });
  });

  it('não deve cadastrar produto com nome já existente (400)', () => {
    const produto = gerarProduto();

    cy.apiCriarProduto(token, produto).then((primeiro) => {
      expect(primeiro.status).to.eq(201);

      cy.apiCriarProduto(token, produto).then((duplicado) => {
        expect(duplicado.status).to.eq(400);
        expect(duplicado.body.message).to.eq('Já existe produto com esse nome');
      });

      cy.apiExcluirProduto(token, primeiro.body._id);
    });
  });
});

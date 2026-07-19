const { gerarUsuario } = require('../../utils/dataFactory');
const { API_URL } = require('../../utils/config');

/**
 * API - POST /login.
 * Cobre autenticação válida (positivo), credenciais inválidas e
 * ausência de campos obrigatórios (negativos).
 */
describe('API | POST /login', () => {
  const apiUrl = API_URL;
  let usuario;

  before(() => {
    usuario = gerarUsuario();
    cy.apiCriarUsuario(usuario).its('status').should('eq', 201);
  });

  it('deve autenticar com credenciais válidas e retornar um token (200)', () => {
    cy.apiLogin(usuario.email, usuario.password).then((resposta) => {
      expect(resposta.status).to.eq(200);
      expect(resposta.body.message).to.eq('Login realizado com sucesso');
      expect(resposta.body.authorization).to.match(/^Bearer\s.+/);
    });
  });

  it('deve retornar 401 para credenciais inválidas', () => {
    cy.apiLogin(usuario.email, 'senha-invalida').then((resposta) => {
      expect(resposta.status).to.eq(401);
      expect(resposta.body.message).to.eq('Email e/ou senha inválidos');
    });
  });

  it('deve retornar 400 quando os campos obrigatórios não são enviados', () => {
    cy.request({
      method: 'POST',
      url: `${apiUrl}/login`,
      body: {},
      failOnStatusCode: false,
    }).then((resposta) => {
      expect(resposta.status).to.eq(400);
      expect(resposta.body).to.have.property('email');
      expect(resposta.body).to.have.property('password');
    });
  });
});

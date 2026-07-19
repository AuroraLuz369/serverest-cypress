const { gerarUsuario } = require('../../utils/dataFactory');
const { API_URL } = require('../../utils/config');

/**
 * API - /usuarios.
 * Cobre criação (positivo), e-mail duplicado (negativo) e listagem.
 * Cada teste limpa a massa que cria (DELETE), mantendo o ambiente íntegro.
 */
describe('API | /usuarios', () => {
  const apiUrl = API_URL;

  it('POST - deve cadastrar um novo usuário (201)', () => {
    const usuario = gerarUsuario();

    cy.apiCriarUsuario(usuario).then((resposta) => {
      expect(resposta.status).to.eq(201);
      expect(resposta.body.message).to.eq('Cadastro realizado com sucesso');
      expect(resposta.body._id).to.be.a('string').and.not.be.empty;

      // Limpeza da massa criada.
      cy.apiExcluirUsuario(resposta.body._id).its('status').should('eq', 200);
    });
  });

  it('POST - não deve cadastrar usuário com e-mail duplicado (400)', () => {
    const usuario = gerarUsuario();

    cy.apiCriarUsuario(usuario).then((primeiro) => {
      expect(primeiro.status).to.eq(201);

      cy.apiCriarUsuario(usuario).then((duplicado) => {
        expect(duplicado.status).to.eq(400);
        expect(duplicado.body.message).to.eq('Este email já está sendo usado');
      });

      cy.apiExcluirUsuario(primeiro.body._id);
    });
  });

  it('GET - deve listar os usuários cadastrados (200)', () => {
    cy.request(`${apiUrl}/usuarios`).then((resposta) => {
      expect(resposta.status).to.eq(200);
      expect(resposta.body).to.have.property('quantidade').that.is.a('number');
      expect(resposta.body.usuarios).to.be.an('array');
    });
  });
});

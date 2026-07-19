const cadastro = require('../../pages/CadastroPage');
const { gerarUsuario } = require('../../utils/dataFactory');

/**
 * E2E - Cadastro de usuário pela interface.
 * Cobre cenário positivo (novo administrador) e negativos
 * (e-mail já utilizado e formulário vazio).
 */
describe('E2E | Cadastro de usuário', () => {
  it('deve cadastrar um novo usuário administrador com sucesso', () => {
    const usuario = gerarUsuario();

    cadastro.visitar().preencher(usuario);
    cadastro.marcarAdministrador();
    cadastro.cadastrar();

    // Após o cadastro, o usuário é autenticado e redirecionado.
    cy.contains(`Bem Vindo ${usuario.nome}`).should('be.visible');
    cy.url().should('include', '/admin/home');
  });

  it('não deve permitir cadastro com e-mail já utilizado', () => {
    const usuario = gerarUsuario();

    // Pré-condição: cria o usuário via API para garantir o conflito.
    cy.apiCriarUsuario(usuario).its('status').should('eq', 201);

    cadastro.visitar().preencher(usuario);
    cadastro.cadastrar();

    cy.contains('Este email já está sendo usado').should('be.visible');
    cy.url().should('include', '/cadastrarusuarios');
  });

  it('deve exibir mensagens de validação ao enviar o formulário vazio', () => {
    cadastro.visitar().cadastrar();

    cy.contains('Nome é obrigatório').should('be.visible');
    cy.contains('Email é obrigatório').should('be.visible');
    cy.contains('Password é obrigatório').should('be.visible');
  });
});

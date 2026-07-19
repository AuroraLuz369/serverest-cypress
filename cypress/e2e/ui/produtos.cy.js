const produtoPage = require('../../pages/ProdutoPage');
const { gerarUsuario, gerarProduto } = require('../../utils/dataFactory');

/**
 * E2E - Cadastro de produto na área administrativa.
 * Cobre cenário positivo (novo produto) e negativo (nome duplicado).
 */
describe('E2E | Cadastro de produto (admin)', () => {
  let admin;

  beforeEach(() => {
    // Massa de dados: novo admin por teste, garantindo isolamento.
    // Login programático (a validação do login via UI está em login.cy.js).
    admin = gerarUsuario();
    cy.apiCriarUsuario(admin).its('status').should('eq', 201);
    cy.loginViaApi(admin.email, admin.password, admin.nome);
    cy.contains('Bem Vindo').should('be.visible');
  });

  it('deve cadastrar um novo produto com sucesso', () => {
    const produto = gerarProduto();

    produtoPage.acessarCadastro().preencher(produto);
    produtoPage.cadastrar();

    cy.url().should('include', '/admin/listarprodutos');
    cy.contains(produto.nome).should('be.visible');
  });

  it('não deve cadastrar produto com nome já existente', () => {
    const produto = gerarProduto();

    // Primeiro cadastro (sucesso).
    produtoPage.acessarCadastro().preencher(produto);
    produtoPage.cadastrar();
    cy.url().should('include', '/admin/listarprodutos');

    // Segundo cadastro com o mesmo nome (deve falhar).
    cy.visit('/admin/cadastrarprodutos');
    produtoPage.preencher(produto);
    produtoPage.cadastrar();

    cy.contains('Já existe produto com esse nome').should('be.visible');
    cy.url().should('include', '/admin/cadastrarprodutos');
  });
});

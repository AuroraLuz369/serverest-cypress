/**
 * Page Object da tela de Cadastro de usuários (/cadastrarusuarios).
 */
class CadastroPage {
  elements = {
    nome: () => cy.get('[data-testid="nome"]'),
    email: () => cy.get('[data-testid="email"]'),
    senha: () => cy.get('[data-testid="password"]'),
    checkboxAdministrador: () => cy.get('[data-testid="checkbox"]'),
    botaoCadastrar: () => cy.get('[data-testid="cadastrar"]'),
  };

  visitar() {
    cy.visit('/cadastrarusuarios');
    return this;
  }

  preencher(usuario) {
    this.elements.nome().clear().type(usuario.nome);
    this.elements.email().clear().type(usuario.email);
    this.elements.senha().clear().type(usuario.password, { log: false });
    return this;
  }

  marcarAdministrador() {
    this.elements.checkboxAdministrador().check();
    return this;
  }

  cadastrar() {
    this.elements.botaoCadastrar().click();
    return this;
  }
}

module.exports = new CadastroPage();

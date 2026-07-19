/**
 * Page Object da tela de Login (/login).
 * Concentra seletores e ações, isolando os testes de mudanças de UI.
 */
class LoginPage {
  elements = {
    email: () => cy.get('[data-testid="email"]'),
    senha: () => cy.get('[data-testid="senha"]'),
    botaoEntrar: () => cy.get('[data-testid="entrar"]'),
    linkCadastrar: () => cy.get('[data-testid="cadastrar"]'),
  };

  visitar() {
    cy.visit('/login');
    return this;
  }

  autenticar(email, senha) {
    this.elements.email().clear().type(email);
    this.elements.senha().clear().type(senha, { log: false });
    this.elements.botaoEntrar().click();
    return this;
  }

  submeter() {
    this.elements.botaoEntrar().click();
    return this;
  }
}

module.exports = new LoginPage();

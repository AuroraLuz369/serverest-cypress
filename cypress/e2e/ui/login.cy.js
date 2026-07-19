const login = require('../../pages/LoginPage');
const { gerarUsuario } = require('../../utils/dataFactory');

/**
 * E2E - Autenticação (Login) pela interface.
 * Cobre cenário positivo (credenciais válidas) e negativos
 * (senha incorreta e campos obrigatórios).
 */
describe('E2E | Login', () => {
  let admin;

  before(() => {
    // Massa de dados: cria dinamicamente um admin válido via API.
    admin = gerarUsuario();
    cy.apiCriarUsuario(admin).its('status').should('eq', 201);
  });

  it('deve autenticar com credenciais válidas e acessar a área administrativa', () => {
    login.visitar().autenticar(admin.email, admin.password);

    cy.contains(`Bem Vindo ${admin.nome}`).should('be.visible');
    cy.url().should('include', '/admin/home');
    cy.get('[data-testid="logout"]').should('be.visible');
  });

  it('não deve autenticar com senha inválida', () => {
    login.visitar().autenticar(admin.email, 'senha-incorreta-123');

    cy.contains('Email e/ou senha inválidos').should('be.visible');
    cy.url().should('include', '/login');
  });

  it('deve exibir mensagens de validação ao enviar o formulário vazio', () => {
    login.visitar().submeter();

    cy.contains('Email é obrigatório').should('be.visible');
    cy.contains('Password é obrigatório').should('be.visible');
    cy.url().should('include', '/login');
  });
});

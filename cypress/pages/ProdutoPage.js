/**
 * Page Object da área administrativa e do cadastro de produtos
 * (/admin/home e /admin/cadastrarprodutos).
 */
class ProdutoPage {
  elements = {
    // Ações da home administrativa
    botaoCadastrarProdutos: () => cy.get('[data-testid="cadastrarProdutos"]'),
    botaoListarProdutos: () => cy.get('[data-testid="listarProdutos"]'),

    // Formulário de cadastro de produto
    nome: () => cy.get('[data-testid="nome"]'),
    preco: () => cy.get('[data-testid="preco"]'),
    descricao: () => cy.get('[data-testid="descricao"]'),
    quantidade: () => cy.get('[data-testid="quantity"]'),
    // Observação: o data-testid do botão de submit contém um typo na aplicação
    // ServeRest ("cadastarProdutos", sem o "r"). Mantido fiel ao DOM real.
    botaoCadastrar: () => cy.get('[data-testid="cadastarProdutos"]'),
  };

  acessarCadastro() {
    this.elements.botaoCadastrarProdutos().click();
    return this;
  }

  preencher(produto) {
    this.elements.nome().clear().type(produto.nome);
    this.elements.preco().clear().type(String(produto.preco));
    this.elements.descricao().clear().type(produto.descricao);
    this.elements.quantidade().clear().type(String(produto.quantidade));
    return this;
  }

  cadastrar() {
    this.elements.botaoCadastrar().click();
    return this;
  }
}

module.exports = new ProdutoPage();

const { faker } = require('@faker-js/faker');

/**
 * Fábrica de massa de dados.
 *
 * Centraliza a geração de dados dinâmicos e únicos, evitando dados
 * "hard-coded" e colisões (ex.: e-mail duplicado) entre execuções.
 * Isso torna os testes independentes, repetíveis e mais estáveis.
 */

/** Gera um e-mail único para evitar conflito de cadastro na API pública. */
const gerarEmailUnico = () =>
  `qa.serverest.${Date.now()}.${faker.string.alphanumeric(6).toLowerCase()}@teste.com`;

/**
 * Gera um usuário válido para cadastro/login.
 * @param {object} overrides - Campos que se deseja sobrescrever.
 */
const gerarUsuario = (overrides = {}) => ({
  nome: faker.person.fullName(),
  email: gerarEmailUnico(),
  password: faker.internet.password({ length: 12, memorable: false }),
  administrador: 'true',
  ...overrides,
});

/**
 * Gera um produto válido com nome único (a API não aceita nomes repetidos).
 * @param {object} overrides - Campos que se deseja sobrescrever.
 */
const gerarProduto = (overrides = {}) => ({
  nome: `${faker.commerce.productName()} ${faker.string.alphanumeric(6)}`,
  preco: faker.number.int({ min: 1, max: 5000 }),
  descricao: faker.commerce.productDescription(),
  quantidade: faker.number.int({ min: 1, max: 500 }),
  ...overrides,
});

module.exports = {
  gerarEmailUnico,
  gerarUsuario,
  gerarProduto,
};

const { defineConfig } = require('cypress');

module.exports = defineConfig({
  e2e: {
    // URL base do front-end (usada pelo cy.visit)
    baseUrl: 'https://front.serverest.dev',
    specPattern: 'cypress/e2e/**/*.cy.js',
    supportFile: 'cypress/support/e2e.js',
    fixturesFolder: 'cypress/fixtures',

    // Estabilidade e evidências
    defaultCommandTimeout: 10000,
    requestTimeout: 15000,
    responseTimeout: 15000,
    video: false,
    screenshotOnRunFailure: true,
    viewportWidth: 1366,
    viewportHeight: 768,

    // Novas tentativas para mitigar instabilidade de ambiente compartilhado
    retries: {
      runMode: 2,
      openMode: 0,
    },

    // Variáveis de ambiente com valores padrão.
    // Podem ser sobrescritas por cypress.env.json (local) ou por
    // variáveis CYPRESS_* no CI, sem expor dados sensíveis no código.
    env: {
      apiUrl: 'https://serverest.dev',
    },

    setupNodeEvents(on, config) {
      // Permite sobrescrever a URL da API via variável de ambiente do sistema
      config.env.apiUrl = process.env.SERVEREST_API_URL || config.env.apiUrl;
      return config;
    },
  },
});

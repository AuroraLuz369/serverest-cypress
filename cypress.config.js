const { defineConfig } = require('cypress');
const { allureCypress } = require('allure-cypress/reporter');

module.exports = defineConfig({
  // O plugin do Allure lê Cypress.env('allure') internamente, por isso o
  // acesso fica habilitado. O nosso código de teste NÃO usa Cypress.env
  // (config pública em cypress/utils/config.js; credenciais geradas em runtime).
  allowCypressEnv: true,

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

    setupNodeEvents(on, config) {
      // Relatório Allure: coleta os resultados em ./allure-results
      allureCypress(on, config, {
        resultsDir: 'allure-results',
      });
      return config;
    },
  },
});

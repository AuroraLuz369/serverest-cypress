const { defineConfig } = require('cypress');

module.exports = defineConfig({
  // Cypress 15: impede que código de navegador leia Cypress.env().
  // Não usamos Cypress.env(); a configuração pública fica em
  // cypress/utils/config.js e as credenciais são geradas em runtime.
  allowCypressEnv: false,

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
  },
});

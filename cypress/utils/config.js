/**
 * Configuração central da suíte.
 *
 * A URL da API do ServeRest é pública e fixa, então fica centralizada aqui
 * (ponto único de manutenção). Dados sensíveis NÃO são configurados: cada
 * execução gera dinamicamente seu próprio usuário e token em runtime.
 */
const API_URL = 'https://serverest.dev';

module.exports = { API_URL };

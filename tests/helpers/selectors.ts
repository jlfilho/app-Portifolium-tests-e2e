/**
 * Seletores centralizados para testes E2E
 * 
 * Metodologia:
 * - Seletores baseados em atributos estáveis do Angular (formControlName, etc.)
 * - Seletores baseados em estrutura semântica HTML
 * - Evitar seletores baseados em classes CSS de estilo
 * 
 * Estes seletores foram identificados através de:
 * 1. Inspeção do DOM renderizado no navegador
 * 2. Análise dos templates HTML do Angular
 * 3. Uso do Playwright codegen para identificação inicial
 */

export const LoginSelectors = {
  // Formulário
  form: 'form',
  loginCard: '.login-card, mat-card',
  
  // Campos de input (baseados em formControlName do Angular)
  emailField: 'input[formControlName="username"]',
  passwordField: 'input[formControlName="password"]',
  
  // Botões
  submitButton: 'button[type="submit"]',
  togglePasswordButton: 'button[mat-icon-button][matSuffix]',
  
  // Mensagens
  errorMessage: '.error-message',
  sessionExpiredMessage: '.session-expired-alert',
  
  // Validação Angular Material
  emailError: 'mat-form-field:has(input[formControlName="username"]) mat-error',
  passwordError: 'mat-form-field:has(input[formControlName="password"]) mat-error',
  
  // Loading
  spinner: 'mat-spinner, .button-spinner',
  
  // Estrutura geral
  appRoot: 'app-root',
  loginContainer: '.login-container',
  loginHeader: '.login-header',
} as const;

/**
 * Exemplo de como usar os seletores:
 * 
 * import { LoginSelectors } from './helpers/selectors';
 * 
 * const emailField = page.locator(LoginSelectors.emailField);
 * await emailField.fill('test@example.com');
 */


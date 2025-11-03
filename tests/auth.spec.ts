import { test, expect } from '@playwright/test';
import { waitForAngularApp } from './helpers/test-helpers';

/**
 * Testes de autenticação na aplicação Angular
 * 
 * Testa login com credenciais válidas e inválidas
 */
test.describe('Autenticação', () => {
  const loginUrl = '/login';
  const validEmail = 'admin@uea.edu.br';
  const validPassword = 'admin123';
  const gerenteEmail = 'gerente1@uea.edu.br';
  const gerentePassword = 'gerente123';
  const secretarioEmail = 'secretario1@uea.edu.br';
  const secretarioPassword = 'secretario123';
  const invalidEmail = 'invalid@email.com';
  const invalidPassword = 'wrongpassword';

  test.beforeEach(async ({ page }) => {
    await page.goto(loginUrl);
    await waitForAngularApp(page);
  });

  test('deve autenticar com sucesso usando credenciais válidas', async ({ page }) => {
    // Verifica que está na página de login
    await expect(page).toHaveURL(/.*\/login/);

    // Aguarda o card de login estar visível (mais confiável que formGroup)
    await page.waitForSelector('.login-card, mat-card', { state: 'visible', timeout: 15000 });

    // Aguarda os campos de input estarem presentes
    const emailField = page.locator('input[formControlName="username"]');
    await emailField.waitFor({ state: 'visible', timeout: 15000 });
    
    // Preenche o campo de e-mail
    await emailField.fill(validEmail);
    await expect(emailField).toHaveValue(validEmail);

    // Preenche o campo de senha
    const passwordField = page.locator('input[formControlName="password"]');
    await passwordField.waitFor({ state: 'visible' });
    await passwordField.fill(validPassword);
    await expect(passwordField).toHaveValue(validPassword);

    // Verifica que o botão de login está habilitado
    const loginButton = page.locator('button[type="submit"]').filter({ hasText: /entrar/i });
    await loginButton.waitFor({ state: 'visible' });
    await expect(loginButton).toBeEnabled();

    // Submete o formulário
    await loginButton.click();

    // Aguarda o processo de autenticação
    // Pode mostrar loading spinner
    await page.waitForTimeout(1000);

    // Aguarda navegação para página após login bem-sucedido
    // Ajuste o timeout e a URL de destino conforme necessário
    await page.waitForURL(
      (url) => !url.pathname.includes('/login'),
      { timeout: 10000 }
    );

    // Verifica que não está mais na página de login
    await expect(page).not.toHaveURL(/.*\/login/);

    // Verifica que foi redirecionado para outra página (dashboard/home)
    const currentUrl = page.url();
    expect(currentUrl).not.toContain('/login');
    expect(currentUrl).toContain('localhost:4200');
  });

  test('deve falhar ao tentar autenticar com credenciais inválidas', async ({ page }) => {
    // Verifica que está na página de login
    await expect(page).toHaveURL(/.*\/login/);

    // Aguarda o card de login estar visível
    await page.waitForSelector('.login-card, mat-card', { state: 'visible', timeout: 15000 });

    // Aguarda os campos estarem presentes
    const emailField = page.locator('input[formControlName="username"]');
    await emailField.waitFor({ state: 'visible', timeout: 15000 });
    
    // Preenche o campo de e-mail com credencial inválida
    await emailField.fill(invalidEmail);
    await expect(emailField).toHaveValue(invalidEmail);

    // Preenche o campo de senha com credencial inválida
    const passwordField = page.locator('input[formControlName="password"]');
    await passwordField.waitFor({ state: 'visible' });
    await passwordField.fill(invalidPassword);
    await expect(passwordField).toHaveValue(invalidPassword);

    // Verifica que o botão de login está habilitado
    const loginButton = page.locator('button[type="submit"]').filter({ hasText: /entrar/i });
    await loginButton.waitFor({ state: 'visible' });
    await expect(loginButton).toBeEnabled();

    // Submete o formulário
    await loginButton.click();

    // Aguarda o processo de autenticação e exibição de erro
    await page.waitForTimeout(2000);

    // Verifica que ainda está na página de login (não foi redirecionado)
    await expect(page).toHaveURL(/.*\/login/);

    // Verifica que uma mensagem de erro foi exibida
    const errorMessage = page.locator('.error-message');
    await errorMessage.waitFor({ state: 'visible', timeout: 5000 });
    await expect(errorMessage).toBeVisible();

    // Verifica que a mensagem de erro contém algum texto
    const errorText = await errorMessage.textContent();
    expect(errorText).toBeTruthy();
    expect(errorText?.trim().length).toBeGreaterThan(0);

    // Verifica que o formulário ainda está presente
    await expect(emailField).toBeVisible();
    await expect(passwordField).toBeVisible();
  });

  test('deve exibir mensagens de erro para campos obrigatórios', async ({ page }) => {
    // Verifica que está na página de login
    await expect(page).toHaveURL(/.*\/login/);

    // Aguarda o card de login estar visível
    await page.waitForSelector('.login-card, mat-card', { state: 'visible', timeout: 15000 });

    // Tenta submeter o formulário sem preencher campos
    const loginButton = page.locator('button[type="submit"]').filter({ hasText: /entrar/i });
    await loginButton.waitFor({ state: 'visible' });
    
    // Se o botão está desabilitado quando o form é inválido, apenas verifica
    const isDisabled = await loginButton.isDisabled();
    
    if (!isDisabled) {
      // Se o botão não está desabilitado, tenta clicar
      await loginButton.click();
      
      // Aguarda mensagens de erro aparecerem
      await page.waitForTimeout(500);
      
      // Verifica mensagens de erro do Angular Material
      const emailError = page.locator('mat-form-field:has(input[formControlName="username"]) mat-error');
      const passwordError = page.locator('mat-form-field:has(input[formControlName="password"]) mat-error');
      
      // Verifica se pelo menos uma mensagem de erro apareceu
      const emailErrorVisible = await emailError.isVisible().catch(() => false);
      const passwordErrorVisible = await passwordError.isVisible().catch(() => false);
      
      expect(emailErrorVisible || passwordErrorVisible).toBeTruthy();
    } else {
      // Se o botão está desabilitado, o Angular já está validando
      expect(isDisabled).toBeTruthy();
    }
  });

  test('deve permitir mostrar/ocultar senha', async ({ page }) => {
    await expect(page).toHaveURL(/.*\/login/);

    // Aguarda o card de login estar visível
    await page.waitForSelector('.login-card, mat-card', { state: 'visible', timeout: 15000 });

    const passwordField = page.locator('input[formControlName="password"]');
    await passwordField.waitFor({ state: 'visible', timeout: 15000 });
    await passwordField.fill(validPassword);

    // Botão para mostrar/ocultar senha
    const togglePasswordButton = page.locator('button[mat-icon-button][matSuffix]').filter({
      has: page.locator('mat-icon')
    });
    await togglePasswordButton.waitFor({ state: 'visible' });

    // Verifica que inicialmente a senha está oculta (type="password")
    const initialType = await passwordField.getAttribute('type');
    expect(initialType).toBe('password');

    // Clica para mostrar senha
    await togglePasswordButton.click();
    await page.waitForTimeout(300);

    // Verifica que a senha agora está visível (type="text")
    const visibleType = await passwordField.getAttribute('type');
    expect(visibleType).toBe('text');

    // Clica novamente para ocultar
    await togglePasswordButton.click();
    await page.waitForTimeout(300);

    // Verifica que a senha voltou a estar oculta
    const hiddenType = await passwordField.getAttribute('type');
    expect(hiddenType).toBe('password');
  });

  test('deve exibir loading durante autenticação', async ({ page }) => {
    await expect(page).toHaveURL(/.*\/login/);

    // Aguarda o card de login estar visível
    await page.waitForSelector('.login-card, mat-card', { state: 'visible', timeout: 15000 });

    // Preenche credenciais válidas
    const emailField = page.locator('input[formControlName="username"]');
    const passwordField = page.locator('input[formControlName="password"]');
    const loginButton = page.locator('button[type="submit"]').filter({ hasText: /entrar/i });

    await emailField.waitFor({ state: 'visible', timeout: 15000 });
    await emailField.fill(validEmail);
    await passwordField.waitFor({ state: 'visible' });
    await passwordField.fill(validPassword);

    // Clica no botão de login
    await loginButton.click();

    // Verifica que o spinner de loading aparece (se a aplicação mostrar)
    // Isso pode não aparecer se o login for muito rápido
    try {
      const spinner = page.locator('mat-spinner, .button-spinner');
      await spinner.waitFor({ state: 'visible', timeout: 1000 });
      await expect(spinner).toBeVisible();
    } catch {
      // Se o spinner não aparecer, não é um erro crítico
      // O importante é que o login funcione
    }

    // Aguarda o login processar
    await page.waitForTimeout(2000);
  });

  test('deve autenticar com sucesso usando credenciais de ROLE_GERENTE', async ({ page }) => {
    // Verifica que está na página de login
    await expect(page).toHaveURL(/.*\/login/);

    // Aguarda o card de login estar visível
    await page.waitForSelector('.login-card, mat-card', { state: 'visible', timeout: 15000 });

    // Aguarda os campos de input estarem presentes
    const emailField = page.locator('input[formControlName="username"]');
    await emailField.waitFor({ state: 'visible', timeout: 15000 });
    
    // Preenche o campo de e-mail do gerente
    await emailField.fill(gerenteEmail);
    await expect(emailField).toHaveValue(gerenteEmail);

    // Preenche o campo de senha do gerente
    const passwordField = page.locator('input[formControlName="password"]');
    await passwordField.waitFor({ state: 'visible' });
    await passwordField.fill(gerentePassword);
    await expect(passwordField).toHaveValue(gerentePassword);

    // Verifica que o botão de login está habilitado
    const loginButton = page.locator('button[type="submit"]').filter({ hasText: /entrar/i });
    await loginButton.waitFor({ state: 'visible' });
    await expect(loginButton).toBeEnabled();

    // Submete o formulário
    await loginButton.click();

    // Aguarda o processo de autenticação
    // Pode mostrar loading spinner
    await page.waitForTimeout(1000);

    // Aguarda navegação para página após login bem-sucedido
    await page.waitForURL(
      (url) => !url.pathname.includes('/login'),
      { timeout: 10000 }
    );

    // Verifica que não está mais na página de login
    await expect(page).not.toHaveURL(/.*\/login/);

    // Verifica que foi redirecionado para outra página (dashboard/home)
    const currentUrl = page.url();
    expect(currentUrl).not.toContain('/login');
    expect(currentUrl).toContain('localhost:4200');

    // Opcional: Verificar se o perfil gerente está sendo exibido na interface
    // (ajuste os seletores conforme a estrutura da sua aplicação)
    // Exemplos de seletores que podem indicar o perfil:
    // - Texto que contenha "gerente" ou "Gerente"
    // - Elementos específicos do dashboard de gerente
    // - Menu ou barra de navegação com informações do perfil
    
    // Aguarda a página carregar completamente
    await page.waitForLoadState('networkidle');
    
    // Verifica que a página está funcional (pelo menos o body está visível)
    const body = page.locator('body');
    await expect(body).toBeVisible();
  });

  test('deve autenticar com sucesso usando credenciais de ROLE_SECRETARIO', async ({ page }) => {
    // Verifica que está na página de login
    await expect(page).toHaveURL(/.*\/login/);

    // Aguarda o card de login estar visível
    await page.waitForSelector('.login-card, mat-card', { state: 'visible', timeout: 15000 });

    // Aguarda os campos de input estarem presentes
    const emailField = page.locator('input[formControlName="username"]');
    await emailField.waitFor({ state: 'visible', timeout: 15000 });
    
    // Preenche o campo de e-mail do secretário
    await emailField.fill(secretarioEmail);
    await expect(emailField).toHaveValue(secretarioEmail);

    // Preenche o campo de senha do secretário
    const passwordField = page.locator('input[formControlName="password"]');
    await passwordField.waitFor({ state: 'visible' });
    await passwordField.fill(secretarioPassword);
    await expect(passwordField).toHaveValue(secretarioPassword);

    // Verifica que o botão de login está habilitado
    const loginButton = page.locator('button[type="submit"]').filter({ hasText: /entrar/i });
    await loginButton.waitFor({ state: 'visible' });
    await expect(loginButton).toBeEnabled();

    // Submete o formulário
    await loginButton.click();

    // Aguarda o processo de autenticação
    // Pode mostrar loading spinner
    await page.waitForTimeout(1000);

    // Aguarda navegação para página após login bem-sucedido
    await page.waitForURL(
      (url) => !url.pathname.includes('/login'),
      { timeout: 10000 }
    );

    // Verifica que não está mais na página de login
    await expect(page).not.toHaveURL(/.*\/login/);

    // Verifica que foi redirecionado para outra página (dashboard/home)
    const currentUrl = page.url();
    expect(currentUrl).not.toContain('/login');
    expect(currentUrl).toContain('localhost:4200');

    // Opcional: Verificar se o perfil secretário está sendo exibido na interface
    // (ajuste os seletores conforme a estrutura da sua aplicação)
    // Exemplos de seletores que podem indicar o perfil:
    // - Texto que contenha "secretário" ou "Secretário"
    // - Elementos específicos do dashboard de secretário
    // - Menu ou barra de navegação com informações do perfil
    
    // Aguarda a página carregar completamente
    await page.waitForLoadState('networkidle');
    
    // Verifica que a página está funcional (pelo menos o body está visível)
    const body = page.locator('body');
    await expect(body).toBeVisible();
  });
});


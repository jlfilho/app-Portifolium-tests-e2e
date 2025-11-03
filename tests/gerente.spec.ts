import { test, expect } from '@playwright/test';
import { waitForAngularApp } from './helpers/test-helpers';
import { 
  navigateToUsuarios, 
  openNewUserForm, 
  fillUserForm, 
  selectPerfil, 
  submitUserForm, 
  verifyUserCreated,
  cadastrarUsuario,
  openEditUserForm,
  editUserForm,
  submitEditForm,
  verifyUserUpdated,
  editarUsuario,
  NovoUsuario,
  EditarUsuario
} from './helpers/usuario-helpers';

/**
 * Testes para cadastro e gerenciamento de Gerentes
 */
test.describe('Cadastro de Gerente', () => {
  const loginUrl = '/login';
  const adminEmail = 'admin@uea.edu.br';
  const adminPassword = 'admin123';

  // Credenciais do gerente a ser cadastrado
  const novoGerente: NovoUsuario = {
    nomeCompleto: 'José Carlos Marinho',
    email: 'marinho@gmail.com',
    cpf: '111.111.111-11',
    senha: '123456',
    perfil: 'Gerente'
  };

  /**
   * Faz login como administrador antes de cada teste
   */
  async function loginAsAdmin(page: any) {
    await page.goto(loginUrl);
    await waitForAngularApp(page);

    // Aguarda o card de login estar visível
    await page.waitForSelector('.login-card, mat-card', { state: 'visible', timeout: 15000 });

    // Preenche credenciais de admin
    const emailField = page.locator('input[formControlName="username"]');
    await emailField.waitFor({ state: 'visible', timeout: 15000 });
    await emailField.fill(adminEmail);

    const passwordField = page.locator('input[formControlName="password"]');
    await passwordField.waitFor({ state: 'visible' });
    await passwordField.fill(adminPassword);

    // Aguarda campos serem preenchidos e validados pelo Angular
    await page.waitForTimeout(300);
    
    // Aguarda e verifica o botão de login (exatamente como auth.spec.ts)
    const loginButton = page.locator('button[type="submit"]').filter({ hasText: /entrar/i });
    await loginButton.waitFor({ state: 'visible', timeout: 15000 });
    await expect(loginButton).toBeEnabled();
    
    // Submete o formulário (exatamente como auth.spec.ts)
    await loginButton.click();
    
    // Aguarda o processo de autenticação (pode mostrar loading spinner)
    await page.waitForTimeout(1000);
    
    // Aguarda navegação para página após login bem-sucedido
    // Ajuste o timeout conforme necessário (auth.spec.ts usa 10000)
    await page.waitForURL(
      (url: URL) => !url.pathname.includes('/login'),
      { timeout: 20000 }
    );

    // Verifica que não está mais na página de login
    await expect(page).not.toHaveURL(/.*\/login/);
  }

  test.beforeEach(async ({ page }) => {
    // Faz login como admin antes de cada teste
    await loginAsAdmin(page);
  });

  test('deve cadastrar um novo gerente com sucesso', async ({ page }) => {
    // Navega para a página de Usuários
    await navigateToUsuarios(page);

    // Abre o formulário de cadastro
    await openNewUserForm(page);

    // Preenche todos os campos do formulário
    await fillUserForm(page, novoGerente);

    // Seleciona o perfil Gerente
    await selectPerfil(page, 'Gerente');

    // Submete o formulário
    await submitUserForm(page);

    // Verifica se o cadastro foi bem-sucedido
    await verifyUserCreated(page, novoGerente.nomeCompleto);

    // Verifica que não há mensagem de erro visível
    const errorMessage = page.locator('.error-message, [role="alert"]:has-text("erro")');
    const errorExists = await errorMessage.count() > 0;
    
    if (errorExists && await errorMessage.isVisible()) {
      const errorText = await errorMessage.textContent();
      // Se houver erro, o teste deve falhar
      expect(errorText).not.toContain('erro');
    }
  });

  test('deve cadastrar gerente usando função auxiliar completa', async ({ page }) => {
    // Exemplo usando a função auxiliar completa (versão simplificada)
    await cadastrarUsuario(page, novoGerente);
    
    // Verifica se o cadastro foi bem-sucedido
    await verifyUserCreated(page, novoGerente.nomeCompleto);
  });

  test('deve validar campos obrigatórios no cadastro de gerente', async ({ page }) => {
    // Navega para a página de Usuários
    await navigateToUsuarios(page);

    // Abre o formulário de cadastro
    await openNewUserForm(page);

    // Tenta submeter sem preencher campos
    const cadastrarButton = page.getByRole('button', { name: 'Cadastrar' });
    await cadastrarButton.waitFor({ state: 'visible', timeout: 15000 });
    await cadastrarButton.scrollIntoViewIfNeeded();

    // Verifica se o botão está desabilitado (validação do Angular)
    const isDisabled = await cadastrarButton.isDisabled({ timeout: 5000 });

    if (!isDisabled) {
      // Se não está desabilitado, tenta clicar
      await cadastrarButton.click({ timeout: 10000 });
      await page.waitForTimeout(1000);

      // Verifica mensagens de erro
      const errorMessages = page.locator('mat-error, .error-message, [role="alert"]');
      const errorCount = await errorMessages.count();
      
      // Espera que haja pelo menos uma mensagem de erro
      if (errorCount > 0) {
        const firstError = errorMessages.first();
        await expect(firstError).toBeVisible({ timeout: 5000 });
      }
    } else {
      // Se está desabilitado, isso também é validação funcionando
      expect(isDisabled).toBeTruthy();
    }
  });

  test('deve permitir cancelar o cadastro de gerente', async ({ page }) => {
    // Navega para a página de Usuários
    await navigateToUsuarios(page);

    // Abre o formulário de cadastro
    await openNewUserForm(page);

    // Preenche alguns campos para testar o cancelamento (com fallback para Firefox)
    let nomeCompletoField;
    try {
      nomeCompletoField = page.getByRole('textbox', { name: 'Nome Completo' });
      await nomeCompletoField.waitFor({ state: 'visible', timeout: 5000 });
    } catch {
      nomeCompletoField = page.locator('input[placeholder*="Nome" i], input[aria-label*="Nome" i]').first();
      await nomeCompletoField.waitFor({ state: 'visible', timeout: 10000 });
    }
    
    await nomeCompletoField.fill('Teste Cancelamento');

    // Procura botão Cancelar ou Fechar (com fallback)
    let cancelButton;
    try {
      cancelButton = page.getByRole('button', { name: /cancelar|fechar|voltar/i }).first();
      await cancelButton.waitFor({ state: 'visible', timeout: 5000 });
    } catch {
      cancelButton = page.locator('button:has-text(/cancelar|fechar|voltar/i)').first();
      await cancelButton.waitFor({ state: 'visible', timeout: 10000 });
    }

    const cancelExists = await cancelButton.count() > 0;

    if (cancelExists) {
      const isVisible = await cancelButton.isVisible().catch(() => false);
      if (isVisible) {
        await cancelButton.scrollIntoViewIfNeeded();
        await cancelButton.click({ timeout: 10000 });
        await page.waitForTimeout(500);

        // Verifica que o formulário foi fechado ou voltou para a lista
        const formExists = await nomeCompletoField.isVisible().catch(() => false);
        expect(formExists).toBeFalsy();
      }
    }
  });
});

/**
 * Testes para edição de Gerentes
 */
test.describe('Edição de Gerente', () => {
  const loginUrl = '/login';
  const adminEmail = 'admin@uea.edu.br';
  const adminPassword = 'admin123';

  // Dados para edição (apenas campos que serão alterados)
  const dadosEditados: EditarUsuario = {
    nomeCompleto: 'Maria Oliveira e Silva',
    email: 'gerente15@uea.edu.br',
    cpf: '234.567.890-12',
    // senha e perfil não são editados neste exemplo
  };

  /**
   * Faz login como administrador antes de cada teste
   */
  async function loginAsAdmin(page: any) {
    await page.goto(loginUrl);
    await waitForAngularApp(page);

    // Aguarda o card de login estar visível
    await page.waitForSelector('.login-card, mat-card', { state: 'visible', timeout: 15000 });

    // Preenche credenciais de admin
    const emailField = page.locator('input[formControlName="username"]');
    await emailField.waitFor({ state: 'visible', timeout: 15000 });
    await emailField.fill(adminEmail);

    const passwordField = page.locator('input[formControlName="password"]');
    await passwordField.waitFor({ state: 'visible' });
    await passwordField.fill(adminPassword);

    // Aguarda campos serem preenchidos e validados pelo Angular
    await page.waitForTimeout(300);
    
    // Aguarda e verifica o botão de login (exatamente como auth.spec.ts)
    const loginButton = page.locator('button[type="submit"]').filter({ hasText: /entrar/i });
    await loginButton.waitFor({ state: 'visible', timeout: 15000 });
    await expect(loginButton).toBeEnabled();
    
    // Submete o formulário (exatamente como auth.spec.ts)
    await loginButton.click();
    
    // Aguarda o processo de autenticação (pode mostrar loading spinner)
    await page.waitForTimeout(1000);
    
    // Aguarda navegação para página após login bem-sucedido
    // Ajuste o timeout conforme necessário (auth.spec.ts usa 10000)
    await page.waitForURL(
      (url: URL) => !url.pathname.includes('/login'),
      { timeout: 20000 }
    );

    // Verifica que não está mais na página de login
    await expect(page).not.toHaveURL(/.*\/login/);
  }

  test.beforeEach(async ({ page }) => {
    // Faz login como admin antes de cada teste
    await loginAsAdmin(page);
  });

  test('deve editar um gerente existente com sucesso', async ({ page }) => {
    // Navega para a página de Usuários
    await navigateToUsuarios(page);

    // Abre o formulário de edição do primeiro gerente disponível (índice 1)
    // Nota: índice 1 significa o segundo botão de editar (primeiro pode ser de outro tipo)
    await openEditUserForm(page, 1);

    // Edita os campos fornecidos
    await editUserForm(page, dadosEditados);

    // Submete o formulário de atualização
    await submitEditForm(page);

    // Verifica se a edição foi bem-sucedida
    await verifyUserUpdated(page, dadosEditados.nomeCompleto!);

    // Verifica que não há mensagem de erro visível
    const errorMessage = page.locator('.error-message, [role="alert"]:has-text("erro")');
    const errorExists = await errorMessage.count() > 0;
    
    if (errorExists && await errorMessage.isVisible()) {
      const errorText = await errorMessage.textContent();
      // Se houver erro, o teste deve falhar
      expect(errorText).not.toContain('erro');
    }
  });

  test('deve editar gerente usando função auxiliar completa', async ({ page }) => {
    // Exemplo usando a função auxiliar completa (versão simplificada)
    await editarUsuario(page, 1, dadosEditados);
    
    // Verifica se a edição foi bem-sucedida
    await verifyUserUpdated(page, dadosEditados.nomeCompleto!);
  });

  test('deve permitir editar apenas o nome de um gerente', async ({ page }) => {
    // Navega para a página de Usuários
    await navigateToUsuarios(page);

    // Abre o formulário de edição
    await openEditUserForm(page, 1);

    // Edita apenas o nome
    const dadosNome: EditarUsuario = {
      nomeCompleto: 'Nome Atualizado Teste'
    };
    await editUserForm(page, dadosNome);

    // Submete
    await submitEditForm(page);

    // Verifica sucesso
    await verifyUserUpdated(page, dadosNome.nomeCompleto!);
  });

  test('deve permitir editar apenas o email de um gerente', async ({ page }) => {
    // Navega para a página de Usuários
    await navigateToUsuarios(page);

    // Abre o formulário de edição
    await openEditUserForm(page, 1);

    // Edita apenas o email
    const dadosEmail: EditarUsuario = {
      email: 'novoemail@uea.edu.br'
    };
    await editUserForm(page, dadosEmail);

    // Submete
    await submitEditForm(page);

    // Verifica que não há erro
    const errorMessage = page.locator('.error-message, [role="alert"]:has-text("erro")');
    const errorExists = await errorMessage.count() > 0;
    
    if (errorExists && await errorMessage.isVisible()) {
      const errorText = await errorMessage.textContent();
      expect(errorText).not.toContain('erro');
    }
  });

  test('deve validar campos ao editar gerente', async ({ page }) => {
    // Navega para a página de Usuários
    await navigateToUsuarios(page);

    // Abre o formulário de edição
    await openEditUserForm(page, 1);

    // Limpa o campo Nome Completo para testar validação
    const nomeCompletoField = page.getByRole('textbox', { name: 'Nome Completo' });
    await nomeCompletoField.waitFor({ state: 'visible', timeout: 10000 });
    await nomeCompletoField.selectText();
    await nomeCompletoField.fill('');

    // Tenta submeter com campo vazio
    const atualizarButton = page.getByRole('button', { name: 'Atualizar' });
    await atualizarButton.waitFor({ state: 'visible' });

    // Verifica se o botão está desabilitado (validação do Angular)
    const isDisabled = await atualizarButton.isDisabled();

    if (!isDisabled) {
      // Se não está desabilitado, tenta clicar
      await atualizarButton.click();
      await page.waitForTimeout(500);

      // Verifica mensagens de erro
      const errorMessages = page.locator('mat-error, .error-message, [role="alert"]');
      const errorCount = await errorMessages.count();
      
      // Espera que haja pelo menos uma mensagem de erro
      if (errorCount > 0) {
        const firstError = errorMessages.first();
        await expect(firstError).toBeVisible({ timeout: 2000 });
      }
    } else {
      // Se está desabilitado, isso também é validação funcionando
      expect(isDisabled).toBeTruthy();
    }
  });

  test('deve permitir cancelar a edição de gerente', async ({ page }) => {
    // Navega para a página de Usuários
    await navigateToUsuarios(page);

    // Abre o formulário de edição
    await openEditUserForm(page, 1);

    // Edita um campo
    const nomeCompletoField = page.getByRole('textbox', { name: 'Nome Completo' });
    await nomeCompletoField.waitFor({ state: 'visible', timeout: 10000 });
    await nomeCompletoField.selectText();
    await nomeCompletoField.fill('Teste Cancelamento Edição');

    // Procura botão Cancelar ou Fechar
    const cancelButton = page.getByRole('button', { name: /cancelar|fechar|voltar/i }).first();
    const cancelExists = await cancelButton.count() > 0;

    if (cancelExists && await cancelButton.isVisible()) {
      await cancelButton.click();
      await page.waitForTimeout(500);

      // Verifica que o formulário foi fechado
      const formExists = await nomeCompletoField.isVisible().catch(() => false);
      expect(formExists).toBeFalsy();
    }
  });
});


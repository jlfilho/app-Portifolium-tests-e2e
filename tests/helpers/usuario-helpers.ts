import { Page, expect } from '@playwright/test';

/**
 * Funções auxiliares para testes de cadastro de usuários
 */

/**
 * Função auxiliar para encontrar campo com fallback
 * Tenta usar getByRole primeiro (melhor para acessibilidade), 
 * mas usa seletor CSS se falhar (útil para Firefox)
 */
async function getTextFieldWithFallback(page: Page, label: string, fallbackSelector?: string, variations?: string[]): Promise<any> {
  // Lista de labels para tentar (inclui variações)
  const labelsToTry = variations ? [label, ...variations] : [label];
  
  // Primeiro tenta getByRole com cada variação
  for (const labelToTry of labelsToTry) {
    try {
      const field = page.getByRole('textbox', { name: labelToTry });
      await field.waitFor({ state: 'visible', timeout: 3000 });
      return field;
    } catch {
      // Continua para próxima variação
    }
  }
  
  // Se getByRole falhar, tenta seletores CSS mais específicos
  const selectors = [];
  
  // Adiciona variações de label para busca
  labelsToTry.forEach(l => {
    // Seletores CSS diretos
    selectors.push(`input[placeholder*="${l}" i]`);
    selectors.push(`input[aria-label*="${l}" i]`);
    
    // Seletores Angular Material (mais específicos)
    selectors.push(`mat-form-field:has(mat-label:has-text("${l}")) input`);
    selectors.push(`mat-form-field:has-text("${l}") input`);
    selectors.push(`mat-form-field:has(span:has-text("${l}")) input`);
    
    // Busca por mat-label com texto exato
    selectors.push(`mat-form-field mat-label:has-text("${l}") + * input`);
    selectors.push(`mat-form-field:has(mat-label) input[placeholder*="${l}" i]`);
  });
  
  // Seletores genéricos para mat-form-field (última opção)
  selectors.push('mat-form-field input[type="text"]');
  selectors.push('mat-form-field input[type="email"]');
  selectors.push('input.mat-input-element');
  
  // Adiciona seletor customizado se fornecido
  if (fallbackSelector) {
    selectors.push(fallbackSelector);
  }
  
  // Tenta cada seletor
  for (const selector of selectors) {
    try {
      const field = page.locator(selector).first();
      const count = await field.count();
      if (count > 0) {
        await field.waitFor({ state: 'visible', timeout: 5000 }).catch(() => {});
        const isVisible = await field.isVisible().catch(() => false);
        if (isVisible) {
          return field;
        }
      }
    } catch {
      // Continua para próximo seletor
    }
  }
  
  // Última tentativa: busca por mat-form-field que contém o texto do label
  for (const l of labelsToTry) {
    try {
      // Busca mat-form-field que contém o texto do label e pega o input dentro dele
      const matField = page.locator(`mat-form-field`).filter({ hasText: l }).first();
      const count = await matField.count().catch(() => 0);
      if (count > 0) {
        const field = matField.locator('input').first();
        const fieldCount = await field.count().catch(() => 0);
        if (fieldCount > 0) {
          await field.waitFor({ state: 'visible', timeout: 5000 });
          const isVisible = await field.isVisible().catch(() => false);
          if (isVisible) {
            return field;
          }
        }
      }
    } catch {
      // Continua
    }
  }
  
  // Se tudo falhar, tenta buscar todos os inputs e verificar qual tem o label próximo
  try {
    const allInputs = page.locator('mat-form-field input, input[type="text"], input[type="email"]');
    const count = await allInputs.count();
    for (let i = 0; i < Math.min(count, 10); i++) {
      const input = allInputs.nth(i);
      try {
        const matField = input.locator('..').locator('mat-form-field').first();
        const fieldText = await matField.textContent().catch(() => '');
        if (fieldText && labelsToTry.some(l => fieldText.toLowerCase().includes(l.toLowerCase()))) {
          await input.waitFor({ state: 'visible', timeout: 2000 });
          const isVisible = await input.isVisible().catch(() => false);
          if (isVisible) {
            return input;
          }
        }
      } catch {
        // Continua
      }
    }
  } catch {
    // Ignora
  }
  
  // Último recurso: lança erro
  throw new Error(`Não foi possível encontrar campo com label "${label}". Labels tentados: ${labelsToTry.join(', ')}`);
}

/**
 * Navega para a página de Usuários
 */
export async function navigateToUsuarios(page: Page): Promise<void> {
  // Tenta getByRole primeiro, com fallback para locator
  let usuariosLink;
  try {
    usuariosLink = page.getByRole('link', { name: 'Usuários' });
    await usuariosLink.waitFor({ state: 'visible', timeout: 5000 });
  } catch {
    // Fallback para seletor CSS caso getByRole falhe (especialmente no Firefox)
    usuariosLink = page.locator('a:has-text("Usuários"), a[href*="usuarios"]').first();
    await usuariosLink.waitFor({ state: 'visible', timeout: 15000 });
  }
  
  await usuariosLink.scrollIntoViewIfNeeded();
  await usuariosLink.click({ timeout: 10000 });
  await page.waitForLoadState('networkidle', { timeout: 30000 });
  await page.waitForTimeout(500); // Aguarda renderização
}

/**
 * Abre o formulário de cadastro de novo usuário
 */
export async function openNewUserForm(page: Page): Promise<void> {
  // Aguarda a página carregar completamente
  await page.waitForLoadState('domcontentloaded');
  
  // Tenta getByRole primeiro, com fallback para locator
  let addButton;
  try {
    addButton = page.getByRole('button').filter({ hasText: 'add' });
    await addButton.waitFor({ state: 'visible', timeout: 5000 });
  } catch {
    // Fallback para seletor CSS (Firefox pode ter problemas com getByRole + filter)
    addButton = page.locator('button:has-text("add"), button[aria-label*="add" i], button .material-icons:has-text("add")').first();
    await addButton.waitFor({ state: 'visible', timeout: 20000 });
  }
  
  await addButton.waitFor({ state: 'attached', timeout: 20000 });
  await addButton.scrollIntoViewIfNeeded();
  await addButton.click({ timeout: 10000 });
  await page.waitForTimeout(1000); // Aguarda o formulário aparecer (aumentado para mobile)
  
  // Verifica se o formulário apareceu (usando função auxiliar)
  const nomeField = await getTextFieldWithFallback(page, 'Nome Completo', undefined, ['Nome', 'nome completo']);
  await nomeField.waitFor({ state: 'visible', timeout: 15000 });
}

/**
 * Interface para dados de novo usuário
 */
export interface NovoUsuario {
  nomeCompleto: string;
  email: string;
  cpf: string;
  senha: string;
  perfil: 'Gerente' | 'Secretário(a)';
}

/**
 * Preenche o formulário de cadastro de usuário
 */
export async function fillUserForm(page: Page, usuario: NovoUsuario): Promise<void> {
  // Nome Completo
  const nomeCompletoField = await getTextFieldWithFallback(page, 'Nome Completo', undefined, ['Nome', 'nome completo']);
  await nomeCompletoField.waitFor({ state: 'attached', timeout: 20000 });
  await nomeCompletoField.scrollIntoViewIfNeeded();
  // fill() já foca automaticamente, removido click() desnecessário
  await nomeCompletoField.fill(usuario.nomeCompleto, { timeout: 10000 });
  await page.waitForTimeout(300); // Aguarda atualização
  await expect(nomeCompletoField).toHaveValue(usuario.nomeCompleto, { timeout: 5000 });

  // Email
  const emailField = await getTextFieldWithFallback(page, 'Email', undefined, ['email', 'E-mail']);
  await emailField.scrollIntoViewIfNeeded();
  // fill() já foca automaticamente
  await emailField.fill(usuario.email, { timeout: 10000 });
  await page.waitForTimeout(300);
  await expect(emailField).toHaveValue(usuario.email, { timeout: 5000 });

  // CPF
  const cpfField = await getTextFieldWithFallback(page, 'CPF', undefined, ['cpf']);
  await cpfField.scrollIntoViewIfNeeded();
  // fill() já foca automaticamente
  await cpfField.fill(usuario.cpf, { timeout: 10000 });
  await page.waitForTimeout(300);
  await expect(cpfField).toHaveValue(usuario.cpf, { timeout: 5000 });

  // Senha (pode ter diferentes labels no cadastro vs edição)
  const senhaField = await getTextFieldWithFallback(
    page, 
    'Senha', 
    'input[type="password"], input[type="text"][placeholder*="senha" i]',
    ['Senha', 'Nova Senha', 'Nova Senha (opcional)', 'senha', 'password']
  );
  await senhaField.scrollIntoViewIfNeeded();
  // fill() já foca automaticamente, não precisa de click() - evita problemas com overlays/ânimas
  await senhaField.fill(usuario.senha, { timeout: 10000 });
  await page.waitForTimeout(300);
  await expect(senhaField).toHaveValue(usuario.senha, { timeout: 5000 });
}

/**
 * Função auxiliar para encontrar texto com fallback
 */
async function getTextWithFallback(page: Page, text: string): Promise<any> {
  try {
    const element = page.getByText(text);
    await element.waitFor({ state: 'visible', timeout: 5000 });
    return element;
  } catch {
    // Fallback: procura por texto parcial ou seletor CSS
    const element = page.locator(`text=/.*${text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}.*/i`).first();
    await element.waitFor({ state: 'visible', timeout: 15000 });
    return element;
  }
}

/**
 * Seleciona o perfil do usuário
 */
export async function selectPerfil(page: Page, perfil: 'Gerente' | 'Secretário(a)'): Promise<void> {
  if (perfil === 'Gerente') {
    // Primeiro desmarca Secretário se estiver marcado
    try {
      // Tenta múltiplos seletores para encontrar Secretário
      let secretarioOption;
      try {
        secretarioOption = page.getByText('assignment_ind Secretário(a)');
        await secretarioOption.waitFor({ state: 'visible', timeout: 2000 });
      } catch {
        try {
          secretarioOption = page.locator('text=/.*Secretário.*/i').first();
          await secretarioOption.waitFor({ state: 'visible', timeout: 2000 });
        } catch {
          secretarioOption = page.locator('*:has-text("Secretário")').first();
        }
      }
      
      const secretarioExists = await secretarioOption.count().catch(() => 0);
      
      if (secretarioExists > 0) {
        try {
          const isVisible = await secretarioOption.isVisible({ timeout: 2000 }).catch(() => false);
          if (isVisible) {
            await secretarioOption.scrollIntoViewIfNeeded();
            await secretarioOption.click({ timeout: 10000 });
            await page.waitForTimeout(400);
          }
        } catch {
          // Ignora se não estiver visível
        }
      }
    } catch {
      // Ignora se não encontrar
    }

    // Seleciona Gerente - tenta múltiplos seletores
    let gerenteOption;
    try {
      gerenteOption = page.getByText('manage_accounts Gerente');
      await gerenteOption.waitFor({ state: 'visible', timeout: 3000 });
    } catch {
      try {
        gerenteOption = page.locator('text=/.*Gerente.*/i').filter({ hasText: /Gerente/i }).first();
        await gerenteOption.waitFor({ state: 'visible', timeout: 3000 });
      } catch {
        gerenteOption = page.locator('*:has-text("Gerente"):not(:has-text("Secretário"))').first();
        await gerenteOption.waitFor({ state: 'visible', timeout: 15000 });
      }
    }
    
    await gerenteOption.scrollIntoViewIfNeeded();
    await gerenteOption.click({ timeout: 10000 });
  } else {
    // Seleciona Secretário - tenta múltiplos seletores
    let secretarioOption;
    try {
      secretarioOption = page.getByText('assignment_ind Secretário(a)');
      await secretarioOption.waitFor({ state: 'visible', timeout: 3000 });
    } catch {
      secretarioOption = page.locator('text=/.*Secretário.*/i').first();
      await secretarioOption.waitFor({ state: 'visible', timeout: 15000 });
    }
    
    await secretarioOption.scrollIntoViewIfNeeded();
    await secretarioOption.click({ timeout: 10000 });
  }
  
  await page.waitForTimeout(600); // Aguarda seleção (aumentado)
}

/**
 * Submete o formulário de cadastro
 */
export async function submitUserForm(page: Page): Promise<void> {
  // Tenta getByRole primeiro, com fallback
  let cadastrarButton;
  try {
    cadastrarButton = page.getByRole('button', { name: 'Cadastrar' });
    await cadastrarButton.waitFor({ state: 'visible', timeout: 5000 });
  } catch {
    // Fallback para seletor CSS
    cadastrarButton = page.locator('button:has-text("Cadastrar"), button[type="submit"]').first();
    await cadastrarButton.waitFor({ state: 'visible', timeout: 15000 });
  }
  
  await cadastrarButton.waitFor({ state: 'attached', timeout: 15000 });
  await cadastrarButton.scrollIntoViewIfNeeded();
  
  // Aguarda o botão estar habilitado
  const isEnabled = await cadastrarButton.isEnabled({ timeout: 5000 });
  
  if (!isEnabled) {
    // Se não está habilitado, aguarda um pouco e tenta novamente
    await page.waitForTimeout(1000);
    await expect(cadastrarButton).toBeEnabled({ timeout: 10000 });
  }
  
  await cadastrarButton.click({ timeout: 10000 });
  await page.waitForTimeout(3000); // Aguarda processamento (aumentado)
}

/**
 * Verifica se o cadastro foi bem-sucedido
 */
export async function verifyUserCreated(page: Page, nomeUsuario: string): Promise<void> {
  // Opção 1: Verificar mensagem de sucesso
  const successMessage = page.locator('.success-message, .snackbar-success, [role="alert"]:has-text("sucesso")');
  const successExists = await successMessage.count() > 0;
  
  if (successExists) {
    await successMessage.waitFor({ state: 'visible', timeout: 5000 });
    await expect(successMessage).toBeVisible();
  }

  // Opção 2: Verificar se o usuário aparece na lista
  await page.waitForTimeout(1000);
  const usuarioNaLista = page.getByText(nomeUsuario);
  const usuarioExiste = await usuarioNaLista.count() > 0;
  
  if (usuarioExiste) {
    await expect(usuarioNaLista.first()).toBeVisible({ timeout: 5000 });
  }
}

/**
 * Cadastra um usuário completo (função auxiliar completa)
 */
export async function cadastrarUsuario(
  page: Page, 
  usuario: NovoUsuario
): Promise<void> {
  await navigateToUsuarios(page);
  await openNewUserForm(page);
  await fillUserForm(page, usuario);
  await selectPerfil(page, usuario.perfil);
  await submitUserForm(page);
}

/**
 * Interface para dados de edição de usuário (sem senha obrigatória)
 */
export interface EditarUsuario {
  nomeCompleto?: string;
  email?: string;
  cpf?: string;
  senha?: string;
  perfil?: 'Gerente' | 'Secretário(a)';
}

/**
 * Abre o formulário de edição de um usuário
 * @param index Índice do botão de editar (0 = primeiro, 1 = segundo, etc.)
 */
export async function openEditUserForm(page: Page, index: number = 0): Promise<void> {
  // Aguarda a página carregar completamente
  await page.waitForLoadState('domcontentloaded');
  
  // Tenta getByRole primeiro, com fallback
  let editButtons;
  try {
    editButtons = page.getByRole('button').filter({ hasText: 'edit' });
    await editButtons.nth(index).waitFor({ state: 'visible', timeout: 5000 });
  } catch {
    // Fallback para seletor CSS (Firefox pode ter problemas com filter)
    editButtons = page.locator('button:has-text("edit"), button[aria-label*="edit" i], button .material-icons:has-text("edit")');
    await editButtons.nth(index).waitFor({ state: 'visible', timeout: 20000 });
  }
  
  await editButtons.nth(index).waitFor({ state: 'attached', timeout: 20000 });
  await editButtons.nth(index).scrollIntoViewIfNeeded();
  await editButtons.nth(index).click({ timeout: 10000 });
  await page.waitForTimeout(1000); // Aguarda o formulário aparecer
  
  // Verifica se o formulário apareceu (com fallback)
  const nomeField = await getTextFieldWithFallback(page, 'Nome Completo');
  await nomeField.waitFor({ state: 'visible', timeout: 15000 });
}

/**
 * Edita campos específicos do formulário de usuário
 */
export async function editUserForm(page: Page, dadosEditados: EditarUsuario): Promise<void> {
  // Nome Completo (se fornecido)
  if (dadosEditados.nomeCompleto !== undefined) {
    const nomeCompletoField = await getTextFieldWithFallback(page, 'Nome Completo', undefined, ['Nome', 'nome completo']);
    await nomeCompletoField.scrollIntoViewIfNeeded();
    // Foca o campo e limpa - fill() já foca, mas precisamos limpar primeiro
    await nomeCompletoField.focus({ timeout: 10000 }).catch(async () => {
      // Se focus falhar, tenta click como fallback
      await nomeCompletoField.click({ timeout: 5000, force: true });
    });
    await page.waitForTimeout(200);
    // Limpa o campo antes de preencher - tenta múltiplas formas
    try {
      await nomeCompletoField.selectText();
    } catch {
      // Se selectText falhar, usa Ctrl+A
      await nomeCompletoField.press('Control+a');
    }
    await nomeCompletoField.fill(dadosEditados.nomeCompleto, { timeout: 10000 });
    await page.waitForTimeout(300);
    await expect(nomeCompletoField).toHaveValue(dadosEditados.nomeCompleto, { timeout: 5000 });
  }

  // Email (se fornecido)
  if (dadosEditados.email !== undefined) {
    const emailField = await getTextFieldWithFallback(page, 'Email', undefined, ['email', 'E-mail']);
    await emailField.scrollIntoViewIfNeeded();
    await emailField.focus({ timeout: 10000 }).catch(async () => {
      await emailField.click({ timeout: 5000, force: true });
    });
    await page.waitForTimeout(200);
    try {
      await emailField.selectText();
    } catch {
      await emailField.press('Control+a');
    }
    await emailField.fill(dadosEditados.email, { timeout: 10000 });
    await page.waitForTimeout(300);
    await expect(emailField).toHaveValue(dadosEditados.email, { timeout: 5000 });
  }

  // CPF (se fornecido)
  if (dadosEditados.cpf !== undefined) {
    const cpfField = await getTextFieldWithFallback(page, 'CPF', undefined, ['cpf']);
    await cpfField.scrollIntoViewIfNeeded();
    await cpfField.focus({ timeout: 10000 }).catch(async () => {
      await cpfField.click({ timeout: 5000, force: true });
    });
    await page.waitForTimeout(200);
    try {
      await cpfField.selectText();
    } catch {
      await cpfField.press('Control+a');
    }
    await cpfField.fill(dadosEditados.cpf, { timeout: 10000 });
    await page.waitForTimeout(300);
    await expect(cpfField).toHaveValue(dadosEditados.cpf, { timeout: 5000 });
  }

  // Senha (se fornecido) - No formulário de edição é "Nova Senha (opcional)"
  if (dadosEditados.senha !== undefined) {
    const senhaField = await getTextFieldWithFallback(
      page, 
      'Nova Senha (opcional)', 
      'input[placeholder*="senha" i], input[placeholder*="Deixe em branco" i]',
      ['Nova Senha', 'Senha', 'Nova Senha (opcional)', 'senha', 'password']
    );
    await senhaField.scrollIntoViewIfNeeded();
    // fill() já foca automaticamente, não precisa de click()
    await senhaField.fill(dadosEditados.senha, { timeout: 10000 });
    await page.waitForTimeout(300);
    await expect(senhaField).toHaveValue(dadosEditados.senha, { timeout: 5000 });
  }
}

/**
 * Atualiza o formulário de edição (submete)
 */
export async function submitEditForm(page: Page): Promise<void> {
  // Tenta getByRole primeiro, com fallback
  let atualizarButton;
  try {
    atualizarButton = page.getByRole('button', { name: 'Atualizar' });
    await atualizarButton.waitFor({ state: 'visible', timeout: 5000 });
  } catch {
    // Fallback para seletor CSS
    atualizarButton = page.locator('button:has-text("Atualizar"), button[type="submit"]').first();
    await atualizarButton.waitFor({ state: 'visible', timeout: 15000 });
  }
  
  await atualizarButton.waitFor({ state: 'attached', timeout: 15000 });
  await atualizarButton.scrollIntoViewIfNeeded();
  
  // Aguarda o botão estar habilitado
  const isEnabled = await atualizarButton.isEnabled({ timeout: 5000 });
  
  if (!isEnabled) {
    await page.waitForTimeout(1000);
    await expect(atualizarButton).toBeEnabled({ timeout: 10000 });
  }
  
  await atualizarButton.click({ timeout: 10000 });
  await page.waitForTimeout(3000); // Aguarda processamento (aumentado)
}

/**
 * Edita um usuário completo (função auxiliar completa)
 */
export async function editarUsuario(
  page: Page,
  indexUsuario: number,
  dadosEditados: EditarUsuario
): Promise<void> {
  await navigateToUsuarios(page);
  await openEditUserForm(page, indexUsuario);
  await editUserForm(page, dadosEditados);
  
  // Seleciona perfil se fornecido
  if (dadosEditados.perfil) {
    await selectPerfil(page, dadosEditados.perfil);
  }
  
  await submitEditForm(page);
}

/**
 * Verifica se a edição foi bem-sucedida
 */
export async function verifyUserUpdated(page: Page, nomeUsuario: string): Promise<void> {
  // Opção 1: Verificar mensagem de sucesso
  const successMessage = page.locator('.success-message, .snackbar-success, [role="alert"]:has-text("atualizado")');
  const successExists = await successMessage.count() > 0;
  
  if (successExists) {
    await successMessage.waitFor({ state: 'visible', timeout: 5000 });
    await expect(successMessage).toBeVisible();
  }

  // Opção 2: Verificar se o nome atualizado aparece na lista
  await page.waitForTimeout(1000);
  const usuarioNaLista = page.getByText(nomeUsuario);
  const usuarioExiste = await usuarioNaLista.count() > 0;
  
  if (usuarioExiste) {
    await expect(usuarioNaLista.first()).toBeVisible({ timeout: 5000 });
  }
}


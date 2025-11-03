import { Page, expect } from '@playwright/test';

/**
 * Funções auxiliares para os testes
 */

/**
 * Aguarda a aplicação Angular estar completamente carregada
 */
export async function waitForAngularApp(page: Page): Promise<void> {
  // Aguarda o app-root estar presente
  await page.waitForSelector('app-root', { state: 'attached' });
  
  // Aguarda o estado de rede estar idle
  await page.waitForLoadState('networkidle');
  
  // Aguarda um pouco mais para garantir que o Angular terminou de inicializar
  await page.waitForTimeout(500);
}

/**
 * Verifica se não há erros críticos no console
 */
export async function checkForConsoleErrors(page: Page): Promise<string[]> {
  const errors: string[] = [];
  
  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      errors.push(msg.text());
    }
  });
  
  page.on('pageerror', (error) => {
    errors.push(error.message);
  });
  
  return errors;
}

/**
 * Tira screenshot com nome padronizado
 */
export async function takeScreenshot(page: Page, name: string): Promise<void> {
  await page.screenshot({ 
    path: `test-results/screenshots/${name}-${Date.now()}.png`,
    fullPage: true 
  });
}

/**
 * Aguarda elemento estar visível e clicável
 */
export async function waitForClickable(
  page: Page, 
  selector: string, 
  timeout: number = 10000
): Promise<void> {
  const element = page.locator(selector);
  await element.waitFor({ state: 'visible', timeout });
  await expect(element).toBeEnabled();
}

/**
 * Preenche formulário Angular reativo
 */
export async function fillFormField(
  page: Page,
  fieldSelector: string,
  value: string
): Promise<void> {
  const field = page.locator(fieldSelector);
  await field.waitFor({ state: 'visible' });
  await field.fill(value);
  await field.blur(); // Dispara validação do Angular
}

/**
 * Verifica se um elemento Angular está presente e visível
 */
export async function checkAngularElement(
  page: Page,
  selector: string
): Promise<boolean> {
  try {
    const element = page.locator(selector);
    await element.waitFor({ state: 'visible', timeout: 5000 });
    return await element.isVisible();
  } catch {
    return false;
  }
}


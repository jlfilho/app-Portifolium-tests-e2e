import { test, expect } from '@playwright/test';

/**
 * Exemplo básico de teste e2e para aplicação Angular
 */
test.describe('Exemplo de Testes E2E', () => {
  test('deve carregar a página inicial', async ({ page }) => {
    await page.goto('/');
    
    // Aguarda a página carregar completamente
    await page.waitForLoadState('networkidle');
    
    // Verifica se a página carregou corretamente
    expect(page.url()).toContain('localhost:4200');
  });

  test('deve ter um título na página', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    
    // Verifica se existe um título (ajuste o seletor conforme sua aplicação)
    const title = await page.title();
    expect(title).toBeTruthy();
  });

  test('deve ser responsivo em dispositivos móveis', async ({ page }) => {
    // Define viewport para mobile
    await page.setViewportSize({ width: 375, height: 667 });
    
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    
    // Verifica se a página ainda é acessível em mobile
    const body = page.locator('body');
    await expect(body).toBeVisible();
  });
});


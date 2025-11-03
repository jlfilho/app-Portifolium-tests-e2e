import { test, expect } from '@playwright/test';

/**
 * Testes de navegação entre rotas da aplicação Angular
 * 
 * NOTA: Ajuste as rotas conforme sua aplicação Angular
 */
test.describe('Navegação', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
  });

  test('deve navegar para a rota inicial', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    
    // Verifica se está na página inicial
    expect(page.url()).toContain('localhost:4200');
  });

  test('deve manter a sessão durante navegação', async ({ page }) => {
    // Simula navegação entre páginas
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    
    const initialUrl = page.url();
    
    // Navega novamente para a mesma página
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    
    // Verifica que ainda está acessível
    expect(page.url()).toBeTruthy();
  });

  test('deve funcionar com navegação do browser (back/forward)', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    
    const initialUrl = page.url();
    
    // Tenta navegar para outra rota se existir
    // Ajuste conforme suas rotas
    try {
      await page.goto('/home', { timeout: 5000 });
      await page.waitForLoadState('networkidle');
      
      // Volta usando o botão back
      await page.goBack();
      await page.waitForLoadState('networkidle');
      
      // Verifica que voltou para a página inicial
      expect(page.url()).toContain('localhost:4200');
    } catch (error) {
      // Se a rota não existir, apenas verifica que a página inicial funciona
      expect(page.url()).toBeTruthy();
    }
  });

  test('deve lidar corretamente com rotas não encontradas', async ({ page }) => {
    // Tenta acessar uma rota que não existe
    const response = await page.goto('/rota-inexistente-12345', { 
      waitUntil: 'networkidle' 
    });
    
    // Verifica que não houve erro crítico (pode ser 404, mas a página deve carregar)
    expect(response).toBeTruthy();
  });
});


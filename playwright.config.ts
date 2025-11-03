import { defineConfig, devices } from '@playwright/test';

/**
 * Configuração do Playwright para testes e2e de aplicação Angular
 * 
 * Configuração padrão para aplicação Angular rodando em http://localhost:4200
 * Ajuste a baseURL conforme necessário
 */
export default defineConfig({
  testDir: './tests',
  /* Executar testes em paralelo */
  fullyParallel: true,
  /* Falhar o build no CI se você acidentalmente deixar test.only no código */
  forbidOnly: !!process.env.CI,
  /* Retry em CI */
  retries: process.env.CI ? 2 : 0,
  /* Limite de workers em CI, use padrão localmente */
  workers: process.env.CI ? 1 : undefined,
  /* Configuração do reporter */
  reporter: [
    ['html'],
    ['list'],
    process.env.CI ? ['github'] : ['html']
  ],
  /* Opções compartilhadas para todos os projetos */
  use: {
    /* URL base para usar em ações como `await page.goto('/')` */
    baseURL: 'http://localhost:4200',
    /* Coletar trace quando retry o teste falhado */
    trace: 'on-first-retry',
    /* Screenshot quando falhar */
    screenshot: 'only-on-failure',
    /* Vídeo quando falhar */
    video: 'retain-on-failure',
    /* Ação padrão de timeout (aumentado para melhor compatibilidade) */
    actionTimeout: 15000,
    /* Navegação timeout (aumentado) */
    navigationTimeout: 60000,
  },

  /* Configurar projetos para vários navegadores */
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },

    {
      name: 'firefox',
      use: { 
        ...devices['Desktop Firefox'],
        actionTimeout: 20000,
        navigationTimeout: 60000,
      },
    },

    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
    },

    /* Testes em dispositivos móveis */
    {
      name: 'Mobile Chrome',
      use: { 
        ...devices['Pixel 5'],
        actionTimeout: 20000,
        navigationTimeout: 60000,
      },
    },
    {
      name: 'Mobile Safari',
      use: { 
        ...devices['iPhone 12'],
        actionTimeout: 20000,
        navigationTimeout: 60000,
      },
    },

    /* Teste em modo retrato */
    {
      name: 'chromium-portrait',
      use: { 
        ...devices['Desktop Chrome'], 
        viewport: { width: 375, height: 667 },
        actionTimeout: 20000,
        navigationTimeout: 60000,
      },
    },
  ],

  /* Executar servidor de desenvolvimento local antes de iniciar os testes */
  // webServer: {
  //   command: 'npm start',
  //   url: 'http://localhost:4200',
  //   reuseExistingServer: !process.env.CI,
  //   timeout: 120 * 1000,
  // },
});


# Testes E2E com Playwright - Aplicação Angular

Projeto de testes end-to-end utilizando Playwright para testar uma aplicação web desenvolvida em Angular.

## 📋 Pré-requisitos

- Node.js (versão 18 ou superior)
- npm ou yarn
- Aplicação Angular rodando em `http://localhost:4200` (ou ajuste a `baseURL` no `playwright.config.ts`)

## 🚀 Instalação

1. Instale as dependências:

```bash
npm install
```

2. Instale os navegadores do Playwright:

```bash
npx playwright install
```

## 🧪 Executando os Testes

### Executar todos os testes
```bash
npm test
```

### Executar testes com interface gráfica
```bash
npm run test:ui
```

### Executar testes em modo headed (com navegador visível)
```bash
npm run test:headed
```

### Executar testes em modo debug
```bash
npm run test:debug
```

### Executar testes em navegadores específicos
```bash
npm run test:chromium
npm run test:firefox
npm run test:webkit
```

### Gerar código de teste automaticamente
```bash
npm run test:codegen
```

Isso abrirá uma interface onde você pode navegar pela aplicação e o Playwright gerará código de teste automaticamente.

### Visualizar relatório de testes
```bash
npm run test:report
```

## 📁 Estrutura do Projeto

```
tests-e2e/
├── tests/              # Testes e2e
│   ├── auth.spec.ts        # Testes de autenticação (login)
│   ├── example.spec.ts     # Exemplos básicos
│   ├── forms.spec.ts       # Testes de formulários
│   ├── home.spec.ts        # Testes da página inicial
│   ├── navigation.spec.ts  # Testes de navegação
│   └── helpers/            # Funções auxiliares
│       └── test-helpers.ts
├── playwright.config.ts # Configuração do Playwright
├── tsconfig.json       # Configuração do TypeScript
├── package.json        # Dependências do projeto
└── README.md          # Este arquivo
```

## ✏️ Escrevendo Testes

Os testes devem ser criados na pasta `tests/` com a extensão `.spec.ts`.

Exemplo básico:

```typescript
import { test, expect } from '@playwright/test';

test('deve carregar a página inicial', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle(/Angular/i);
});
```

## ⚙️ Configuração

A configuração principal está em `playwright.config.ts`. Principais ajustes:

- **baseURL**: URL base da aplicação Angular (padrão: `http://localhost:4200`)
- **timeout**: Timeouts para ações e navegação
- **projects**: Navegadores e dispositivos para testar

Para iniciar automaticamente o servidor Angular antes dos testes, descomente a seção `webServer` no `playwright.config.ts`:

```typescript
webServer: {
  command: 'npm start',
  url: 'http://localhost:4200',
  reuseExistingServer: !process.env.CI,
  timeout: 120 * 1000,
},
```

## 📝 Exemplos de Testes

Verifique os arquivos na pasta `tests/` para exemplos de:
- **Autenticação** (`auth.spec.ts`): Login com credenciais válidas e inválidas
- **Navegação** (`navigation.spec.ts`): Navegação entre páginas e rotas
- **Formulários** (`forms.spec.ts`): Interação com formulários Angular
- **Página Inicial** (`home.spec.ts`): Validação de elementos na página
- **Responsividade**: Testes em diferentes dispositivos e viewports

## 🔍 Debugging

Para debugar testes:

1. Use `npm run test:debug` para executar no modo debug
2. Use `page.pause()` no código para pausar a execução
3. Use `await page.screenshot()` para capturar telas
4. Verifique os traces em `test-results/`

## 📚 Recursos

- [Documentação do Playwright](https://playwright.dev/)
- [Guia de melhores práticas](https://playwright.dev/docs/best-practices)
- [Seletores do Playwright](https://playwright.dev/docs/selectors)


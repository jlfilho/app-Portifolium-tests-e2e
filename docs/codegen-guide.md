# Guia: Como Usar Playwright Codegen

## 🎯 Onde o Código é Gerado?

Quando você executa:
```bash
npx playwright codegen http://localhost:4200/login
```

### O que acontece:

1. **Abre uma janela do navegador** (Playwright Inspector)
2. **Dois painéis são exibidos:**
   - **Painel Esquerdo**: Área para você interagir com a página
   - **Painel Direito**: Código gerado em **TEMPO REAL**

### Interface Visual:

```
┌─────────────────────────────────────────────────────────┐
│  Playwright Inspector                                   │
├──────────────────────┬──────────────────────────────────┤
│                      │                                  │
│  NAVEGADOR           │  CÓDIGO GERADO                   │
│  (você clica aqui)   │  (aparece aqui)                 │
│                      │                                  │
│  ┌────────────────┐  │  import { test, expect } from   │
│  │  Página Web    │  │    '@playwright/test';          │
│  │                │  │                                  │
│  │  [Login Form]  │  │  test('test', async ({ page })  │
│  │                │  │    => {                          │
│  │  Email: [___]  │  │    await page.goto(...);         │
│  │  Pass: [___]   │  │    await page.fill(...);         │
│  │  [Entrar]      │  │    await page.click(...);         │
│  │                │  │  });                             │
│  └────────────────┘  │                                  │
│                      │                                  │
└──────────────────────┴──────────────────────────────────┘
```

## 📋 Passo a Passo Detalhado

### 1. Execute o Comando

```bash
npx playwright codegen http://localhost:4200/login
```

### 2. A Janela Abre

Você verá:
- **Navegador Chromium** aberto automaticamente
- **Painel lateral direito** com código
- **Botões de controle** no topo

### 3. Interaja com a Página

- Digite no campo de e-mail → código é gerado
- Digite na senha → mais código é gerado
- Clique em "Entrar" → código de clique é gerado

### 4. Copie o Código

**Opção A: Copiar Tudo**
- No painel direito, clique em "Copy" ou selecione todo o código
- `Ctrl+C` (Windows) ou `Cmd+C` (Mac)
- Cole em um arquivo de teste

**Opção B: Copiar Linha por Linha**
- Clique em uma linha específica no painel direito
- Copie apenas aquela ação

### 5. Salve em Arquivo de Teste

Crie/edite: `tests/auth-generated.spec.ts` ou cole em `tests/auth.spec.ts`

## 💾 Salvando o Código

### Opção 1: Copiar Manualmente (Padrão)

```bash
# 1. Execute codegen
npx playwright codegen http://localhost:4200/login

# 2. Interaja com a página
# 3. Copie o código do painel direito
# 4. Cole em tests/auth.spec.ts
```

### Opção 2: Redirecionar para Arquivo (Linux/Mac)

```bash
# Salva o código gerado em um arquivo
npx playwright codegen http://localhost:4200/login > codegen-output.txt

# Depois edite e refine o código
```

### Opção 3: Usar --target

```bash
# Especifica o idioma e formatação
npx playwright codegen \
  --target javascript \
  http://localhost:4200/login
```

## 🎨 Exemplo Prático

### Durante o Codegen:

Você clica no campo de e-mail → código aparece:
```typescript
await page.locator('input[type="email"]').click();
```

Você digita → código aparece:
```typescript
await page.locator('input[type="email"]').fill('admin@uea.edu.br');
```

Você clica no botão → código aparece:
```typescript
await page.locator('button:has-text("Entrar")').click();
```

### Código Final Gerado:

```typescript
import { test, expect } from '@playwright/test';

test('test', async ({ page }) => {
  await page.goto('http://localhost:4200/login');
  await page.locator('input[type="email"]').click();
  await page.locator('input[type="email"]').fill('admin@uea.edu.br');
  await page.locator('input[type="password"]').fill('admin123');
  await page.locator('button:has-text("Entrar")').click();
});
```

### Após Refinar:

```typescript
import { test, expect } from '@playwright/test';

test('deve fazer login com admin', async ({ page }) => {
  await page.goto('/login');
  await page.locator('input[formControlName="username"]').fill('admin@uea.edu.br');
  await page.locator('input[formControlName="password"]').fill('admin123');
  await page.locator('button[type="submit"]').click();
  await expect(page).not.toHaveURL(/.*\/login/);
});
```

## 🔧 Opções Úteis do Codegen

### Especificar Navegador

```bash
# Chrome
npx playwright codegen --browser chromium http://localhost:4200/login

# Firefox
npx playwright codegen --browser firefox http://localhost:4200/login

# Safari/WebKit
npx playwright codegen --browser webkit http://localhost:4200/login
```

### Especificar Idioma

```bash
# TypeScript (padrão)
npx playwright codegen --target typescript http://localhost:4200/login

# JavaScript
npx playwright codegen --target javascript http://localhost:4200/login

# Python
npx playwright codegen --target python http://localhost:4200/login
```

### Salvar Screenshots/Vídeos

```bash
# Com vídeo automático
npx playwright codegen --save-trace=trace.zip http://localhost:4200/login
```

## 📍 Resumo

| Aspecto | Detalhes |
|---------|----------|
| **Onde aparece** | Interface gráfica (Playwright Inspector) |
| **Salva automaticamente?** | ❌ Não, você precisa copiar |
| **Formato** | TypeScript/JavaScript |
| **Atualização** | Tempo real enquanto você interage |
| **Como salvar** | Copiar do painel e colar em arquivo |

## 🎯 Dica Final

O código gerado é um **ponto de partida**. Sempre refine:
1. Melhore os seletores (use `formControlName` em vez de classes)
2. Adicione verificações (`expect`)
3. Organize em funções reutilizáveis
4. Adicione comentários

**Lembre-se:** O codegen gera código básico, você o torna profissional! 🚀


# Estratégia e Metodologia para Testes E2E

## 📋 Abordagem Recomendada: Híbrida

### 1. **Inspecionar o DOM Renderizado (Prioridade Alta)**

**Quando usar:**
- Para identificar seletores estáveis e únicos
- Para entender a estrutura final renderizada
- Para verificar elementos dinâmicos e condicionais
- Para testar a experiência real do usuário

**Como fazer:**
```bash
# 1. Use o codegen do Playwright para gerar código base
npx playwright codegen http://localhost:4200/login

# 2. Inspecione elementos no DevTools do navegador
# 3. Use seletores baseados em atributos estáveis
```

**Exemplo:**
```typescript
// ✅ BOM: Seletor baseado em atributo data ou formControlName
const emailField = page.locator('input[formControlName="username"]');

// ✅ BOM: Seletor baseado em texto acessível
const loginButton = page.locator('button:has-text("Entrar")');

// ❌ EVITAR: Seletores baseados em classes CSS que podem mudar
const badSelector = page.locator('.mat-button-primary');
```

### 2. **Referenciar Templates HTML (Para Entendimento)**

**Quando usar:**
- Para entender a estrutura do componente
- Para identificar atributos de formulário (`formControlName`, `formGroup`)
- Para documentar testes
- Para entender a lógica condicional (`*ngIf`, `*ngFor`)

**Como fazer:**
```html
<!-- template.component.html -->
<form [formGroup]="loginForm">
  <input formControlName="username" />
</form>
```

```typescript
// Teste usa o formControlName do template
const emailField = page.locator('input[formControlName="username"]');
```

## 🎯 Hierarquia de Seletores (Do Melhor ao Pior)

### 1. **Data Attributes (Melhor Opção)**
```typescript
// Se a aplicação usar data-testid
page.locator('[data-testid="login-email"]');
page.locator('[data-testid="login-submit"]');
```

### 2. **Atributos de Formulário Angular**
```typescript
// formControlName, formArrayName são estáveis
page.locator('input[formControlName="username"]');
page.locator('button[type="submit"]');
```

### 3. **Roles e Acessibilidade**
```typescript
page.locator('button[role="button"]');
page.locator('[aria-label="Login"]');
```

### 4. **Texto Visível**
```typescript
page.locator('button:has-text("Entrar")');
page.locator('text=Login');
```

### 5. **Estrutura Semântica (HTML5)**
```typescript
page.locator('form');
page.locator('input[type="email"]');
```

### 6. **Classes CSS (Evitar, mas aceitável se necessário)**
```typescript
// Apenas se for classe funcional, não de estilo
page.locator('.login-card');
page.locator('.error-message');
```

### 7. **IDs (Último recurso)**
```typescript
// IDs podem ser únicos, mas mudam frequentemente
page.locator('#login-form');
```

## 🔧 Metodologia Prática Recomendada

### Passo 1: Gerar Código Base com Codegen
```bash
npx playwright codegen http://localhost:4200/login
```
- Faça as ações manualmente no navegador
- O Playwright gera código automaticamente
- Use como base, mas refine os seletores

### Passo 2: Inspecionar e Refinar Seletores
1. Abra DevTools (F12)
2. Inspecione elementos críticos
3. Identifique atributos estáveis:
   - `formControlName`
   - `data-testid` (se disponível)
   - `type`, `role`, `aria-label`

### Passo 3: Consultar Template (Opcional)
- Use o template HTML para entender a estrutura
- Confirme que os seletores fazem sentido
- Documente casos especiais (condicionais)

### Passo 4: Criar Funções Auxiliares
```typescript
// tests/helpers/login-helpers.ts
export async function login(page: Page, email: string, password: string) {
  await page.locator('input[formControlName="username"]').fill(email);
  await page.locator('input[formControlName="password"]').fill(password);
  await page.locator('button[type="submit"]').click();
}
```

## 📝 Exemplos Práticos

### ✅ BOM: Seletores Estáveis
```typescript
// Baseado em atributos estáveis do Angular
const emailField = page.locator('input[formControlName="username"]');
const passwordField = page.locator('input[formControlName="password"]');
const submitButton = page.locator('button[type="submit"]');

// Baseado em texto visível ao usuário
const errorMessage = page.locator('.error-message:has-text("credencial")');
```

### ❌ EVITAR: Seletores Frágeis
```typescript
// Classes CSS podem mudar com estilização
const bad1 = page.locator('.mat-form-field-wrapper');

// Seletores muito genéricos
const bad2 = page.locator('div').first();

// Seletores baseados em posição absoluta
const bad3 = page.locator('div > div > button');
```

## 🛠️ Dicas Avançadas

### 1. **Usar Seletores Compostos**
```typescript
// Combinação de atributos para maior precisão
page.locator('button[type="submit"]:has-text("Entrar")');
page.locator('mat-card:has(form)');
```

### 2. **Criar Seletores Customizados**
```typescript
// No playwright.config.ts ou helpers
export const selectors = {
  login: {
    email: 'input[formControlName="username"]',
    password: 'input[formControlName="password"]',
    submit: 'button[type="submit"]',
    error: '.error-message'
  }
};
```

### 3. **Testar Estados Dinâmicos**
```typescript
// Aguardar estados específicos
await page.waitForSelector('button[disabled]', { state: 'hidden' });
await page.waitForSelector('.loading', { state: 'hidden' });
```

## 📚 Recursos

- [Playwright Selectors Guide](https://playwright.dev/docs/selectors)
- [Best Practices for Test Selectors](https://playwright.dev/docs/best-practices#selectors)
- [Test ID Strategy](https://kentcdodds.com/blog/making-your-ui-tests-resilient-to-change)

## 🎯 Resumo

**Metodologia Recomendada:**
1. ✅ Use `playwright codegen` para gerar base
2. ✅ Inspecione DOM renderizado para seletores finais
3. ✅ Prefira atributos estáveis (formControlName, data-testid)
4. ✅ Consulte templates HTML para documentação/entendimento
5. ✅ Crie funções auxiliares reutilizáveis
6. ✅ Evite seletores baseados em classes CSS de estilo

**A regra de ouro:** Teste o que o usuário vê, use seletores que o usuário pode identificar.


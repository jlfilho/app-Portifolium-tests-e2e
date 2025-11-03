# Como Gerar Testes Automáticos: Guia Rápido

## 🎯 Resposta Direta

**Use uma abordagem HÍBRIDA, mas priorize o HTML inspecionado do navegador:**

1. **Gere código base** com `playwright codegen` (automatizado)
2. **Inspecione o DOM** no navegador (fonte de verdade)
3. **Consulte templates HTML** apenas para entendimento/documentação

## 📋 Passo a Passo Recomendado

### Opção 1: Usando Playwright Codegen (Recomendado para começar)

```bash
# 1. Inicie a aplicação Angular
ng serve

# 2. Em outro terminal, rode o codegen
npx playwright codegen http://localhost:4200/login

# 3. Faça as ações manualmente no navegador que abriu
# 4. O código será gerado automaticamente no Playwright Inspector
# 5. Copie e refine o código gerado
```

**Vantagens:**
- ✅ Gera código automaticamente
- ✅ Mostra os seletores sendo usados em tempo real
- ✅ Aprende os seletores mais estáveis

**Limitações:**
- Pode gerar seletores genéricos que precisam ser refinados
- Não entende a lógica de negócio

### Opção 2: Inspecionar DOM Manualmente (Mais preciso)

```bash
# 1. Abra a aplicação no navegador
http://localhost:4200/login

# 2. Abra DevTools (F12)
# 3. Use a ferramenta de inspeção (Ctrl+Shift+C)
# 4. Clique nos elementos que deseja testar
# 5. No DevTools, identifique atributos estáveis:
#    - formControlName="username" ✅
#    - type="submit" ✅
#    - data-testid="login-btn" ✅
#    - class="mat-button" ❌ (evitar)
```

**O que procurar no DOM:**
```html
<!-- ✅ BOM: Atributo estável do Angular -->
<input formControlName="username" type="email">

<!-- ✅ BOM: Atributo semântico HTML -->
<button type="submit">Entrar</button>

<!-- ✅ BOM: Data attribute (se disponível) -->
<button data-testid="login-submit">Entrar</button>

<!-- ❌ EVITAR: Classes CSS -->
<button class="mat-raised-button mat-primary">Entrar</button>
```

### Opção 3: Template HTML (Apenas para Referência)

**Quando consultar o template:**
- Para entender a estrutura do componente
- Para identificar `formControlName` e `formGroup`
- Para documentar o que está sendo testado
- Para entender condições (`*ngIf`, `*ngFor`)

**Exemplo:**
```html
<!-- login.component.html -->
<form [formGroup]="loginForm">
  <input formControlName="username" type="email">
  <button type="submit">Entrar</button>
</form>
```

```typescript
// Use formControlName do template no teste
page.locator('input[formControlName="username"]');
```

## 🔄 Workflow Completo Recomendado

```mermaid
graph TD
    A[1. Iniciar Aplicação] --> B[2. Playwright Codegen]
    B --> C[3. Fazer Ações Manualmente]
    C --> D[4. Copiar Código Gerado]
    D --> E[5. Inspecionar DOM no DevTools]
    E --> F[6. Refinar Seletores]
    F --> G[7. Consultar Template HTML se necessário]
    G --> H[8. Criar Funções Auxiliares]
    H --> I[9. Testar e Validar]
```

## 📝 Exemplo Prático

### Passo 1: Codegen gera isso
```typescript
await page.locator('text=Entrar').click();
await page.locator('.mat-input-element').fill('admin@uea.edu.br');
```

### Passo 2: Você refina para isso
```typescript
// Usando atributos estáveis identificados no DOM
await page.locator('input[formControlName="username"]').fill('admin@uea.edu.br');
await page.locator('button[type="submit"]').click();
```

### Passo 3: Cria função reutilizável
```typescript
// tests/helpers/login-helpers.ts
export async function login(page: Page, email: string, password: string) {
  await page.locator('input[formControlName="username"]').fill(email);
  await page.locator('input[formControlName="password"]').fill(password);
  await page.locator('button[type="submit"]').click();
}
```

## ⚡ Quick Start

```bash
# 1. Gerar código base
npx playwright codegen http://localhost:4200/login

# 2. Refinar seletores manualmente
# 3. Executar teste
npx playwright test tests/auth.spec.ts
```

## 🎯 Regra de Ouro

> **"Teste o que o usuário vê, use seletores que identificam elementos como o usuário os identifica"**

- ✅ Seletor baseado em atributo do formulário Angular (`formControlName`)
- ✅ Seletor baseado em texto visível (`"Entrar"`)
- ✅ Seletor baseado em tipo HTML (`button[type="submit"]`)
- ❌ Seletor baseado em classes CSS de estilo (`.mat-button-primary`)

## 📚 Recursos Adicionais

- Veja `docs/test-strategy.md` para estratégia completa
- Veja `tests/helpers/selectors.ts` para seletores centralizados


# 10 - ESPECIFICAÇÃO DE POLÍTICA DE SENHAS, UX ANTI-AUTOFILL E GOVERNANÇA DE DOCS

Esta especificação define os requisitos estritos para tratamento seguro de senhas no frontend/backend e o padrão oficial de governança para criação e manutenção contínua da documentação na pasta `docs/`.

---

## 1. Regras de Interface e UX para Senhas (`apps/web`)

### A. Comportamento por Modo de Renderização
1. **Modo `create` (Novo Registro):**
   - Senha e Confirmação de Senha iniciam **estritamente em branco**.
   - Campo de confirmação é obrigatório.
   - O envio só é permitido se a senha atender a todos os critérios de complexidade e coincidir com a confirmação.

2. **Modo `edit` (Edição de Registro):**
   - O campo de senha inicia **sempre vazio** (representando "não alterar").
   - O campo de confirmação de senha permanece oculto até que o usuário digite o primeiro caractere no campo principal de senha.
   - Se o campo de senha permanecer vazio, ele é omitido do payload de atualização (`PUT/PATCH`).

3. **Modos `list` e `view`:**
   - O campo de senha nunca deve ser exibido, retornando `-` ou sendo omitido da tabela/visualização.

---

### B. Prevenção de Autocompletar Indesejado (Anti-Autofill)
Para evitar que navegadores preencham senhas salvas automaticamente em telas de edição e sobrescrevam o estado vazio:
- Todos os inputs de senha (`password` e `password_confirm`) devem conter obrigatoriamente a propriedade:
  ```tsx
  autoComplete="new-password"

```

* O formulário deve evitar o uso de nomes genéricos como `name="password"` sem contexto, garantindo isolamento de contexto do navegador.

---

### C. Requisitos de Complexidade e Checklist Interativo ("Colinha")

A senha deve satisfazer simultaneamente os seguintes critérios:

1. **Comprimento:** Mínimo de 8 caracteres.
2. **Maiúscula:** Ao menos uma letra maiúscula (`[A-Z]`).
3. **Minúscula:** Ao menos uma letra minúscula (`[a-z]`).
4. **Número:** Ao menos um dígito numérico (`[0-9]`).
5. **Caractere Especial Seguro:** Ao menos um caractere da lista permitida: `[@$!%*?&#]`.

#### Comportamento da Checklist Visual:

* **Estado Inicial:** Invisível até que o usuário comece a digitar no campo de senha (`dirty` / `touched`).
* **Feedback em Tempo Real:** Cada item da lista é validado instantaneamente:
* Critério atendido: Ícone de sucesso (Verde / `Check`).
* Critério pendente: Ícone de pendência (Vermelho/Muted / `X`).


* **Validação de Confirmação:** Alerta textual imediato caso `senha !== confirmacaoSenha`.

---

## 2. Contratos de Validação (`packages/contracts`)

### A. Schema Zod de Complexidade

```typescript
// packages/contracts/src/entities/usuario.schema.ts
import { z } from 'zod';

export const passwordComplexityRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#])[A-Za-z\d@$!\%*?&#]{8,}$/;

export const PasswordSchema = z
  .string()
  .min(8, 'A senha deve conter no mínimo 8 caracteres')
  .regex(/[A-Z]/, 'Deve conter ao menos uma letra maiúscula')
  .regex(/[a-z]/, 'Deve conter ao menos uma letra minúscula')
  .regex(/[0-9]/, 'Deve conter ao menos um número')
  .regex(/[@$!%*?&#]/, 'Deve conter ao menos um caractere especial (@$!%*?&#)');

export const CreateUsuarioContract = z.object({
  nome: z.string().min(3),
  login: z.string().min(3),
  email: z.string().email(),
  senha: PasswordSchema,
  perfis: z.array(z.number()).min(1),
});

export const UpdateUsuarioContract = z.object({
  nome: z.string().min(3).optional(),
  login: z.string().min(3).optional(),
  email: z.string().email().optional(),
  senha: z.union([PasswordSchema, z.literal('')]).optional(),
  inativo: z.boolean().optional(),
  perfis: z.array(z.number()).optional(),
});

```

---

## 3. Especificação do Guia de Governança (`docs/como-usar.md`)

A IA deve gerar o arquivo `docs/como-usar.md` como o manual canônico de governança de documentação para o monorepo.

### Estrutura Obrigatória do `docs/como-usar.md`:

1. **Mapa de Leitura Inicial:** Instruções para a IA consultar `docs/index.md` antes de qualquer alteração de código para poupar tokens de contexto.
2. **Regra de Atualização em Ciclo Fechado:**
* Todo novo módulo criado em `apps/api/src/modules/[nome]` exige a criação de `docs/modules/[nome].md` e inclusão do link em `docs/modules/index.md`.
* Toda alteração de endpoints, metadados ou regras exige atualização imediata do documento do módulo correspondente.
* Todo novo recurso transversal em `src/core/` exige criação/atualização em `docs/core/[recurso].md`.


3. **Template Canônico de Módulo:** Estrutura markdown com Seções de Descrição, Endpoints, Tabela de Metadados de UI e Invariantes de Negócio.

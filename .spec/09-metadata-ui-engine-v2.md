# 09 - ESPECIFICAÇÃO DE ROTEAMENTO DEDICADO E MOTOR DE COMPONENTES UI (V2)

Esta especificação define a evolução da UI Administrativa orientada a metadados para suportar navegação desacoplada por rotas, ciclo de vida de campos (`list`, `view`, `create`, `edit`) e um registro polimórfico de componentes com suporte nativo a relações NxN.

---

## 1. Roteamento Dedicado no Next.js (`apps/web`)

Para evitar telas sobrecarregadas com modais e permitir carregamento sob demanda (lazy loading de dados pesados), a navegação de cada entidade é segregada em páginas isoladas:

```text
apps/web/src/app/(admin)/admin/[entity]/
 ├── page.tsx                  # LISTAGEM (GET /api/proxy/admin/:entity)
 ├── new/
 │    └── page.tsx             # CRIAÇÃO (GET /api/proxy/admin/:entity/meta + POST)
 └── [id]/
      ├── page.tsx             # VISUALIZAÇÃO (GET /api/proxy/admin/:entity/:id)
      └── edit/
           └── page.tsx        # EDIÇÃO (GET /api/proxy/admin/:entity/:id + PUT)

```

### Ações Padrão na Tabela de Listagem

A coluna de ações da `DynamicDataTable` deve renderizar três botões explícitos:

1. **Visualizar:** Link de navegação para `/admin/${entity}/${row.id}`.
2. **Editar:** Link de navegação para `/admin/${entity}/${row.id}/edit`.
3. **Excluir:** Aciona o `AlertDialog` do Shadcn para confirmar o Soft Delete.

---

## 2. Contrato de Metadados Expandido (`@shared/contracts`)

Atualize a interface `FieldMeta` em `packages/contracts/src/metadata/admin.ts`:

```typescript
export type UiComponentType =
  | 'text'
  | 'number'
  | 'password'
  | 'inativo-checkbox'
  | 'date'
  | 'relation-n-n'
  | 'relation-1-n';

export interface RelationConfig {
  endpoint: string;      // Endpoint para buscar as opções (ex: '/admin/perfis')
  valueKey: string;      // Campo chave de valor (ex: 'id')
  labelKey: string;      // Campo chave de exibição (ex: 'nome')
}

export interface FieldMeta {
  name: string;
  label: string;
  type: 'string' | 'number' | 'boolean' | 'date' | 'array' | 'json';
  uiComponent: UiComponentType;
  
  // Controle de visibilidade por tela
  listable?: boolean;   // Exibe na Tabela? (Default: true)
  viewable?: boolean;   // Exibe na Visualização? (Default: true)
  creatable?: boolean;  // Exibe no Formulário de Criação? (Default: true)
  editable?: boolean;   // Exibe no Formulário de Edição? (Default: true)
  
  required?: boolean;
  relation?: RelationConfig; // Obrigatório quando uiComponent = 'relation-n-n' ou 'relation-1-n'
}

```

---

## 3. Regras de Invariantes de Campos Padrão

Todo metadado registrado no backend (`admin.registry.ts`) deve obedecer estritamente a estas regras:

| Campo | `uiComponent` | `listable` | `viewable` | `creatable` | `editable` | Comportamento Obrigatório |
| --- | --- | --- | --- | --- | --- | --- |
| **`id`** | `'number'` | `true` | `true` | `false` | `false` | **Nunca editável.** Apenas exibido como texto em view e list. |
| **`inativo`** | `'inativo-checkbox'` | `true` | `true` | `false` | `true` | Oculto na criação (nasce ativo). Na edição exibe checkbox *"Marcar como Inativo"*. |
| **`senha`** | `'password'` | `false` | `false` | `true` | `true` | Oculto na listagem e na visualização. Na edição é opcional. |
| **`perfis` (NxN)** | `'relation-n-n'` | `true` | `true` | `true` | `true` | Consome endpoint relacional e renderiza badges ou multi-select. |
| **`criadoEm`** | `'date'` | `true` | `true` | `false` | `false` | Preenchido automaticamente pelo banco. |

---

## 4. Protocolo Polimórfico de Componentes de Campo

Cada componente de formulário deve implementar o contrato `FieldComponentProps` e responder aos 4 modos de renderização (`list`, `view`, `create`, `edit`):

```typescript
// apps/web/src/components/dynamic-admin/fields/field.interface.ts
export type FieldRenderMode = 'list' | 'view' | 'create' | 'edit';

export interface FieldComponentProps<T any> {
  field: FieldMeta;
  value: T;
  onChange?: (value: T) => void;
  mode: FieldRenderMode;
  error?: string;
  disabled?: boolean;
}

```

### Registro de Componentes (`FieldRenderer`)

```typescript
// apps/web/src/components/dynamic-admin/fields/field-registry.ts
export const FIELD_REGISTRY: Record<UiComponentType, React.FC<FieldComponentProps>> = {
  'text': TextField,
  'number': NumberField,
  'password': PasswordField,
  'inativo-checkbox': InativoCheckboxField,
  'date': DateField,
  'relation-n-n': RelationNtoNField,
  'relation-1-n': RelationOneToNField,
};

```

---

## 5. Implementação dos Componentes Específicos

### A. Componente de Status Inativo (`InativoCheckboxField`)

* **Modos `list` e `view`:**
* Se `value === true`: Renderiza Badge vermelho `<Badge variant="destructive">Inativo</Badge>`.
* Se `value === false`: Renderiza Badge verde `<Badge variant="outline">Ativo</Badge>`.


* **Modo `create`:** Não renderiza nada (retorna `null`).
* **Modo `edit`:** Renderiza um `<Checkbox />` ou `<Switch />` com o texto *"Inativar este registro"*.

### B. Componente Universal NxN (`RelationNtoNField`)

Resolve a quebra de `[object Object]` e provê seleção múltipla:

```tsx
// apps/web/src/components/dynamic-admin/fields/relation-n-n.field.tsx
'use client';

import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { bffClient } from '@/services/http/http-client';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { FieldComponentProps } from './field.interface';

export const RelationNtoNField: React.FC<FieldComponentProps> = ({ field, value = [], onChange, mode }) => {
  const { relation } = field;

  // Cache global deduplicado: busca os dados da relação apenas UMA vez
  const { data: options = [], isLoading } = useQuery({
    queryKey: ['relation-options', relation?.endpoint],
    queryFn: async () => {
      if (!relation?.endpoint) return [];
      const res = await bffClient.get<any[]>(relation.endpoint);
      return res.data;
    },
    staleTime: 1000 * 60 * 10, // 10 minutos de cache
    gcTime: 1000 * 60 * 30,
    enabled: !!relation?.endpoint,
  });

  // Normaliza o array de IDs selecionados
  const selectedIds: number[] = Array.isArray(value)
    ? value.map((item) => (typeof item === 'object' ? item[relation?.valueKey || 'id'] : item))
    : [];

  // MODO: LISTAGEM E VISUALIZAÇÃO (Renderiza Badges com os nomes)
  if (mode === 'list' || mode === 'view') {
    if (isLoading) return <span className="text-muted-foreground text-xs">Carregando...</span>;
    if (selectedIds.length === 0) return <span className="text-muted-foreground text-xs">-</span>;

    return (
      <div className="flex flex-wrap gap-1">
        {selectedIds.map((id) => {
          const opt = options.find((o) => o[relation?.valueKey || 'id'] === id);
          return (
            <Badge className="text-xs" key="{id}" variant="secondary">
              {opt ? opt[relation?.labelKey || 'nome'] : `#${id}`}
            </Badge>
          );
        })}
      </div>
    );
  }

  // MODO: CRIAÇÃO E EDIÇÃO (Renderiza Grupo de Seleção Múltipla)
  const handleToggle = (id: number) => {
    if (!onChange) return;
    if (selectedIds.includes(id)) {
      onChange(selectedIds.filter((item) => item !== id));
    } else {
      onChange([...selectedIds, id]);
    }
  };

  return (
    <div className="grid grid-cols-2 gap-2 border p-3 rounded-md">
      {options.map((option) => {
        const id = option[relation?.valueKey || 'id'];
        const label = option[relation?.labelKey || 'nome'];
        const isChecked = selectedIds.includes(id);

        return (
          <label key={id} className="flex items-center space-x-2 cursor-pointer text-sm">
            <Checkbox checked="{isChecked}" onCheckedChange="{()"> handleToggle(id)} />
            <span>{label}</span>
          </label>
        );
      })}
    </div>
  );
};

```

---

## 6. Otimização de Performance e Deduplicação de Requisições

Para evitar que a tabela faça dezenas de requisições idênticas ao listar múltiplos registros:

* Todas as queries de metadados e opções relacionais **devem ser executadas via TanStack Query** com `staleTime` mínimo de **10 minutos**.
* Múltiplas linhas da tabela que utilizam o mesmo `relation.endpoint` (ex: `/admin/perfis`) compartilham a mesma promessa em memória sem gerar requisições HTTP duplicadas.

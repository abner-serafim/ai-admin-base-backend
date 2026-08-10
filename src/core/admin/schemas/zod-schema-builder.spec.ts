import { describe, it, expect } from 'vitest';
import { ZodSchemaBuilder } from './zod-schema-builder';
import { AdminEntityDefinition } from '../interfaces/admin-entity.interface';

describe('ZodSchemaBuilder', () => {
  const mockEntity: AdminEntityDefinition = {
    resource: 'produtos',
    modelName: 'produto',
    title: 'Produtos',
    permissionPrefix: 'PRODUTOS',
    fields: [
      { name: 'id', label: 'ID', type: 'number', primaryKey: true, readOnly: true },
      { name: 'nome', label: 'Nome do Produto', type: 'string', required: true },
      { name: 'preco', label: 'Preço', type: 'number', required: true },
      { name: 'ativo', label: 'Status', type: 'boolean', required: false },
      { name: 'criadoEm', label: 'Data de Criação', type: 'date', readOnly: true },
    ],
  };

  it('deve construir o schema de criação omitindo chaves primárias e campos readOnly', () => {
    const createSchema = ZodSchemaBuilder.buildCreateSchema(mockEntity);
    const validData = { nome: 'Mouse Wireless', preco: 150.0 };

    const parseResult = createSchema.safeParse(validData);
    expect(parseResult.success).toBe(true);
  });

  it('deve falhar a validação na criação se campo obrigatório estiver ausente', () => {
    const createSchema = ZodSchemaBuilder.buildCreateSchema(mockEntity);
    const invalidData = { preco: 150.0 };

    const parseResult = createSchema.safeParse(invalidData);
    expect(parseResult.success).toBe(false);
  });

  it('deve construir o schema de atualização permitindo campos parciais', () => {
    const updateSchema = ZodSchemaBuilder.buildUpdateSchema(mockEntity);
    const partialData = { preco: 180.0 };

    const parseResult = updateSchema.safeParse(partialData);
    expect(parseResult.success).toBe(true);
  });
});

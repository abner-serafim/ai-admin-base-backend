import { z } from 'zod';
import { AdminEntityDefinition, AdminFieldMetadata } from '../interfaces/admin-entity.interface';

export class ZodSchemaBuilder {
  static buildCreateSchema(entity: AdminEntityDefinition): z.ZodObject<any> {
    const shape: Record<string, z.ZodTypeAny> = {};

    for (const field of entity.fields) {
      if (field.primaryKey || field.readOnly || field.hiddenInForm) {
        continue;
      }

      let fieldSchema = this.buildFieldSchema(field);

      if (field.required === false) {
        fieldSchema = fieldSchema.optional().nullable();
      }

      shape[field.name] = fieldSchema;
    }

    return z.object(shape);
  }

  static buildUpdateSchema(entity: AdminEntityDefinition): z.ZodObject<any> {
    const createSchema = this.buildCreateSchema(entity);
    return createSchema.partial();
  }

  static buildOutputSchema(entity: AdminEntityDefinition): z.ZodObject<any> {
    const shape: Record<string, z.ZodTypeAny> = {};

    for (const field of entity.fields) {
      shape[field.name] = z.any();
    }

    return z.object(shape);
  }

  private static buildFieldSchema(field: AdminFieldMetadata): z.ZodTypeAny {
    if (field.zodValidation) {
      return field.zodValidation;
    }

    switch (field.type) {
      case 'string':
      case 'upload':
        return z.string({
          invalid_type_error: `O campo '${field.label}' deve ser um texto`,
          required_error: `O campo '${field.label}' é obrigatório`,
        }).trim();

      case 'number':
        return z.coerce.number({
          invalid_type_error: `O campo '${field.label}' deve ser um número`,
          required_error: `O campo '${field.label}' é obrigatório`,
        });

      case 'boolean':
        return z.coerce.boolean({
          invalid_type_error: `O campo '${field.label}' deve ser um booleano`,
          required_error: `O campo '${field.label}' é obrigatório`,
        });

      case 'date':
        return z.coerce.date({
          invalid_type_error: `O campo '${field.label}' deve ser uma data válida`,
          required_error: `O campo '${field.label}' é obrigatório`,
        });

      case 'enum':
        if (field.enumOptions && field.enumOptions.length > 0) {
          const values = field.enumOptions.map((opt) => String(opt.value)) as [string, ...string[]];
          return z.enum(values, {
            errorMap: () => ({ message: `O campo '${field.label}' deve possuir um dos valores permitidos: ${values.join(', ')}` }),
          });
        }
        return z.string();

      case 'select':
        return z.union([z.string(), z.number()]);

      case 'json':
        return z.record(z.any());

      default:
        return z.any();
    }
  }
}

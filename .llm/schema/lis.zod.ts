// Zod v4 schema for LIS v1 + exported TS types via z.infer.
import { z } from 'zod';

export const LisReferenceSchema = z
  .object({
    label: z.string().min(1, 'Reference label required'),
    url: z.string().min(1, 'Reference URL required').url('Reference URL must be valid'),
  })
  .strict();

export const LisExamplesSchema = z
  .object({
    positive: z.array(z.object({ text: z.string() }).strict()).optional(),
    negative: z.array(z.object({ text: z.string() }).strict()).optional(),
  })
  .strict();

export const LisEnforcementSchema = z
  .object({
    check: z.enum(['lint', 'format', 'structural', 'semantic', 'stylistic']).optional(),
    autofix: z.string().optional(),
    ask_back_when_uncertain: z.boolean().optional(),
  })
  .strict();

export const LisSchema = z
  .object({
    lis_version: z.literal(1),
    meta: z
      .object({
        id: z.string().regex(/^[a-z0-9.-]+$/, 'meta.id must be kebab-case'),
        title: z.string(),
        status: z.enum(['active', 'draft', 'deprecated']),
        severity: z.enum(['info', 'warn', 'error']),
        rationale: z.string().optional(),
        owners: z.array(z.string()).optional(),
      })
      .strict(),
    scope: z
      .object({
        applies_to: z.array(z.string()).nonempty(),
        languages: z.array(z.string()).optional(),
        contexts: z.array(z.string()).optional(),
      })
      .strict(),
    rule: z
      .object({
        instruction: z.string(),
        details: z.array(z.string()).optional(),
        examples: LisExamplesSchema.optional(),
        enforcement: LisEnforcementSchema.optional(),
      })
      .strict(),
    exceptions: z.array(z.string()).optional(),
    references: z.array(LisReferenceSchema).nonempty('At least one reference with URL is required'),
  })
  .strict();

export const LisDocumentSchema = z.union([LisSchema, z.array(LisSchema).nonempty()]);

export type LisFile = z.infer<typeof LisSchema>;
export type LisDocument = z.infer<typeof LisDocumentSchema>;

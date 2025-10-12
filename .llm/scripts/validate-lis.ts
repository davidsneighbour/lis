#!/usr/bin/env node
/**
 * validate-lis.ts
 * Validates LIS rule files against schema.
 * Node.js 22+, ESM, strict mode.
 */

import fs from 'node:fs/promises';
import { extname, resolve } from 'node:path';
import { z, ZodError } from 'zod';

/** Type guard for narrowing unknown to Error */
function isError(value: unknown): value is Error {
  return typeof value === 'object' && value !== null && 'message' in value;
}

/** Format unknown error into a readable string */
function formatError(err: unknown): string {
  return isError(err) ? err.message : String(err);
}

const LisSchema = z.object({
  lis_version: z.literal(1),
  meta: z.object({
    id: z.string().regex(/^[a-z0-9.-]+$/, 'meta.id must be kebab-case'),
    title: z.string(),
    status: z.enum(['active', 'draft', 'deprecated']),
    severity: z.enum(['info', 'warn', 'error']),
    rationale: z.string().optional(),
    owners: z.array(z.string()).optional(),
  }),
  scope: z.object({
    applies_to: z.array(z.string()).nonempty(),
    languages: z.array(z.string()).optional(),
    contexts: z.array(z.string()).optional(),
  }),
  rule: z.object({
    instruction: z.string(),
    details: z.array(z.string()).optional(),
    examples: z
      .object({
        positive: z.array(z.object({ text: z.string() })).optional(),
        negative: z.array(z.object({ text: z.string() })).optional(),
      })
      .optional(),
    enforcement: z
      .object({
        check: z
          .enum(['lint', 'format', 'structural', 'semantic', 'stylistic'])
          .optional(),
        autofix: z.string().optional(),
        ask_back_when_uncertain: z.boolean().optional(),
      })
      .optional(),
  }),
  exceptions: z.array(z.string()).optional(),
  references: z
    .array(
      z.object({
        label: z.string().min(1, 'Reference label required'),
        url: z
          .string()
          .min(1, 'Reference URL required')
          .url('Reference URL must be valid (https://...)'),
      }).strict()
    )
    .nonempty('At least one reference with URL is required'),

}).strict();

type Lis = z.infer<typeof LisSchema>;

/**
 * Validate a single LIS object with contextual labeling.
 */
function validateOne(obj: unknown, label: string): string[] {
  const res = LisSchema.safeParse(obj);
  if (res.success) return [];
  return res.error.issues.map((i) => {
    const path = i.path.length ? ` @ ${i.path.join('.')}` : '';
    return `${label}${path}: ${i.message}`;
  });
}

/**
 * Normalize YAML doc content into a flat list of LIS candidates.
 * - object => [object]
 * - array  => [...array]
 * - others => error
 */
function normalizeToList(doc: unknown, labelPrefix: string): { item: unknown; label: string }[] {
  if (Array.isArray(doc)) {
    return doc.map((item, idx) => ({ item, label: `${labelPrefix}[${idx}]` }));
  }
  if (doc && typeof doc === 'object') {
    return [{ item: doc, label: labelPrefix }];
  }
  return [{ item: doc, label: `${labelPrefix}(non-object)` }];
}

/**
 * Validate all .yaml files under .llm/rules.
 * Supports single-doc, multi-doc, object or array-of-objects formats.
 * Exits with code 1 on any failure.
 */
async function validateAllRules(): Promise<void> {
  const rulesDir = resolve('.llm', 'rules');
  const files = (await fs.readdir(rulesDir)).filter((f) => extname(f) === '.yaml');

  const yaml = await import('yaml');
  let hasError = false;

  for (const file of files) {
    const path = resolve(rulesDir, file);
    const content = await fs.readFile(path, 'utf8');

    try {
      const docs = yaml.parseAllDocuments(content, { prettyErrors: true });
      const issues: string[] = [];

      docs.forEach((doc, docIdx) => {
        const data = doc.toJSON();
        const labelPrefix = `${file}::doc#${docIdx}`;
        const items = normalizeToList(data, labelPrefix);

        items.forEach(({ item, label }) => {
          issues.push(...validateOne(item, label));
        });
      });

      if (issues.length) {
        hasError = true;
        console.error(`❌ ${file} — ${JSON.stringify(issues, null, 2)}`);
      } else {
        console.log(`✅ ${file} — valid`);
      }
    } catch (err: unknown) {
      hasError = true;
      if (err instanceof ZodError) {
        console.error(`❌ ${file} — ${JSON.stringify(err.issues, null, 2)}`);
      } else {
        console.error(`❌ ${file} — ${formatError(err)}`);
      }
    }
  }

  if (hasError) {
    process.exit(1);
  } else {
    console.log('All LIS rules are valid.');
  }
}

await validateAllRules();

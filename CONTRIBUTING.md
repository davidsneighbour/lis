# Contributing to LIS

Welcome!  
The **Local Instruction Specification (LIS)** is designed to make human–machine collaboration consistent and maintainable.  
At this stage, **we only accept new or improved rule files**.  
Proposals to modify the LIS standard itself must first be discussed via GitHub Issues.

---

## 🧩 What You Can Contribute

We currently accept **rule contributions only** — no schema or spec changes directly through PRs.

| Contribution type | Accepted via PR? | Notes |
|:--|:--|:--|
| ✅ New rule files (`.yaml`) | **Yes** | Must validate against schema. |
| ✅ Updates to existing rules | **Yes** | Keep `meta.id` stable; update version/date in rationale if needed. |
| ⚠️ Schema or spec modifications | **No (open issue first)** | Discuss before attempting changes. |
| ⚠️ New categories or merge logic | **No (issue required)** | LIS v1 must remain backward compatible. |
| 📝 Docs improvements | **Yes** | Typos, clarity, or examples welcome. |

---

## 🗂 Folder Layout

```

.llm/
├── policy.yaml
├── rules/
│   ├── writing.yaml
│   ├── typescript.yaml
│   └── documentation.yaml
├── overrides/
│   └── project-local.yaml
├── schema/
│   └── types.d.ts
└── scripts/
└── validate-lis.ts

```

---

## 🧾 Contribution Workflow

1. **Open an Issue first**  
   Explain your intended rule:  
   - What problem does it solve?  
   - Where should it apply (`scope.applies_to`)?  
   - What are example good/bad cases?  
   - Include your reference(s) (articles, blog posts, or docs).

2. **Discuss and refine**  
   We’ll discuss naming, clarity, and scope before coding.

3. **Add your rule**  
   Create a new `.yaml` file in `.llm/rules/`.  
   Use **one rule per file**.  
   Filename = `meta.id` (replace `.` with `-`).

   Example filename:
```

docs-examples-preferred.yaml

````

4. **Validate locally**  
Run the provided script (see below) to ensure your rule follows the schema.

5. **Submit PR**  
Link your rule file and original source (mandatory `references.url`).

---

## 🧱 Source & Naming Requirements

All rules **must** include a `references` section pointing to at least one source.  
This ensures each rule has traceable provenance and context.

Example:

```yaml
references:
- label: Rakhim Davletkaliyev — Examples are the best documentation
 url: https://rakhim.exotext.com/examples-are-the-best-documentation
````

### Meta ID Naming

* Use **kebab.case** with domain prefix.
  Example: `docs.examples-preferred`, `hyphens.house-style`, `bash.error-handling`.
* Keep it short, unique, and descriptive.
* Do **not** include version numbers or authors in the ID.

---

## ✅ Validation Script

You can validate your rule before committing.
Run this Node.js (TypeScript) script to ensure schema correctness and required fields.

**File:** `.llm/scripts/validate-lis.ts`

```ts
#!/usr/bin/env node
/**
 * validate-lis.ts
 * Validates LIS rule files against schema.
 * Node.js 22+, ESM, strict mode.
 */

import { readFile } from 'node:fs/promises';
import { readdir } from 'node:fs/promises';
import { resolve, extname } from 'node:path';
import { z } from 'zod';

// --- Zod schema (mirrors LIS v1 types.d.ts)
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
    .array(z.object({ label: z.string(), url: z.string().url().optional() }))
    .nonempty('At least one reference is required'),
});

async function validateAllRules() {
  const rulesDir = resolve('.llm', 'rules');
  const files = (await readdir(rulesDir)).filter((f) => extname(f) === '.yaml');

  let hasError = false;
  for (const file of files) {
    const path = resolve(rulesDir, file);
    const content = await readFile(path, 'utf8');
    try {
      const yaml = await import('yaml');
      const data = yaml.parse(content);
      LisSchema.parse(data);
      console.log(`✅ ${file} — valid`);
    } catch (err) {
      hasError = true;
      console.error(`❌ ${file} — ${err.message}`);
    }
  }

  if (hasError) {
    process.exit(1);
  } else {
    console.log('All LIS rules are valid.');
  }
}

validateAllRules().catch((e) => {
  console.error('Validation failed:', e);
  process.exit(1);
});
```

### Usage

```bash
npm install yaml zod
node .llm/scripts/validate-lis.ts
```

If validation passes, you’ll see:

```
✅ docs-examples-preferred.yaml — valid
All LIS rules are valid.
```

If errors occur, the script prints which field failed validation.

---

## 🚦 Review Checklist

Before submitting your PR:

* [ ] Rule file is valid (`validate-lis.ts` passes).
* [ ] Filename matches `meta.id` (dots → hyphens).
* [ ] Includes at least one `reference` with `url`.
* [ ] Uses imperative `instruction`.
* [ ] Provides at least one positive and negative example.
* [ ] Opened an Issue for discussion and linked it in the PR.

---

## 📣 Versioning & Compatibility

* All new rules must use `lis_version: 1`.
* Do not introduce new fields or keywords without discussion.
* Backward compatibility is guaranteed across the 1.x line.

---

## 💬 Need Help?

Open an [Issue](https://github.com/davidsneighbour/lis/issues/new) describing your idea.
We’ll discuss scope, naming, and rationale before merging.

---

**Thank you for contributing to a better shared instruction language.**

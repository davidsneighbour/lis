#!/usr/bin/env node
// Node 24+, ESM, Zod v4

import { resolve } from 'node:path';
import fs from 'node:fs/promises';
import { ZodError } from 'zod';
import { loadLisDir, formatError } from '../schema/loader.js';

async function main(): Promise<void> {
  const rulesDir = resolve('.llm', 'rules');
  const reports: string[] = [];
  let hasError = false;

  try {
    const all = await loadLisDir(rulesDir);
    for (const [file, list] of all) {
      // basic sanity (duplicates by meta.id can be checked here if you want)
      if (list.length === 0) {
        hasError = true;
        reports.push(`❌ ${file} — contains no rules`);
      } else {
        reports.push(`✅ ${file} — valid (${list.length} rule${list.length > 1 ? 's' : ''})`);
      }
    }
  } catch (err: unknown) {
    hasError = true;
    const msg = err instanceof ZodError ? JSON.stringify(err.issues, null, 2) : formatError(err);
    reports.push(`❌ Validation failed — ${msg}`);
  }

  // Print summary
  for (const line of reports) console.log(line);
  if (hasError) process.exit(1);
}

await main();

// Node 24+, ESM
// YAML loader + normalizer that uses the Zod schema module.

import fs from 'node:fs/promises';
import { resolve } from 'node:path';
import { z, ZodError } from 'zod';
import * as YAML from 'yaml';
import { LisSchema, type LisFile } from './lis.zod.js';

/** Human-friendly error formatter */
export function formatError(err: unknown): string {
  if (err instanceof ZodError) return JSON.stringify(err.issues, null, 2);
  if (typeof err === 'object' && err && 'message' in err) return String((err as Error).message);
  return String(err);
}

/** Validate one value as a LisFile */
export function validateOne(value: unknown): LisFile {
  return LisSchema.parse(value);
}

/** Parse YAML content (single, array, or multi-doc) into a flat list of LisFile */
export function parseLisYamlToList(content: string): LisFile[] {
  const docs = YAML.parseAllDocuments(content, { prettyErrors: true });
  const out: LisFile[] = [];

  for (let i = 0; i < docs.length; i++) {
    const data = docs[i].toJSON();

    if (Array.isArray(data)) {
      for (let j = 0; j < data.length; j++) {
        out.push(validateOne(data[j]));
      }
    } else if (data && typeof data === 'object') {
      out.push(validateOne(data));
    } else {
      throw new Error(`Document #${i} is not an object or array`);
    }
  }

  return out;
}

/** Convenience: load a file and parse to LisFile[] */
export async function loadLisFileList(path: string): Promise<LisFile[]> {
  const content = await fs.readFile(path, 'utf8');
  return parseLisYamlToList(content);
}

/** Convenience: load all .yaml files from a dir */
export async function loadLisDir(dir: string): Promise<Map<string, LisFile[]>> {
  const abs = resolve(dir);
  const entries = await fs.readdir(abs);
  const result = new Map<string, LisFile[]>();

  for (const name of entries) {
    if (!name.endsWith('.yaml')) continue;
    const full = resolve(abs, name);
    const list = await loadLisFileList(full);
    result.set(name, list);
  }

  return result;
}

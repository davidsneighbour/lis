export type LisVersion = 1;

export type Severity = 'info' | 'warn' | 'error';
export type Status = 'active' | 'draft' | 'deprecated';

export interface LisReference {
  label: string;
  url: string; // always required and must be a valid absolute URL
}

export interface LisFile {
  lis_version: 1;
  meta: {
    id: string;
    title: string;
    status: 'active' | 'draft' | 'deprecated';
    severity: 'info' | 'warn' | 'error';
    rationale?: string;
    owners?: string[];
  };
  scope: {
    applies_to: string[];
    languages?: string[];
    contexts?: string[];
  };
  rule: {
    instruction: string;
    details?: string[];
    examples?: {
      positive?: Array<{ text: string }>;
      negative?: Array<{ text: string }>;
    };
    enforcement?: {
      check?: 'lint' | 'format' | 'structural' | 'semantic' | 'stylistic';
      autofix?: string;
      ask_back_when_uncertain?: boolean;
    };
  };
  exceptions?: string[];
  references: LisReference[];
}

/**
 * A valid LIS document can be:
 * - A single LisFile object
 * - An array of LisFile objects
 * - Multiple YAML documents, each a LisFile or array of LisFile
 */
export type LisDocument = LisFile | LisFile[];

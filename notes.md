## Merge & precedence (simple, deterministic)

Precedence (highest first):

- .llm/overrides/*.yaml
- .llm/rules/<domain>.yaml for the active domain
- .llm/policy.yaml (globals)

Rule IDs must be unique; the later file wins on ID collision.

If two active rules conflict and neither is an override, prefer the one with the narrower scope.applies_to.

## LIS schema

lis.zod.ts is the Zod source of truth; keep types.d.ts for docs, or import the inferred types where needed: 

```
import type { LisFile } from '@llm/schema/lis.zod'
```

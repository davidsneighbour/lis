## Merge & precedence (simple, deterministic)

Precedence (highest first):

- .llm/overrides/*.yaml
- .llm/rules/<domain>.yaml for the active domain
- .llm/policy.yaml (globals)

Rule IDs must be unique; the later file wins on ID collision.

If two active rules conflict and neither is an override, prefer the one with the narrower scope.applies_to.

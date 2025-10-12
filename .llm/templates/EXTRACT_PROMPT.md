Task: Extract explicit, testable LIS v1 rules from the provided text. Do not copy prose. Generalise into atomic rules.

Constraints:
- Output: a YAML list of LIS files (each an object with lis_version, meta, scope, rule, etc.).
- Prefer `scope.applies_to` of: [writing, markdown, typescript, javascript, bash] as appropriate.
- Use `status: draft` for uncertain/implicit rules; set `enforcement.ask_back_when_uncertain: true` when source is vague.
- Create minimal, unambiguous `instruction`; add 1–5 `details`.
- Provide 1–2 positive and 1–2 negative `examples` where possible.
- Use kebab-case for `meta.id`.

Now extract rules from:
<PASTE SOURCE TEXT HERE>

Return only YAML.

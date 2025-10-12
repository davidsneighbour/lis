# Local Instruction Specification (LIS) - Version 1

**Author:** Patrick Kollitsch / David's Neighbour  
**Status:** Internal standard (v1)  
**Scope:** Shared rule format for writing, validating, and applying stylistic or behavioural instructions across LLMs, scripts, and documentation.

## 1. Purpose

LIS defines a **structured YAML format** for storing and exchanging human-readable rules.  
Each rule describes a *single actionable instruction* for writing, coding, or documentation tasks.

LIS rules can be:
* enforced automatically by tools (linters, formatters, custom scripts),
* applied as context to language models,
* merged, overridden, or versioned for specific projects.

## 2. File structure

Each rule is a **standalone YAML document** placed under `.llm/rules/`.

Example:

```yaml
lis_version: 1
meta:
  id: hyphens.house-style
  title: Hyphens house style
  status: active
  severity: warn
scope:
  applies_to: [writing, markdown]
rule:
  instruction: >
    Use hyphens for compound modifiers before a noun; avoid hyphens in adverb + adjective.
  details:
    - Before noun: "command-line tools"
    - Do not hyphenate adverb + adjective: "highly available service"
````

## 3 Accepted file formats

A valid LIS file may use any of the following layouts:

| Format | Description | Example |
|:--|:--|:--|
| **Single object** | One rule per file (recommended). | `hyphens.house-style.yaml` |
| **Array of objects** | Several rules grouped in one YAML list. | `documentation.yaml` |
| **Multi-document YAML** | Multiple `---` separated documents, each a valid object or array. | `combined.yaml` |

All three resolve to a list of `LisFile` objects internally.

## 4. Schema Reference

### 4.1 Root Object

| Field         | Type                            | Required | Description                                           |
| :------------ | :------------------------------ | :------- | :---------------------------------------------------- |
| `lis_version` | `1`                             | ✓        | Schema version. Must be exactly `1` for LIS v1 files. |
| `meta`        | [`Meta`](#32-meta)              | ✓        | Metadata describing identity and purpose.             |
| `scope`       | [`Scope`](#33-scope)            | ✓        | Defines where the rule applies.                       |
| `rule`        | [`Rule`](#34-rule)              | ✓        | The actual instruction and examples.                  |
| `exceptions`  | `string[]`                      | ✗        | Optional human-readable edge cases or exemptions.     |
| `references`  | [`Reference[]`](#36-references) | ✗        | Optional citations or links.                          |

### 4.2 Meta

| Field       | Type                                  | Required | Description                                                  |
| :---------- | :------------------------------------ | :------- | :----------------------------------------------------------- |
| `id`        | `string`                              | ✓        | Unique identifier in **kebab-case** (`topic.subtopic.rule`). |
| `title`     | `string`                              | ✓        | Short human title for the rule.                              |
| `status`    | `"active" \| "draft" \| "deprecated"` | ✓        | Lifecycle state of the rule.                                 |
| `severity`  | `"info" \| "warn" \| "error"`         | ✓        | Importance level.                                            |
| `rationale` | `string`                              | ✗        | Why the rule exists; short justification.                    |
| `owners`    | `string[]`                            | ✗        | Optional maintainers or authors.                             |

### 4.3 Scope

| Field        | Type       | Required | Description                                                                           |
| :----------- | :--------- | :------- | :------------------------------------------------------------------------------------ |
| `applies_to` | `string[]` | ✓        | Contexts where this rule applies (e.g., `writing`, `typescript`, `bash`, `markdown`). |
| `languages`  | `string[]` | ✗        | Optional language codes (`en-GB`, `de-DE`).                                           |
| `contexts`   | `string[]` | ✗        | Optional situational contexts (`blog`, `docs`, `cli`, etc.).                          |

### 4.4 Rule

| Field         | Type                             | Required | Description                                                   |
| :------------ | :------------------------------- | :------- | :------------------------------------------------------------ |
| `instruction` | `string`                         | ✓        | The main directive. Must be a clear, single-sentence command. |
| `details`     | `string[]`                       | ✗        | Optional clarifying points or sub-rules.                      |
| `examples`    | [`Examples`](#35-examples)       | ✗        | Positive and negative demonstrations.                         |
| `enforcement` | [`Enforcement`](#37-enforcement) | ✗        | Indicates how this rule should be applied.                    |

### 4.5 Examples

| Field      | Type                 | Required | Description                         |
| :--------- | :------------------- | :------- | :---------------------------------- |
| `positive` | `{ text: string }[]` | ✗        | Examples that **follow** the rule.  |
| `negative` | `{ text: string }[]` | ✗        | Examples that **violate** the rule. |

> **Tip:** Always include at least one example of each type where meaningful.

### 4.6 References

| Field   | Type     | Required | Description                                           |
| :------ | :------- | :------- | :---------------------------------------------------- |
| `label` | `string` | ✓        | Human-readable citation or source name.               |
| `url`   | `string` | ✗        | Optional link to the source or related documentation. |

### 4.7 Enforcement

| Field                     | Type                                                              | Required | Description                                                               |
| :------------------------ | :---------------------------------------------------------------- | :------- | :------------------------------------------------------------------------ |
| `check`                   | `"lint" \| "format" \| "structural" \| "semantic" \| "stylistic"` | ✗        | Type of validation the rule implies.                                      |
| `autofix`                 | `string`                                                          | ✗        | Suggested autofix or tool function name.                                  |
| `ask_back_when_uncertain` | `boolean`                                                         | ✗        | Whether the LLM should ask clarifying questions if the rule is ambiguous. |

### 4.8 References (mandatory)

All LIS rules must include at least one verifiable source reference.

| Field | Type | Required | Description |
|:--|:--|:--|:--|
| `label` | `string` | ✓ | Human-readable title of the source. |
| `url` | `string` | ✓ | Absolute, valid URL pointing to the original or authoritative reference. |

**Examples**

```yaml
references:
  - label: Rakhim Davletkaliyev — Examples are the best documentation
    url: https://rakhim.exotext.com/examples-are-the-best-documentation
```

Rules without valid URLs will fail validation.

## 5. Rule Lifecycle

| Status         | Meaning                                | Behaviour                       |
| :------------- | :------------------------------------- | :------------------------------ |
| **active**     | Canonical rule; applied automatically. | Always enforced.                |
| **draft**      | Work-in-progress; not yet mandatory.   | Used if no active rule applies. |
| **deprecated** | Outdated or replaced.                  | Ignored by default.             |

## 6. Severity levels

| Level     | Intent                                      | Example Usage                                   |
| :-------- | :------------------------------------------ | :---------------------------------------------- |
| **info**  | Style hint; safe to ignore.                 | Preferred casing or tone.                       |
| **warn**  | Should be followed; may trigger mild alert. | Missing examples, unclear variable names.       |
| **error** | Must be followed.                           | Security, structure, or breaking syntax issues. |

## 7. Merging and Precedence

LIS supports deterministic merging for hierarchical rulesets.

| Priority | Source                     | Description                            |
| :------- | :------------------------- | :------------------------------------- |
| 1️⃣      | `.llm/overrides/*.yaml`    | Project-specific overrides (highest).  |
| 2️⃣      | `.llm/rules/<domain>.yaml` | Domain rule (e.g., `typescript.yaml`). |
| 3️⃣      | `.llm/policy.yaml`         | Global defaults (lowest).              |

If multiple rules share the same `meta.id`, the one from the higher-priority file replaces the lower.

## 8. Versioning

* `lis_version: 1` is fixed for v1 rules.
* Future versions (v2, v3, …) may extend or change fields; validators should reject unknown versions or warn for forward incompatibility.

## 9. Implementation guidance

### 9.1 Authoring rules

* Keep **one actionable instruction per file**.
* Use imperative phrasing (“Include”, “Avoid”, “Prefer”).
* Provide **examples** for clarity.
* Keep YAML comments minimal — store commentary in `rationale`.

### 9.2 Applying rules in LLMs

LLMs use the merged ruleset to:

1. Match relevant `scope.applies_to` and `languages`.
2. Apply `rule.instruction` and `details` when generating output.
3. Use `ask_back_when_uncertain` for human-in-the-loop refinement.

### 9.3 Validation

Use the TypeScript definitions in `.llm/schema/types.d.ts` to validate rules at build time or via a CLI.

## 10. Example rule summary (compact)

| ID                        | Applies to        | Status | Instruction                                                                            |
| :------------------------ | :---------------- | :----- | :------------------------------------------------------------------------------------- |
| `docs.examples-preferred` | documentation     | active | Always include at least one minimal, executable example for each documented feature.   |
| `hyphens.house-style`     | writing, markdown | active | Use hyphens for compound modifiers before a noun; avoid hyphens in adverb + adjective. |
| `code.collapse.markdown`  | markdown          | active | Wrap long code samples in `<details>` blocks for readability.                          |

## 11. Future roadmap (v2 ideas)

* Typed categories (`category: docs.example | style.hyphenation | code.structure`)
* Inheritance (`extends:` field)
* Conditional scope (`if: language == "typescript"`)
* Structured metadata for lint tool integration

---

**End of LIS v1 Specification**

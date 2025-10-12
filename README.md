# Local Instruction Specification (LIS) v1

A lightweight, machine- and human-readable format for defining **rules and instructions** shared across projects, documentation, and LLMs.

---

## 🌍 Overview

**LIS** (Local Instruction Specification) is a **YAML-based schema** that stores atomic, reusable rules.  
Each rule describes a *single actionable instruction* — for example, how to format code, write documentation, or style prose.

It’s designed to be:
* **Readable** by both humans and LLMs.  
* **Composable** — rules can be merged and overridden.  
* **Extensible** — future versions (v2+) may add fields without breaking v1.

Example use cases:
* project-wide documentation and style standards,  
* structured prompts for LLMs,  
* lint or validation rules.

---

## 🧩 Example Rule

```yaml
lis_version: 1
meta:
  id: docs.examples-preferred
  title: Prefer examples in documentation
  status: active
  severity: warn
scope:
  applies_to: [writing, documentation, markdown]
rule:
  instruction: >
    Always include at least one minimal, runnable example for each feature or function described.
  details:
    - Show examples before listing parameters.
    - Keep them short and executable.
  examples:
    positive:
      - text: "max([1, 2, 3])  # → 3"
    negative:
      - text: "max(iterable, /, *, key=None)..."
````

---

## 🧠 Structure

Each LIS rule contains four primary sections:

| Section                     | Description                                                                         |
| :-------------------------- | :---------------------------------------------------------------------------------- |
| **meta**                    | Identification and lifecycle data (ID, title, status, severity, rationale, owners). |
| **scope**                   | Defines where and when the rule applies (`applies_to`, `languages`, `contexts`).    |
| **rule**                    | The actual instruction, sub-details, and examples.                                  |
| **exceptions / references** | Optional notes and citations.                                                       |

### Key Fields

| Field              | Example                                   | Notes                                      |
| :----------------- | :---------------------------------------- | :----------------------------------------- |
| `lis_version`      | `1`                                       | Required; ensures schema compatibility.    |
| `meta.id`          | `hyphens.house-style`                     | Must be **kebab-case** and unique.         |
| `scope.applies_to` | `[writing, typescript]`                   | Declares contexts where the rule is valid. |
| `rule.instruction` | `"Use hyphens for compound modifiers..."` | One clear imperative sentence.             |
| `rule.details`     | List of sub-points                        | Optional clarifications.                   |
| `rule.examples`    | Positive & negative examples              | Encourage minimal, valid snippets.         |

---

## ⚙️ Merge and Precedence

LIS rules can exist at multiple levels:

| Priority | Source                     | Description                           |
| :------- | :------------------------- | :------------------------------------ |
| 1️⃣      | `.llm/overrides/*.yaml`    | Project-specific overrides (highest). |
| 2️⃣      | `.llm/rules/<domain>.yaml` | Domain or language-specific defaults. |
| 3️⃣      | `.llm/policy.yaml`         | Global base policy (lowest).          |

If multiple rules share the same `meta.id`, the one from the **higher-priority file wins**.

---

## 🧾 Severity & Status

| Field      | Values                          | Meaning                                |
| :--------- | :------------------------------ | :------------------------------------- |
| `severity` | `info`, `warn`, `error`         | Indicates rule importance.             |
| `status`   | `active`, `draft`, `deprecated` | Controls whether the rule is enforced. |

---

## 🛠 Enforcement (optional)

```yaml
enforcement:
  check: stylistic       # lint | format | structural | semantic | stylistic
  autofix: suggest_rewrite
  ask_back_when_uncertain: true
```

LLMs or tools can use these hints to decide how to apply or question a rule.

---

## 🧩 Integration Ideas

* Load LIS YAML as context for **prompt engineering**.
* Map LIS to **JSON Schema or Zod** for validation.
* Convert to **markdown checklists** for editors or reviewers.
* Implement an **`lis lint`** CLI to validate and merge rule files.

---

## 📚 Example Directory Layout

```
.llm/
 ├── policy.yaml
 ├── rules/
 │   ├── writing.yaml
 │   ├── typescript.yaml
 │   └── documentation.yaml
 ├── overrides/
 │   └── project-local.yaml
 ├── templates/
 │   ├── SYSTEM_PROMPT.md
 │   └── EXTRACT_PROMPT.md
 └── schema/
     └── types.d.ts
```

---

## 📖 License & Attribution

**Author:** Patrick Kollitsch / [David’s Neighbour](https://kollitsch.dev)
**License:** MIT
**Version:** 1.0 (October 2025)
**Spec home:** [github.com/davidsneighbour/lis](https://github.com/davidsneighbour/lis)

> LIS v1 is a local, open specification — feel free to fork and adapt.
> Compatibility promise: any valid LIS v1 file will remain valid in all 1.x versions.

---

**End of README**

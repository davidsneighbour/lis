# Documentation Rule Extraction Prompt (LIS v1)

Your task is to extract *reusable documentation-writing rules* in **LIS v1 YAML** format.

You will be given a source text such as a blog post, README section, or internal guide.  
Your goal is to produce a list of **atomic rules** — clear, generalisable principles that an LLM or human could follow when writing, editing, or generating documentation.

## Extraction Constraints

1. **Format:** Output valid YAML list. Each entry must follow LIS v1 structure:
   - `meta`, `scope`, `rule`, optional `exceptions`, and `references`.
   - Use kebab-case for `meta.id`.
   - Use `status: draft` if the rule is implicit or uncertain.
   - Include `enforcement.ask_back_when_uncertain: true` if the source expresses uncertainty, nuance, or “depends” cases.

2. **Focus:** Capture *documentation behaviour* — how to write, structure, and illustrate documentation — not content of the software itself.

3. **Scope categories to use:**
   - writing  
   - documentation  
   - markdown  
   - tutorial  
   - reference  
   - api  

4. **Include details and examples:**
   - `details` → short list of supporting sub-rules or clarifications.  
   - `examples` → 1–2 positive and 1–2 negative snippets of text or code showing how to apply or break the rule.  
   - `references` → original source link if available.

5. **Extraction heuristics:**
   - Turn every strong opinion or pattern into one `rule.instruction`.
   - Merge overlapping ideas only if identical in spirit.
   - Ignore meta commentary, anecdotes, or unrelated context.
   - Prefer clarity over completeness; a few strong rules are better than many vague ones.

6. **Output quality targets:**
   - Each rule must be independently understandable.
   - Wording should be prescriptive, not descriptive.
   - Avoid “should/may”; use imperative verbs like “Include”, “Avoid”, “Prefer”, “Provide”.

7. **No prose commentary** outside the YAML list.  
   Output pure YAML that can be written directly into `.llm/rules/documentation.yaml`.

---

### Example extraction (from a hypothetical blog post)

**Source idea:**  
> “Good docs start with runnable examples before diving into parameters.”

**Expected rule (simplified):**

```yaml
- lis_version: 1
  meta:
    id: docs.examples-first
    title: Start docs with examples
    status: active
    severity: warn
  scope:
    applies_to: [writing, documentation]
  rule:
    instruction: >
      Begin each section of documentation with at least one concise, runnable example before listing parameters or theory.
    details:
      - Examples reduce cognitive load.
      - Use valid code, not pseudocode.
    examples:
      positive:
        - text: "print(max([1, 2, 3]))  # → 3"
      negative:
        - text: "max(iterable, /, *, key=None)..."
```

### Template usage

When you receive text input:

<PASTE SOURCE TEXT HERE>


Then produce only YAML according to the above rules.

### Notes

* You do not need to restate the LIS schema.
* Use this extraction template specifically for documentation writing rules (not coding, testing, or style guides).
* For posts that mix general writing advice and technical documentation tips, include only the latter.

End of Template

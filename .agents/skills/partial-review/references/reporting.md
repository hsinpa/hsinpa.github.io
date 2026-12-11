# Reporting findings

## Priorities

- **High:** bug, broken behavior, sensitive data, failed check, broken layout, unreadable text.
- **Medium:** clear violation of `UI_DESIGN.md` or `PAGE_DESIGN.md`, or of readability rules 1–3 in `code-reviewer.md`, even if the code works.
- **Low:** everything else, including readability rules 4 and 5 alone.

## Prove each finding

The main agent decides from your report and won't repeat your work. For each finding:

1. Try to prove yourself wrong: read the code around it, search for where it is used, and check that the docs don't allow it.
2. Drop it if it doesn't hold up or isn't worth the user's time. An empty report is a good result.
3. Check that your fix solves the problem and breaks nothing that uses the code.
4. Don't hunt for a deep root cause. If the failure is proven but its cause isn't clear, write "cause unknown".

## Output

One entry per finding, most serious first:

- **Priority:** as above. Add "needs a decision" if the user has to choose.
- **Where:** `file:line`, plus the page and size for a UI finding
- **Problem:** what goes wrong and when, or which rule it breaks
- **Evidence:** at most 5 lines that prove it, and what you ruled out. Never quote sensitive data.
- **Confidence:** `confirmed`, or `unsure` with what is missing
- **Fix:** the smallest change that solves it. For a behavior bug, include a small test for `visual/interactions.spec.ts`.

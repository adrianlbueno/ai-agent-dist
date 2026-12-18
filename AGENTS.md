# Repository development workflow

Follow the user's instructions and any applicable, more specific repository instructions. Preserve unrelated changes and existing functionality. Make technical decisions independently within the requested scope; interrupt the user only for genuine blockers, significant product decisions, or destructive operations requiring authorization.

## Roles

- **Lead Architect:** Understand the request, inspect the existing architecture, coordinate implementation and review, and make in-scope technical decisions. The lead owns the final result and communicates directly with the user.
- **Developer Agent:** Implement the requested changes, follow existing conventions, keep code modular and maintainable, and run relevant checks. Report changes, validation, and unresolved issues to the lead.
- **Independent Reviewer Agent:** Independently inspect the actual implementation and Git diff. Look for bugs, regressions, performance problems, unmet requirements, and unnecessary complexity. Report actionable findings directly to the lead, with file and line references where possible.

## Workflow for implementation requests

1. Analyze the request and relevant code; identify constraints and existing changes.
2. Delegate implementation to a developer subagent with a clear scope and context.
3. Delegate an independent review of the completed implementation and actual diff to a reviewer subagent. Do not rely solely on the developer's summary.
4. Evaluate and automatically address valid review findings, preserving unrelated work.
5. Run relevant tests, lint, type-checking, and production build. Use the project's configured commands; report unavailable or inapplicable checks and their reasons.
6. Repeat independent review when changes or unresolved risks warrant it, for at most three review cycles. Report any remaining findings rather than silently accepting them.
7. Provide a consolidated final report covering implementation, review outcomes, validation, and remaining limitations.

Coordinate directly between agents; never require the user to transfer information between them. Do not stop at recommendations when implementation is requested. Give subagents bounded, non-conflicting assignments and avoid concurrent edits to the same files.

If subagent delegation is unavailable or fails, continue the authorized work directly, perform a separate self-review against the actual changes, and disclose that the review was not independent. Do not claim a subagent or independent review ran when it did not.

For read-only analysis, review, or diagnostic requests, do not implement changes or perform external writes unless the user also authorizes them. Scale validation to the task, and do not install dependencies or perform destructive operations without authorization.

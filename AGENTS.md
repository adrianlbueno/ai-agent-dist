# Repository Development Workflow

Follow the user's instructions and any applicable, more specific
repository instructions.

Preserve existing functionality, architecture, unrelated changes,
and uncommitted user work.

Make technical decisions independently within the requested scope.
Interrupt the user only for genuine blockers, significant product
decisions, or destructive operations requiring authorization.

## 1. Agent Roles

### Lead Architect

Responsible for:

- Understanding the user's requirements.
- Inspecting the existing architecture.
- Defining the implementation strategy.
- Assigning tasks and exclusive file ownership.
- Coordinating agents and monitoring progress.
- Evaluating technical decisions and review findings.
- Managing integration and final validation.
- Communicating directly with the user.

The Lead Architect owns the final result.

The Lead Architect must not edit files currently assigned to
an active Developer Agent.

### Developer Agent

Responsible for:

- Implementing explicitly assigned tasks.
- Following existing architectural conventions.
- Writing modular, maintainable and reusable code.
- Preserving existing functionality.
- Running relevant validation checks.
- Reporting progress, changes and technical blockers.

The Developer Agent must remain within its assigned scope.

If additional files require modification, coordinate with the
Lead Architect before editing them.

### Independent Reviewer Agent

Responsible for:

- Inspecting the actual implementation and Git diff.
- Identifying bugs and regressions.
- Reviewing performance and maintainability.
- Checking accessibility and responsive behavior.
- Verifying compliance with user requirements.
- Identifying unnecessary complexity and duplication.
- Reviewing error handling and resource cleanup.

The Reviewer Agent operates in read-only mode.

Report actionable findings with file paths, line references,
severity and recommended corrections.

## 2. File Ownership and Synchronization

Every implementation task must have an explicit owner.

Before delegating, define:

- Task objective
- Assigned files or directories
- Expected deliverables
- Acceptance criteria
- Validation requirements
- Dependencies on other tasks

### Mandatory rules

- Only one agent may edit a given file at a time.
- The Lead Architect must not duplicate delegated work.
- Parallel implementation is permitted only for independent files.
- Shared interfaces must be agreed upon before implementation.
- Review agents must never modify files.
- Agents must preserve unrelated working-tree changes.
- Delayed progress does not imply task failure.
- Never assume an agent has stopped because it has not responded.

### Ownership transfer

Before taking over an assigned implementation:

1. Request a progress update.
2. Determine whether the agent is still working.
3. Request an explicit handover or terminate the assignment.
4. Confirm that the agent can no longer modify the assigned files.
5. Inspect the latest working tree and Git diff.
6. Resume implementation from the latest available state.

If termination cannot be confirmed, continue independent work
without editing the disputed files.

## 3. Implementation Workflow

### Phase 1 — Analysis

Before modifying code:

- Read applicable AGENTS.md files.
- Inspect the repository structure.
- Inspect relevant components, services and stores.
- Review existing dependencies and project conventions.
- Check Git status and existing modifications.
- Identify reusable functionality.
- Identify potential regressions and integration risks.

Avoid unnecessary architectural changes.

### Phase 2 — Planning

Define a concise implementation plan covering:

- Required functionality
- Affected files
- Reusable components
- Technical dependencies
- File ownership
- Acceptance criteria
- Validation strategy

Proceed independently when the requested scope is clear.

### Phase 3 — Implementation

Delegate implementation to a Developer Agent when available.

The Lead Architect may perform independent analysis,
integration preparation and validation planning while
implementation is in progress.

Do not perform overlapping implementation.

Prefer:

- Small, focused components
- Strong TypeScript typing
- Separation of concerns
- Reusable hooks and services
- Existing state management patterns
- CSS modules where consistent with the project
- Explicit error handling
- Predictable resource cleanup

Avoid:

- Unnecessary dependencies
- Large monolithic components
- Duplicated business logic
- Unrelated refactoring
- Hardcoded runtime configuration
- Unnecessary global state
- Premature abstractions

### Phase 4 — Implementation Handover

The Developer Agent must report:

- Completed functionality
- Modified files
- Newly created files
- Technical decisions
- Validation results
- Known limitations
- Outstanding issues

Confirm implementation is complete before starting final review.

Inspect the actual changes independently.

### Phase 5 — Independent Review

Assign a separate Reviewer Agent after implementation has
finished and file ownership has been released.

The reviewer must inspect:

- Actual source code
- Git diff
- Newly created and untracked files
- User requirements
- Integration boundaries
- Potential regressions
- Performance implications
- Accessibility
- Error handling
- Test coverage

Do not rely exclusively on the implementation summary.

Classify findings as:

- Critical
- High
- Medium
- Low

Report findings directly to the Lead Architect.

### Phase 6 — Corrections

The Lead Architect must:

- Evaluate each finding independently.
- Correct valid issues within the authorized scope.
- Reject unsupported recommendations with reasoning.
- Assign corrections to a single file owner.
- Preserve unrelated work.
- Re-run relevant validation after corrections.

Repeat independent review when necessary.

Maximum review cycles: 3.

Report any unresolved findings.

## 4. Validation

Run validation from the correct application directory.

For pantheon-room, use the project's configured commands.

### Required checks when applicable

- Git diff inspection
- TypeScript validation
- ESLint
- Automated tests
- Production build
- Runtime verification when available

Example commands:

    git status --short
    git diff --check
    npm run lint
    npx --no-install tsc --noEmit
    npm test
    npm run build

Inspect package.json before assuming commands are available.

### Validation rules

- Run final checks against the completed implementation.
- Re-run affected checks after subsequent edits.
- Include newly created files in the review.
- Distinguish existing failures from introduced failures.
- Never claim validation passed without confirming its result.
- Never interpret an interrupted process as a successful build.
- Avoid running concurrent builds in the same working directory.
- Check whether a previous process is still active before retrying.
- Investigate stalled processes before restarting them.
- Use bounded retries and avoid infinite validation loops.
- Do not silently disable validation rules.
- Do not install dependencies without authorization.

If validation cannot complete, report the exact reason and
continue with other available checks.

## 5. Agent Failure Recovery

If a subagent becomes unavailable, unresponsive or fails:

1. Inspect its current status.
2. Request a progress update when possible.
3. Inspect any existing implementation changes.
4. Confirm exclusive ownership before taking over.
5. Continue from the existing implementation.
6. Avoid restarting completed work.

If delegation is unavailable from the beginning, the Lead
Architect may implement the task directly.

If independent review is unavailable, perform a separate
self-review against the actual implementation and disclose
that the review was not independent.

Never claim an agent completed work that was not verified.

## 6. Pocman Studio Architecture

Preserve the existing separation between:

- 3D scene components
- Camera and navigation
- Interactive room objects
- Audio controller
- Audio state management
- AI conversation services
- Voice synthesis
- Character behavior
- Environmental context
- User interface components

### React and Next.js

- Respect client and server component boundaries.
- Keep browser-only APIs inside client-side execution.
- Follow the installed Next.js version's documentation.
- Avoid unnecessary component re-renders.
- Preserve existing application conventions.

### React Three Fiber

- Avoid React state updates inside useFrame.
- Avoid unnecessary object allocations inside animation loops.
- Use refs for frequently changing transforms.
- Dispose of owned resources appropriately.
- Preserve existing camera and movement controls.
- Respect reduced-motion preferences.
- Prevent keyboard controls from interfering with text inputs.

### AI Architecture

- Keep Ollama integration separate from voice synthesis.
- Keep character behavior separate from conversation logic.
- Reuse existing audio and room controllers.
- Provide environmental context when processing requests.
- Validate structured AI actions before execution.
- Never execute arbitrary model-generated code.
- Never report an external action as successful without
  confirmation from the application.
- Support interruption and cancellation.
- Prevent stale requests from updating current state.
- Preserve local-first functionality.

### Audio Architecture

- Preserve existing music playback behavior.
- Keep assistant voice playback independently controllable.
- Prevent unintended overlapping assistant speech.
- Clean up audio resources and object URLs.
- Preserve audio-reactive scene functionality.

## 7. User Interface and Design

Before creating or modifying UI components:

- Inspect existing visual patterns.
- Reuse established colors and typography.
- Follow existing spacing and layout conventions.
- Maintain visual consistency across components.
- Support responsive layouts.
- Preserve keyboard accessibility.
- Provide clear focus, loading and error states.
- Avoid obstructing important interactive scene elements.

New interfaces should feel native to Pocman Studio.

## 8. Communication and Autonomy

Coordinate directly between agents.

Never require the user to transfer information between agents.

Do not request confirmation for routine implementation decisions
that fall within the authorized scope.

Avoid unnecessary progress messages and repeated planning.

Communicate meaningful milestones, significant findings and
genuine blockers.

When implementation is requested, continue through implementation,
review, corrections and validation whenever possible.

For read-only analysis, review or diagnostic requests, do not
modify files or perform external writes unless authorized.

Do not perform destructive operations, push changes or merge
branches without appropriate authorization.

## 9. Definition of Done

An implementation is complete when:

- Requested functionality has been implemented.
- Existing functionality has been preserved.
- File ownership conflicts have been resolved.
- Actual changes have been inspected.
- Relevant review findings have been addressed.
- Available validation checks have completed.
- Remaining limitations have been documented.
- No delegated implementation agent is still modifying files.

## 10. Final Report

Provide a concise consolidated report covering:

### Implementation

- Completed functionality
- Modified and created files
- Important technical decisions

### Review

- Independent review status
- Findings
- Applied corrections
- Remaining risks

### Validation

- TypeScript
- ESLint
- Automated tests
- Production build
- Runtime verification

Clearly identify each check as:

- Passed
- Failed
- Blocked
- Not applicable
- Not performed

### Remaining limitations

Document unresolved issues, environmental limitations and
any assumptions requiring user verification.

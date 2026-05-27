# OpenClaw Version Upgrade Workflow

Repeatable framework for upgrading the supported OpenClaw version in KiloClaw.
Each execution upgrades exactly one non-beta release (never skip versions).

## Inputs

| Input | Source | Notes |
|-------|--------|-------|
| **Current version** | `Dockerfile` line containing `openclaw@{version}` | Confirm with operator if the tagged version is the currently deployed version |
| **Target version** | Next non-beta release after current on `github.com/openclaw/openclaw/releases` | Auto-determined; operator confirms |
| **Base commit** | The commit on `main` (or base branch) from which the upgrade branch is created | Recorded at branch creation; used for diff commands instead of `main` |

To determine the target version:

```bash
gh api repos/openclaw/openclaw/releases --paginate --jq '.[].tag_name' \
  | grep -v beta \
  | sort -V
```

Find the release immediately after the current version. That is the target.

**Hotfix/patch releases** (e.g., `v2026.3.13-1`): These are recovery re-tags of
the same npm version, not separate upgrade targets. If the current version has
hotfix tags, their changes are already included in the current npm version. If
the *target* has hotfix tags, their changes are included in the target npm version.
The workflow investigates the release notes for the target tag (including any `-N`
suffix) as a single release.

## Outputs

All research artifacts live under a single root directory scoped to the target
version. The directory structure is designed so that every actor at every level
of the orchestration hierarchy writes to its own file — nothing is lost, and any
finding can be traced back to the agent that produced it.

Research artifacts are working documents. They should NOT be committed to the main
branch. They live on the upgrade branch for reference during the upgrade. Before
merge, a cleanup step removes the entire `research/openclaw-upgrade-{target}/`
directory from the branch.

### Directory structure

```
research/openclaw-upgrade-{target}/
├── LOG.md                          # Top-level orchestrator run log
├── human-gate.md                   # Operator's gate review (Step 2→3)
│
├── step-1-change-catalog/
│   ├── orchestrator-log.md         # Step 1 sub-orchestrator's log
│   ├── release-notes-raw.md        # Verbatim release notes fetched from GitHub
│   ├── catalog.md                  # Converged change catalog (final output)
│   ├── pass-1.md                   # Initial cataloger agent's full output
│   ├── review-1.md                 # First reviewer's disposition table
│   ├── correction-1.md             # Correction agent's revised catalog (if needed)
│   ├── review-2.md                 # Second reviewer (convergence or more gaps)
│   └── ...                         # Additional rounds until converged
│
├── step-2-codebase-impact/
│   ├── orchestrator-log.md         # Step 2 sub-orchestrator's log
│   ├── impact-report.md            # Converged aggregate impact report (final output)
│   ├── review-1.md                 # Aggregate reviewer round 1
│   ├── review-2.md                 # Aggregate reviewer round 2
│   └── changes/                    # Per-change investigation directories
│       ├── B1-short-description/
│       │   ├── CHANGE.md           # Verbatim release note text for this item
│       │   └── investigation/
│       │       ├── orchestrator-log.md  # Per-item convergence log (if multi-pass)
│       │       ├── pass-1.md       # First investigator: prompt, searches, findings
│       │       ├── pass-2.md       # Second investigator (if re-dispatched)
│       │       └── ...
│       ├── C1-short-description/
│       │   ├── CHANGE.md
│       │   └── investigation/
│       │       └── pass-1.md
│       ├── C2-and-C3-entangled-description/  # Entangled items get merged dir
│       │   ├── CHANGE.md           # Contains both items' verbatim text
│       │   └── investigation/
│       │       ├── pass-1.md
│       │       └── ...
│       └── ...
│
├── step-3-implementation/
│   ├── orchestrator-log.md         # Step 3 sub-orchestrator's log
│   ├── action-items.md             # Collected action items (input to implementation)
│   ├── pass-1.md                   # Initial implementation agent's report
│   ├── review-1.md                 # First reviewer's disposition table
│   ├── correction-1.md             # Correction agent's report (if needed)
│   └── ...
│
├── step-4-per-change-review/
│   ├── orchestrator-log.md         # Step 4 sub-orchestrator's log
│   ├── review-summary.md           # Converged review findings (final output)
│   ├── aggregate-review-1.md       # Convergence reviewer round 1
│   └── changes/                    # Per-action-item review directories
│       ├── B1-short-description/
│       │   └── review.md           # Review agent's full analysis
│       ├── version-bump/
│       │   └── review.md           # Dockerfile, .dev.vars, fixtures review
│       └── ...
│
├── step-5-holistic-review/
│   ├── orchestrator-log.md         # Step 5 sub-orchestrator's log
│   ├── holistic-review.md          # Converged holistic review (final output)
│   ├── pass-1.md                   # Initial holistic reviewer
│   ├── review-1.md                 # Convergence reviewer round 1
│   └── ...
│
└── step-6-manual-testing/
    ├── orchestrator-log.md         # Step 6 sub-orchestrator's log
    ├── testing-checklist.md        # Converged manual testing checklist (final output)
    ├── pass-1.md                   # Initial checklist generator
    ├── review-1.md                 # Convergence reviewer round 1
    └── ...
```

### File naming conventions

| Pattern | Contents |
|---------|----------|
| `orchestrator-log.md` | Sub-orchestrator's decisions: what agents were spawned, convergence state per round, escalations |
| `pass-N.md` | The Nth worker agent's complete output: prompt received, searches run, findings, conclusions |
| `review-N.md` | The Nth convergence reviewer's per-item disposition table + findings |
| `correction-N.md` | The Nth correction agent's revised output addressing review-N's GAPs |
| `CHANGE.md` | Verbatim release note text for a single item (or group of entangled items) |
| `catalog.md`, `impact-report.md`, etc. | Converged final output for the step |

### Audit trail rules

1. **Every agent writes its own file.** No agent overwrites another agent's file.
   Orchestrators append to their own log; they never edit worker/reviewer outputs.
2. **Files are append-only during execution.** Once a pass-N.md or review-N.md is
   written, it is never modified. New rounds get new files (pass-2.md, review-2.md).
3. **Orchestrator logs record decisions.** Each orchestrator-log.md must record:
   - Which agents were spawned and when
   - What inputs each agent received (by reference to other files)
   - Convergence status after each round
   - Any escalations to the operator
4. **Programmatic splitting via `catalog.json`.** Step 1 produces a machine-readable
   manifest (`catalog.json`). Step 2 uses it to scaffold the directory tree and
   write each `CHANGE.md` before any investigation begins. Each directory is named
   by the item's `slug` field (e.g., `B1-remove-legacy-env-compat`). Verification
   is trivial: `ls changes/ | wc -l` must equal the count of items with impact > NONE
   in `catalog.json`.
5. **The top-level LOG.md** records which steps were executed, their outcomes,
   and the overall workflow status (in-progress, completed, aborted, deferred).

---

## Principles

### Convergence

Every step uses a **convergence loop**. A sub-orchestrator agent owns each step and
reports back only when convergence is reached.

The convergence protocol:

1. **Agent A** performs the full task, producing output.
2. **Agent B** receives Agent A's output and is tasked with finding **gaps, errors,
   miscategorizations, underrated risks, and missing items**. Agent B must be
   adversarial and pessimistic. Agent B receives the output only — not Agent A's
   reasoning process or intermediate steps.
3. If Agent B finds issues:
   - For **per-item** convergence (Step 2): the sub-orchestrator re-dispatches
     the specific item agent(s) whose findings were challenged, providing Agent B's
     critique as additional input. Only the affected items are re-investigated.
   - For **all other steps** (Steps 1, 3, 4, 5, 6): the sub-orchestrator dispatches
     a **correction agent** to produce a revised output incorporating Agent B's
     findings. The sub-orchestrator does not edit the output itself.
4. **Agent C** reviews the corrected/revised output. Repeat until convergence.
5. The sub-orchestrator reports the converged output.

**Maximum rounds**: 5 convergence rounds (initial + 4 reviews) per step. This cap
applies to **all** steps (1 through 6). If round 5 still finds issues, the
sub-orchestrator **escalates to the operator** with a summary of the unresolved
disagreements. The operator decides whether to accept, override, or request
further investigation.

**"Nothing new"** means the reviewer produces a **per-item disposition table**:
every item in the output is listed with a verdict of VERIFIED, MINOR_ISSUE (noted
but not blocking), or GAP (requires correction). Convergence is reached when the
disposition table contains zero GAP entries. A blanket "looks good" statement
without per-item dispositions does NOT satisfy convergence.

### Exhaustive proof

Every agent must prove it has exhaustively completed its task. Proof has two
components:

1. **Disposition coverage**: Every input item (release note line, code change, etc.)
   must have an explicit disposition. No item may be silently skipped.
2. **Evidence trail**: Every search query run, every file examined, and every
   negative result (searched for X, found nothing) must be documented. Absence
   must be proven, not assumed.

### Adversarial review

All review steps (convergence reviewers, code reviewers) must be **pessimistic by
default**. The reviewer's job is to find problems, not to confirm correctness.
A review that finds nothing suspicious must explain why the output is trustworthy
despite being reviewed adversarially.

### One item per agent (codebase research)

In Step 2 (Codebase Impact Research), each release note item is investigated by
its own sub-agent. A sub-agent handles exactly one item unless multiple items are
entangled (share the same code paths, same config keys, or same external dependency),
in which case entangled items are grouped and handled together. The sub-agent must
justify entanglement if grouping.

**Late-discovered entanglement**: If a sub-agent discovers mid-investigation that
its item is entangled with another item (already completed or in-flight), it must:
1. Report the entanglement to the sub-orchestrator (which items, why)
2. The sub-orchestrator **merges** the entangled items into a single group
3. A new sub-agent is dispatched for the merged group, receiving both items and
   any prior investigation results as context
4. The prior individual reports for those items are superseded by the merged report

### INDIRECT items and external dependencies

Items rated INDIRECT in Step 1 are, by definition, about external dependencies
(e.g., the streamchat plugin). For these items, the Step 2 sub-agent's primary
investigation target is the external dependency, not the kiloclaw codebase. The
sub-agent must:
1. Identify the affected external dependency
2. Examine the dependency's source code (fetch from GitHub if needed)
3. Check the dependency's compatibility with the change (imports, APIs, config)
4. Report whether the dependency needs updating, pinning, or replacement

Searching only the kiloclaw codebase and finding nothing is NOT sufficient
for INDIRECT items — that's the expected result, not proof of safety.

---

## Steps

### Step 1: Change Investigation

**Goal**: Produce a complete catalog of every change in the target release with
preliminary impact classification.

**Sub-orchestrator protocol**:

1. Fetch the target release notes:
   ```bash
   gh api repos/openclaw/openclaw/releases/tags/v{target} --jq '.body'
   ```

2. Parse the release notes into individual line items. Assign each a stable ID
   using the section header as a prefix and a sequential number:
   - If the release notes use standard sections (Breaking Changes, Changes, Fixes):
     use `B1`, `C1`, `F1`, etc.
   - If the release notes use different section headers: derive a short prefix from
     the header (e.g., "Features" → `FT1`, "Deprecations" → `D1`, "Performance" → `P1`)
   - If the release notes are unstructured prose: split into logical change units and
     use `U1`, `U2`, etc. Each logical change (one behavioral modification) gets one ID.
   - Preserve the release notes' own numbering if present.

3. For **every** line item (not just "Breaking Changes"), classify:

   | Field | Values |
   |-------|--------|
   | **ID** | Stable identifier (e.g., `B1`, `C15`, `F42`) |
   | **Area** | Config, Plugin, Gateway, Auth, Channel, Exec, Browser, Model, CLI, Doctor, Build, Security, MCP, Telemetry, Other (agents may extend this list if a change doesn't fit) |
   | **Summary** | One-line description of the change |
   | **Potential KiloClaw impact** | NONE, INDIRECT, POSSIBLE, LIKELY, CERTAIN |
   | **Rationale** | Why this impact rating was assigned |

   Impact classification criteria:
   - **CERTAIN**: Explicitly changes something KiloClaw configures or depends on
   - **LIKELY**: Changes an area KiloClaw uses, specific impact unclear
   - **POSSIBLE**: Changes an adjacent area that *could* affect KiloClaw
   - **INDIRECT**: Only affects KiloClaw through an external dependency (e.g., streamchat plugin)
   - **NONE**: Affects an area KiloClaw does not use at all

4. Run convergence loop on the complete catalog.

Note: Step 1 intentionally uses a single cataloger agent (not per-line agents)
because classification is a lightweight reading task that benefits from seeing the
full release in context. The convergence loop ensures completeness.

**Outputs**:

- `step-1-change-catalog/catalog.md` — human-readable catalog
- `step-1-change-catalog/catalog.json` — machine-readable manifest (see below)
- `step-1-change-catalog/release-notes-raw.md` — verbatim fetch
- `step-1-change-catalog/pass-N.md`, `review-N.md` — convergence rounds

The catalog must include:
- Total line count from release notes
- Total items cataloged (must match)
- Breakdown by impact level
- Every item with all fields populated

### Machine-readable manifest

The cataloger agent must also produce `catalog.json` — a JSON array with one
entry per item. This enables programmatic scaffolding of the Step 2 directory
tree without relying on markdown parsing.

```json
[
  {
    "id": "B1",
    "slug": "B1-remove-legacy-env-compat",
    "area": "Config",
    "impact": "CERTAIN",
    "summary": "Remove legacy CLAWDBOT_*/MOLTBOT_* env name compatibility",
    "verbatim": "The exact release note text for this item, verbatim"
  },
  ...
]
```

Field definitions:
- `id`: Stable identifier assigned in step 3 above
- `slug`: `{id}-{first-few-words}` — used as the directory name in Step 2.
  Lowercase, hyphens only, max 60 chars.
- `area`: Classification area
- `impact`: NONE, INDIRECT, POSSIBLE, LIKELY, or CERTAIN
- `summary`: Agent's one-line description
- `verbatim`: The exact text from the release notes for this item (unmodified)

---

### Step 2: Codebase Impact Research

**Goal**: For every item with impact > NONE from Step 1, determine the actual risk
to KiloClaw through exhaustive codebase search.

**Sub-orchestrator protocol**:

1. Take the change catalog from Step 1.
2. Filter `catalog.json` to items with impact INDIRECT or higher.
3. **Programmatically scaffold** the directory tree from the filtered manifest:
   ```bash
   # The sub-orchestrator runs this (or equivalent) before dispatching any agents
   cat step-1-change-catalog/catalog.json \
     | jq -r '.[] | select(.impact != "NONE") | .slug' \
     | while read slug; do
         mkdir -p "step-2-codebase-impact/changes/${slug}/investigation"
         # Write CHANGE.md with verbatim text
         cat step-1-change-catalog/catalog.json \
           | jq -r --arg s "$slug" '.[] | select(.slug == $s) | .verbatim' \
           > "step-2-codebase-impact/changes/${slug}/CHANGE.md"
       done
   ```
   This ensures the directory listing is a complete manifest of items to investigate
   **before any agents are dispatched**. A missing directory = a missed item.
4. For each item (or entangled group), dispatch a sub-agent with this task:

   > Investigate item `{ID}`: "{summary}"
   >
   > Search the kiloclaw codebase for any code, config, or dependency that
   > could be affected by this change. You must:
   >
   > 1. List every search query you run (regex patterns, file globs)
   > 2. List every file you examine and what you found
   > 3. List every negative result (searched for X in Y, found nothing)
   > 4. Check external dependencies if the item affects plugin APIs
   >    (e.g., openclaw-channel-streamchat)
   > 5. Assign a risk rating: NONE, LOW, MEDIUM, HIGH, BLOCKING
   > 6. List required actions (if any)
   > 7. List the specific files and line numbers involved
   >
   > Risk rating criteria:
   > - BLOCKING: Will cause startup failure, data loss, or security breach
   > - HIGH: Will cause degraded functionality or user-visible errors
   > - MEDIUM: May cause issues under specific conditions
   > - LOW: Cosmetic or edge-case impact, acceptable risk
   > - NONE: Confirmed no impact after investigation

4. Aggregate all sub-agent reports into a single impact report.
5. Run convergence loop on the aggregate. The adversarial reviewer must:
   - Verify search queries were comprehensive (not just the obvious patterns)
   - Check for false negatives (relevant code paths the agent missed)
   - Verify external dependency checks were performed where needed
   - Challenge any NONE/LOW ratings with potential counterexamples

**Output**: `step-2-codebase-impact/impact-report.md`

The report must include:
- Summary table: item ID, risk rating, action required (yes/no)
- Detailed section per item with full evidence trail
- Action items list with clear ownership (code change, config change, accepted risk, deferred)
- External dependency compatibility matrix (e.g., streamchat plugin)

Each investigated item also has its own directory under `changes/` (scaffolded
programmatically in step 3 above):
- `changes/{slug}/CHANGE.md` — verbatim release note text (written by scaffold script)
- `changes/{slug}/investigation/pass-N.md` — each investigator's complete output

After all investigators complete, the sub-orchestrator verifies that every
scaffolded directory has at least one `pass-N.md`. A directory with only
`CHANGE.md` and no investigation files means an item was missed.

---

### Human Review Gate (between Steps 2 and 3)

**Goal**: Operator reviews the converged impact report and makes decisions.

**BLOCKING items**: If any item is rated BLOCKING, the sub-orchestrator for Step 2
must flag this prominently in its report summary. BLOCKING items **cannot** proceed
to implementation without explicit operator override. If the operator does not
override a BLOCKING item, the workflow halts (NO-GO).

The operator:
- Reviews every item and its risk rating
- **Overrides** risk ratings where they have domain knowledge the agents lack
- **Adds context** (e.g., "this also affects the billing path because...")
- **Injects concerns** not found by agents (e.g., known regressions from past upgrades)
- **Marks items** as "won't fix", "accepted risk", or "deferred to follow-up PR"
- **Gives go/no-go** for implementation

**On NO-GO**: The workflow halts. The operator must provide one of:
1. **Abort**: This version cannot be upgraded to. Document why and close the branch.
2. **Defer**: The upgrade is blocked by a specific issue. Document the blocker and
   what must change before re-attempting (e.g., upstream fix, dependency update).
3. **Retry**: The operator injects new context or overrides that change the
   assessment. Re-run Step 2 with the new context, then re-enter the human gate.
   If the operator's new context changes the understanding of release note items
   themselves (not just their codebase impact), Step 1 must also be re-run first.

**Output**: `human-gate.md` (at the upgrade root directory)

Format:
```markdown
# Human Gate Review — OpenClaw {target}

## Decision: GO / NO-GO
(if NO-GO: ABORT | DEFER | RETRY + reason)

## BLOCKING Items (must override or NO-GO)
| Item ID | Rating | Operator Decision | Reason |
|---------|--------|-------------------|--------|

## Overrides
| Item ID | Original Rating | New Rating | Reason |
|---------|----------------|------------|--------|

## Injected Concerns
| # | Description | Risk | Action |
|---|-------------|------|--------|

## Accepted Risks
| Item ID | Risk | Reason for acceptance |
|---------|------|-----------------------|

## Deferred Items
| Item ID | Reason | Tracked in |
|---------|--------|------------|

## Notes
(free-form operator notes)
```

---

### Step 3: Implementation

**Goal**: Implement all required code changes from the approved impact report,
along with any necessary tests.

**Sub-orchestrator protocol**:

1. Collect all action items from:
   - Step 2 impact report (items marked as requiring code changes)
   - Human gate overrides and injected concerns
2. For each action item, implement the change:
   - Dockerfile version bump (always required)
   - `.dev.vars.example` version update (always required)
   - Controller code changes (if any)
   - Config-writer changes (if any)
   - Worker code changes (if any)
   - Test fixture updates (version strings, etc.)
   - New tests for behavioral changes
3. Run the full check suite:
   ```bash
   pnpm typecheck && pnpm test && pnpm lint
   ```
   If the suite fails, the implementation agent must fix the failures before
   handing off to the convergence reviewer. The convergence loop reviews
   passing code, not broken code.
4. Run convergence loop. The adversarial reviewer must verify:
   - Every action item from the approved report is addressed
   - No action item was silently skipped
   - The Dockerfile version line is updated
   - `.dev.vars.example` version is updated (if it contains a version reference)
   - Test fixtures with version strings are updated
   - Tests cover the changes
   - No regressions introduced
   - The check suite passes
5. **After every convergence round that produces code changes**, re-run the full
   check suite before the next review round. The suite must pass at convergence.

**Output**: Code changes (uncommitted, staged for review) + test changes.

Audit trail in `step-3-implementation/`: `action-items.md` (collected inputs),
`pass-N.md` (implementation agent reports), `review-N.md` (reviewer dispositions),
`correction-N.md` (fix rounds).

---

### Step 4: Per-Change Code Review

**Goal**: Adversarial review of each individual code change in isolation,
including surrounding context.

**Sub-orchestrator protocol**:

1. Map each code change back to its originating action item from the impact report.
   The review is organized **by action item**, not by file. If a single action item
   produced changes across multiple files, all those changes are reviewed together
   by one agent (they form a logical unit). If a single file was changed by multiple
   action items, each item's changes are reviewed separately with the reviewer
   reading the full file for context.

2. For each action item, dispatch a review agent:

   > Review the code changes for action item `{ID}`: "{summary}"
   >
   > Files modified: {list of files and line ranges}
   >
   > Context: This change was made as part of OpenClaw version upgrade from
   > {current} to {target}. The impact report rated this item as {risk} risk.
   > Required action: {action from impact report}
   >
   > You must:
   > 1. Read every modified file in full (not just the diff)
   > 2. Read at least 50 lines above and below each change
   > 3. Verify the change correctly addresses the action item
   > 4. Check that no assumptions are made about code that may have changed
   > 5. Check that nothing is lost from the surrounding context
   > 6. Verify test coverage for this specific change
   > 7. Flag any concerns, no matter how minor
   >
   > Be pessimistic. Your job is to find problems.

3. For the "always required" changes (Dockerfile version, .dev.vars.example, test
   fixtures) that don't map to a specific action item, dispatch a dedicated review
   agent for the version bump mechanics.

4. If a review agent discovers that two action items interact in ways not
   identified during Step 2 (unexpected entanglement), it must flag this.
   The sub-orchestrator notes it for Step 5's holistic review — Step 4 does
   not re-group, but ensures the interaction is explicitly tracked.

5. Aggregate all review findings.
6. Run convergence loop on the aggregate.

**Output**: `step-4-per-change-review/review-summary.md`

Each action item's review is also written to
`step-4-per-change-review/changes/{ID}-{short-desc}/review.md`.

---

### Step 5: Holistic Code Review

**Goal**: Review all changes together for interaction effects, completeness,
and coherence.

**Sub-orchestrator protocol**:

1. Review the full diff (all changes from Step 3 together):
   ```bash
   git diff {base_commit}..HEAD
   ```
   Where `{base_commit}` is the base commit recorded in the Inputs section.
   Do NOT use `main` directly — it may have advanced since branch creation.

2. Check for:
   - **Interaction effects**: Do changes in different files conflict or create
     inconsistencies?
   - **Missing changes**: Are there action items from Step 2 that weren't
     addressed in code?
   - **Config coherence**: Do all config changes (Dockerfile, .dev.vars,
     config-writer, schemas) tell a consistent story?
   - **Test coherence**: Do tests cover the right scenarios given the full
     change set?
   - **Dependency coherence**: Do external dependency pins (streamchat branch,
     mcporter version, etc.) still make sense?

3. Run convergence loop. The adversarial reviewer must:
   - Cross-reference the full diff against the Step 2 action items
   - Verify every action item has a corresponding code change
   - Look for subtle issues that only emerge when viewing changes together

**Output**: `step-5-holistic-review/holistic-review.md`

---

### Step 6: Manual Testing Checklist

**Goal**: Determine the minimum set of manual testing steps required to validate
the upgrade with high confidence.

**Sub-orchestrator protocol**:

1. For each item with risk >= MEDIUM from the approved impact report, determine
   what manual verification is needed beyond automated tests.

2. Include these standard verification steps (always required). Before including
   a script path, verify the script exists in the current codebase. If a script
   has been renamed or removed, find its replacement or flag the gap.
   - [ ] Docker image builds successfully: `docker build -t kiloclaw:test .`
   - [ ] OpenClaw version is correct: `docker run --rm kiloclaw:test openclaw --version`
   - [ ] Controller smoke tests pass (check `scripts/` for current smoke test scripts)
   - [ ] Gateway starts and responds to health check
   - [ ] Control UI loads and authenticates
   - [ ] Stream Chat channel connects and sends/receives messages

3. For each risk-specific item, add targeted verification:
   - What to test
   - How to test it
   - What success looks like
   - What failure looks like

4. Run convergence loop. The adversarial reviewer must:
   - Verify every HIGH/MEDIUM risk item has a corresponding test step
   - Check for missing failure scenarios
   - Verify the steps are actionable (someone unfamiliar can follow them)

**Output**: `step-6-manual-testing/testing-checklist.md`

---

## Sub-Orchestrator Implementation Notes

Each step's sub-orchestrator is an agent spawned by the top-level executor.
The sub-orchestrator:

1. **Owns the convergence loop** for its step. It does not return until converged.
2. **Spawns worker agents** for individual items (Step 2) or review tasks (Steps 4-5).
3. **Spawns adversarial reviewer agents** for convergence rounds.
4. **Tracks convergence state**: round number, findings per round, delta from previous.
5. **Reports back** with:
   - The converged artifact
   - Number of convergence rounds required
   - Summary of what changed between rounds (if any)

The top-level executor:
1. Determines current and target versions
2. Dispatches sub-orchestrators sequentially (each step depends on the previous)
3. Pauses for the Human Review Gate between Steps 2 and 3
4. Collects all artifacts

### Agent spawn pattern

```
Top-level executor
  |
  +-- Step 1 sub-orchestrator
  |     +-- Cataloger agent (produces initial catalog)
  |     +-- Reviewer agent round 1 (finds gaps → correction agent fixes)
  |     +-- Reviewer agent round 2 (finds nothing new → converged)
  |     +-- [max 5 rounds, then escalate to operator]
  |
  +-- Step 2 sub-orchestrator
  |     +-- Item agent (1 per item or entangled group, parallel)
  |     +-- ... (N items)
  |     +-- [late entanglement? → merge items, re-dispatch merged agent]
  |     +-- Reviewer agent round 1 (finds gaps → re-dispatch affected item agents)
  |     +-- Reviewer agent round 2 (converged)
  |     +-- [max 5 rounds, then escalate to operator]
  |
  +-- [HUMAN GATE — BLOCKING items require explicit override]
  |     [NO-GO → ABORT | DEFER | RETRY]
  |
  +-- Step 3 sub-orchestrator
  |     +-- Implementation agents
  |     +-- Test suite run (must pass before convergence)
  |     +-- Reviewer agent round N (re-run suite after each fix round)
  |     +-- [max 5 rounds, then escalate to operator]
  |
  +-- Step 4 sub-orchestrator
  |     +-- Per-action-item review agents (parallel, 1 per action item)
  |     +-- Version-bump review agent (Dockerfile, .dev.vars, fixtures)
  |     +-- [flags cross-item interactions for Step 5]
  |     +-- Reviewer agent round N
  |     +-- [max 5 rounds, then escalate to operator]
  |
  +-- Step 5 sub-orchestrator
  |     +-- Holistic review agent (uses base_commit..HEAD diff)
  |     +-- Reviewer agent round N
  |     +-- [max 5 rounds, then escalate to operator]
  |
  +-- Step 6 sub-orchestrator
  |     +-- Checklist generator agent (verifies script existence)
  |     +-- Reviewer agent round N
  |     +-- [max 5 rounds, then escalate to operator]
  |
  +-- Cleanup: remove research/openclaw-upgrade-{target}/ before merge
```

---

## Version History

| Date | Change |
|------|--------|
| 2026-03-30 | Initial version |

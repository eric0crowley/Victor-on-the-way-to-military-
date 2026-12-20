# Sarbaz Sefr — Agent-Sync Mirror (`docs/agent-sync/`)

**Schema Version:** `1.0.0`
**Established (UTC):** `2026-12-20T19:54:42Z`
**Specification Basis:** `SARBAZ-QA-SYNC-002` (conditional design acceptance, Sections `D1`–`D12`)
**Repository Visibility:** `PUBLIC` — every committed file is publicly readable.

---

## 1. Purpose & Authority Model

- **Google Drive is the PRIMARY collaboration workspace** (folder: `My games/Sarbaz Sefr/`, `PRIVATE` owner-only).
- **GitHub is the SINGLE AUTHORITATIVE source for game source code** (`eric0crowley/Victor-on-the-way-to-military-`).
- **`docs/agent-sync/` is a READ-ONLY collaboration mirror** on GitHub for coordination, traceability, historical review, and independent verification. Never treat it as a replacement for Google Drive.
- **Governance roles:**
  - **CEO (Human Project Owner):** Final authority on scope, priorities, acceptance, merge, and release.
  - **Engineering Agent:** Source implementation, verification, Drive ↔ GitHub mirror updates, and accurate handovers.
  - **Independent QA Agent:** Read-only evaluation; never silently modifies source code or commits fixes during an audit.
  - **Coordinator (ChatGPT):** Task scoping, evidence review, discrepancy resolution, and CEO recommendations.

> **Branch note:** This bootstrap mirror was committed directly to `arena/215414f8-victor-on-the-way-to-military` (base HEAD `4156fd8c6093688867ba2dc715b13e5ebfba0445`) under explicit CEO approval (`approval_ref: CEO-CHAT-2026-12-20-FAST-DIRECT-CURRENT-BRANCH`) because the authoring session was constrained to that single branch. Game source, assets, scripts, and dependencies were **not** modified.

---

## 2. Where Each Agent Drops Reports (Google Drive)

Organized under `My games/Sarbaz Sefr/` (completed in `SARBAZ-OPS-001`):

| Drive Folder | Purpose | Who Writes |
|---|---|---|
| `00_PROJECT_CONTROL/` | Canonical source pointer (`CANONICAL-SOURCE.md`), governance notes, task board | Coordinator / Engineering / CEO |
| `01_DOCUMENTATION/` | Specs, roadmaps, design notes | Coordinator / CEO / Engineering |
| `02_QA_REPORTS/` | **Independent QA reports & evidence notes** | **Independent QA Agent** |
| `03_ENGINEERING_REPORTS/` | **Engineering reports, visual review sheets & handovers** | **Engineering Agent** |
| `04_CURRENT_RELEASE/` | Approved playable HTML build only (`sarbaz-sefr.html`, NOT editable source) | Engineering (approved builds only) |
| `05_ARCHIVE/` | `legacy-source/`, `old-builds/`, `old-reports/`, `duplicates/` | Archive only (never delete history) |
| `06_AGENT_SYNC/` | **Coordination notes, sync index & protocol pointers** (CEO decision `2026-12-20`) | Engineering / Coordinator |

For **game source code** inspection, QA reads GitHub directly (public read-only access, no push required):
`https://github.com/eric0crowley/Victor-on-the-way-to-military-` (PR #1 / exact commit SHA recorded in `00_PROJECT_CONTROL/CANONICAL-SOURCE.md`).

---

## 3. Mirror Folder Organization (`docs/agent-sync/`)

```text
docs/agent-sync/
  README.md          # This protocol & operating guide
  SYNC-MANIFEST.md   # Central provenance & integrity inventory
  SYNC-LOG.md        # Append-only synchronization history
  INDEX.md           # Coordinator-friendly latest-version index
  engineering/       # Engineering audit & implementation reports
  qa/                # Independent QA reports
  task-board/        # Task board snapshots
  decisions/         # Formal CEO / governance decisions
  discussions/       # Coordination discussions
  handovers/         # Cross-agent handovers
```

### Docs-Only Change Allowlist (`D6`)

Synchronization commits may modify **only**:

```text
docs/agent-sync/README.md
docs/agent-sync/SYNC-MANIFEST.md
docs/agent-sync/SYNC-LOG.md
docs/agent-sync/INDEX.md
docs/agent-sync/engineering/**
docs/agent-sync/qa/**
docs/agent-sync/task-board/**
docs/agent-sync/decisions/**
docs/agent-sync/discussions/**
docs/agent-sync/handovers/**
```

Never touch game source, build scripts, dependencies, root `README.md`, `public/`, `artifacts/`, existing `docs/game-*.md`, or delete historical mirror snapshots during a sync commit.

---

## 4. Naming Convention & Provenance Header (`D2`, `D4`)

Filename format for mirrored documents:

```text
YYYY-MM-DD__TASK-ID__category__short-title__vNN.md
```

- Use `NO-TASK-ID` when a source document has no Task ID; **never invent a Task ID**.
- Valid `category` values: `engineering | qa | task-board | decisions | discussions | handovers`.
- Example: `2026-12-20__SARBAZ-QA-001__qa__baseline-verification__v01.md`.

Every mirrored document must start with a provenance header:

```yaml
---
schema_version: "1.0.0"
document_id: "<stable-doc-id>"
task_id: "<TASK-ID or NO-TASK-ID>"
category: "<engineering|qa|task-board|decisions|discussions|handovers>"
version_id: "v01"
original_title: "<original title>"
original_filename: "<original filename>"
original_format: "<e.g., text/markdown, application/vnd.google-apps.document>"
conversion_method: "<none | Drive Markdown export | manual lossless conversion>"
logical_source_ref: "<logical path inside My games/Sarbaz Sefr/...>"
source_revision: "<Drive version/revision or NOT_PROVIDED>"
source_created_at: "<UTC ISO-8601 or NOT_PROVIDED>"
source_modified_at: "<UTC ISO-8601 or NOT_PROVIDED>"
mirrored_at: "<UTC ISO-8601>"
source_url: "[REDACTED — PRIVATE DRIVE URL]"
source_sha256: "<SHA-256 of raw source bytes or NOT_APPLICABLE>"
mirror_sha256: "<SHA-256 of final mirror file bytes>"
hash_scope: "source=raw exported bytes; mirror=complete committed UTF-8 file including header"
redaction_status: "<NONE | REDACTED MIRROR COPY>"
redactions_applied: "<summary or none>"
supersedes: "<previous version_id or NONE>"
approval_ref: "<logical approval ref, never an email>"
---
```

### Append-Only History Rules (`D4`)

- Category reports are **immutable**. Every source change creates a **new** `vNN` file with `supersedes` pointing to the previous `version_id`.
- Never delete, overwrite, rewrite, or silently edit historical reports.
- Never reconcile disagreements by altering a QA or Engineering report.
- `SYNC-LOG.md` is strictly **append-only**.
- `INDEX.md` updates only latest-version pointers (Git history retains prior states).
- `SYNC-MANIFEST.md` updates explicitly in an approved commit.
- Unchanged source documents do **not** create duplicate snapshots.
- Missing documents are **never** fabricated, reconstructed from memory, or backdated.

---

## 5. Canonical Status Enums (`D1`)

Never collapse different meanings into one ambiguous `status` field. Use all four field-specific enums:

### `availability_status`
- `PROVIDED` — Artifact/content supplied and accessible in the declared source.
- `NOT_PROVIDED` — Not supplied for this agent/run (does **not** assert global absence).
- `NOT_FOUND` — Scoped search returned zero matches.
- `NOT_IN_DRIVE` — Exhaustive authorized search in the declared Drive scope returned zero matches (must record scope and query).
- `NOT_ACCESSIBLE` — Item identified, but access denied or read error occurred (record error).
- `EXCLUDED` — Intentionally excluded from scope with documented reason/approval.
- `SEARCH_SCOPE_LIMITED` — Search was incomplete; any absence claim must carry this limitation.

*`NOT_FOUND` and `NOT_IN_DRIVE` are not interchangeable.*

### `sync_status`
- `PENDING` — Sync has not started yet.
- `MIRRORED` — File written, hash/QA verification incomplete.
- `SYNCED` — Write and content-hash verification both complete.
- `UNCHANGED` — Source and mirror match; no write needed.
- `BLOCKED` — Stopped due to access, branch, approval, or control gap.
- `FAILED` — Attempt executed and failed.
- `EXCLUDED` — Excluded from sync under an approved policy.

*If any mandatory item is incomplete, overall run status must NOT be `SYNCED`.*

### `verification_status`
- `NOT_TESTED` — No test executed (never treat as `PASS`).
- `PASS` — Executed with sufficient evidence.
- `FAIL` — Executed and failed.
- `PARTIAL` — Subset verified; remainder incomplete.

### `git_status`
- `NOT_COMMITTED` — No Git commit exists (says nothing about Drive state).
- `COMMITTED_LOCAL` — Local commit exists with actual SHA recorded.
- `PUSHED` — Remote ref updated with actual SHA and approval recorded.
- `NOT_APPLICABLE` — Git commit does not apply to this item.

---

## 6. Public-Repository Security & Redaction (`D5`)

**Forbidden in this PUBLIC repository:**
- Raw private Google Drive URLs or Drive file/folder IDs
- Owner emails or personal contact information
- Passwords, API tokens, OAuth credentials, private keys, or secrets
- Unrelated project titles, filenames, IDs, URLs, or contents
- Private binary builds, archives, or screenshots without explicit approval

**Allowed after review:**
- Logical project references (e.g., `SARBAZ-ENG-001`, `My games/Sarbaz Sefr/02_QA_REPORTS/`)
- Task IDs, categories, approved filenames, SHA-256 hashes, UTC timestamps, commit SHAs, mirror paths
- Redacted statuses, errors, and notes

If a document mixes safe and sensitive content: keep the original intact in Drive, mirror only a safely sanitized copy labeled `REDACTED MIRROR COPY`, and document redaction scope. If safe redaction is impossible, mark it `EXCLUDED` (`EXCLUDED-SECURITY`) with a minimal explanation. Never change Google Drive permissions or make the Drive folder public.

---

## 7. Permanent End-of-Turn Synchronization Protocol (`D7`)

Every Engineering session must execute these steps before handover:

1. Inspect the Google Drive collaboration workspace (`My games/Sarbaz Sefr/`) read-only.
2. Identify documents created or updated during the session.
3. Check `02_QA_REPORTS/` for new/updated Independent QA reports.
4. Check `03_ENGINEERING_REPORTS/` for new/updated Engineering reports.
5. Check Task Board updates.
6. Check new Decisions.
7. Check new Discussions.
8. Check new Handovers.
9. Compare each relevant document against `SYNC-MANIFEST.md` (Drive modified time + SHA-256; internal Drive IDs stay transient in session memory only).
10. Convert/copy approved new documents to Markdown with the mandatory provenance header.
11. Create new `vNN` snapshots for changed documents with `supersedes` set.
12. Preserve all historical versions untouched.
13. Update `SYNC-MANIFEST.md` explicitly (separate `source_sha256`, `mirror_sha256`, and `hash_scope`).
14. Append a new run entry to `SYNC-LOG.md` (never edit prior entries).
15. Update `INDEX.md` latest-version pointers across all 6 categories.
16. Verify every manifest mirror path exists and hashes match.
17. Scan the entire diff for secrets, tokens, emails, raw Drive URLs/IDs, unrelated projects, and paths outside the allowlist.
18. Commit only `docs/agent-sync/` changes under explicit CEO approval (record actual commit SHA or `NOT_COMMITTED`).
19. Push only when explicitly approved, and report the exact mirror commit SHA in the handover.

When Google Drive is unavailable, emit verbatim:

`SYNC STATUS: BLOCKED — GOOGLE DRIVE NOT ACCESSIBLE`

and list what was accessible, inaccessible, unsynchronized, why it was blocked, and what action resumes sync.

---

## 8. Failure, Retry, Conflict & Approval Handling (`D8`, `D9`)

- **Drive inaccessible:** mark per-item `NOT_ACCESSIBLE`, run `BLOCKED`; never fabricate documents or claim success.
- **Missing source:** mark `NOT_PROVIDED`, `NOT_FOUND`, or scoped `NOT_IN_DRIVE` with declared search scope; never reconstruct.
- **Hash/download failure:** affected item `FAILED` / `NOT_TESTED`; block acceptance.
- **Unsafe branch isolation:** stop before writing; never silently alter unrelated branches or PRs without explicit CEO approval.
- **Security/diff violation:** stop before commit/push.
- **Idempotent retry:** resume the same run or link a new run with `retry_of_run_id`; never duplicate snapshots.
- **Version conflict:** if the same `version_id` exists with different bytes, **stop**. No overwrite and no force-push — require a new approved `version_id`.
- **Commit succeeded, verification failed:** prohibit merge/release; record actual SHA and failed check.
- **CEO approval gate:** branch creation, commits, pushes, merges, and releases each require explicit CEO approval. Never auto-merge or auto-release.

---

## 9. Mandatory Handover Template (`D10`)

Every Engineering handover must include:

```markdown
## Agent-Sync Handover

- Task ID:
- Run ID:
- Source branch:
- Source HEAD SHA:
- Google Drive access: AVAILABLE / BLOCKED
- Drive inventory checked: YES / NO / PARTIAL
- Overall sync status: PENDING / MIRRORED / SYNCED / UNCHANGED / BLOCKED / FAILED / EXCLUDED
- Files transferred:
- Unavailable files (with canonical status & scope):
- Excluded files (with reason):
- Manifest updated: YES / NO
- Sync log updated: YES / NO
- Index updated: YES / NO
- Mirror branch:
- Mirror commit SHA: <actual SHA or NOT_COMMITTED>
- Git / Push status: NOT_COMMITTED / COMMITTED_LOCAL / PUSHED
- Verification results (with evidence level & method):
- Errors / retries / conflicts:
- Security review result:
- Approval reference:
- Remaining limitations:
```

---

## 10. How Coordinator & QA Interpret Statuses

- Check `INDEX.md` first for the latest known version of each of the 6 categories.
- Check `SYNC-MANIFEST.md` for provenance, hashes, `search_scope`, and canonical enum states.
- Check `SYNC-LOG.md` for append-only run history, counts, errors, and retries.
- Never interpret `NOT_PROVIDED` or `NOT_IN_DRIVE` (scoped) as global absence.
- Never interpret `NOT_COMMITTED` as saying anything about Google Drive.
- Never treat `NOT_TESTED` as `PASS`.
- Note: a bootstrap commit cannot contain its own SHA-1 hash inside committed files; its actual commit SHA is always reported in the handover and referenced in the next append-only `SYNC-LOG.md` run.

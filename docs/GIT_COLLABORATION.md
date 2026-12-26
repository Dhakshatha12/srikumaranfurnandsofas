# Git Collaboration & Workflow Guide — Sri Kumaran Furn and Sofas

> **Purpose:** Keep parallel frontend (**Elango**) and backend (**Dhakshatha**) development conflict-free, reviewable, traceable, and continuously deployable.
> **Related Docs:** [README.md](../README.md) · [TEAM_RESPONSIBILITIES.md](./TEAM_RESPONSIBILITIES.md) · [API_AND_DATABASE_CONTRACTS.md](./API_AND_DATABASE_CONTRACTS.md) · [TESTING_AND_SECURITY.md](./TESTING_AND_SECURITY.md)

---

## 1. Branching Strategy

| Branch | Purpose | Protection Rules |
| :--- | :--- | :--- |
| **`main`** | Stable, production-ready code only | Protected — PR from `develop` (or urgent `hotfix/*`) only; **no direct pushes, no force-push**; always deployable |
| **`develop`** | Shared integration branch | Protected — PR with CI passing + peer review; **no direct pushes** |
| **`feature/elango-<scope>`** | Elango's frontend & visual experience work | Branched from `develop`; short-lived; merged back to `develop` |
| **`feature/backend-<scope>`** | Dhakshatha's backend, Supabase, API & infra work | Branched from `develop`; short-lived; merged back to `develop` |
| **`fix/<owner>-<scope>`** | Bug fixes (`fix/elango-*` or `fix/backend-*`) | Branched from `develop`; merged back to `develop` |
| **`docs/<scope>`** | Documentation / ADR / contract updates | Both approve if modifying shared contracts or responsibilities |
| **`hotfix/<scope>`** | Urgent post-launch production fixes | Branched from `main`; merged into **both** `main` and `develop` |

**Branch Examples:**
- `feature/elango-design-system`
- `feature/elango-catalogue-pages`
- `feature/elango-3d-visualiser`
- `feature/backend-supabase-schema`
- `feature/backend-catalogue-apis`
- `feature/backend-whatsapp-endpoint`

> **Current Repo State:** Only `main` exists today (baseline commit `2a5dc90`). Creating `develop` and enabling GitHub branch protection rules happens in Phase 2 (`P2.1`).

---

## 2. Ten Non-Negotiable Collaboration Rules

1. **Neither developer pushes unreviewed work directly to `main`** (or `develop`).
2. **Work independently in scoped feature branches** — keep PRs small and easy to review.
3. **Agree on API and database contracts before integration** (update `docs/API_AND_DATABASE_CONTRACTS.md` and `src/types/` first).
4. **Do not modify the other developer's owned modules** without direct coordination (see [TEAM_RESPONSIBILITIES.md](./TEAM_RESPONSIBILITIES.md#4-directory--file-ownership-matrix)).
5. **Create Pull Requests for every integration** — self-review before requesting peer review.
6. **Run lint, type checks, and relevant tests** before pushing or marking a PR ready.
7. **Resolve merge conflicts carefully** on your own feature branch — never blindly pick "ours"/"theirs" on shared types, migrations, or lockfiles.
8. **Keep documentation updated** in the same PR when architecture, contracts, env vars, or workflows change.
9. **Never commit secrets, `.env.local`, service-role keys, or production credentials.**
10. **Keep `main` deployable at all times.**

---

## 3. Commit Message Conventions

Use [Conventional Commits](https://www.conventionalcommits.org/):

```text
<type>(<scope>): <concise imperative summary>
```

- **Types:** `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `chore`, `ci`
- **Scopes:** `ui`, `home`, `about`, `contact`, `catalogue`, `materials`, `creations`, `testimonials`, `visualiser`, `whatsapp`, `admin`, `api`, `supabase`, `rls`, `storage`, `types`, `perf`, `a11y`, `security`, `ci`, `deps`, `docs`
- **Examples:**
  - `feat(visualiser): load GLB scene dynamically with 2D fallback`
  - `feat(supabase): add material variants table and RLS policies`
  - `feat(api): implement bounded pagination for GET /api/v1/models`
  - `test(rls): verify anon role cannot read draft testimonials`
  - `docs(contracts): add visualiser manifest slot fields`

---

## 4. Pull Request Process & Merge Policy

### PR Checklist (Include in Description)

- [ ] Short summary of *what* changed and *why* (link task ID e.g. `P5.2`).
- [ ] Owned layer confirmed; any shared file (`src/types/`, `package.json`, `next.config.*`, `.env.example`, `docs/`) explicitly called out.
- [ ] Lint, `tsc --noEmit`, relevant Vitest/Playwright/RLS tests, and production build pass locally & in CI.
- [ ] Screenshots / short screen recordings attached for UI, animation, mobile, or 3D changes.
- [ ] Migration / env var / cache revalidation notes included (no real secrets!).
- [ ] No fake production claims, stock photos misrepresented as real work, debug logs, or dead code.

### Review & Merge Rules

- **Cross-review:** Elango reviews backend PRs that affect API contracts/DTOs; Dhakshatha reviews frontend PRs that touch data fetching, auth, env vars, uploads, or security boundaries.
- **Merge preconditions:** Zero unresolved comments, green CI, up to date with `develop`.
- **Merge method** *(confirm in `D1`)*: Recommended **Squash and Merge** for `feature/*` → `develop`; **Merge Commit** + version tag for `develop` → `main`. Delete merged feature branches promptly.

---

## 5. Contract-Change Workflow

When either developer needs to change a shared type, endpoint path, query parameter, enum, or payload field:

1. Discuss directly and confirm impact on both frontend and backend.
2. Open a small `docs/*` or contract commit updating `docs/API_AND_DATABASE_CONTRACTS.md` and `src/types/`.
3. **Both Elango and Dhakshatha approve** the contract PR.
4. Backend implements the new schema/API (maintaining compatibility during transition if needed) and regenerates `src/types/database.types.ts`.
5. Frontend updates its consumer components/mocks against the approved contract.

---

## 6. Conflict Prevention & Resolution

- **Sync daily:** Rebase or merge latest `develop` into active feature branches frequently.
- **Coordinate lockfiles:** Only one developer modifies `package.json`/lockfile at a time; communicate before adding dependencies.
- **Never edit merged SQL migrations:** Always create a new timestamped migration file for schema changes.
- **On conflict:** Notify the other developer if a conflict touches files outside your primary ownership; resolve locally on your feature branch; re-run clean install (if lockfile changed), DB typegen (if migration changed), lint, type-check, tests, and build.

---

## 7. Local Development Workflow & `.env.example` Template

> **Not yet active:** `.env.example` and project scripts will be created in **Phase 2 (`P2.2`)**.

1. Clone `https://github.com/Dhakshatha12/srikumaranfurnandsofas.git` and check out `develop`.
2. Install the agreed Node LTS version and single locked package manager (`D1`), then install dependencies.
3. Copy `.env.example` → `.env.local` (git-ignored) and populate **non-production** values only.
4. Start local Supabase stack (or connect to isolated dev project) and start the Next.js dev server.
5. Create a scoped branch (`feature/elango-*` or `feature/backend-*`), commit incrementally, run checks, and open a PR into `develop`.

### Proposed `.env.example` Reference (No Real Credentials)

```env
# ------------------------------------------------------------------
# Public Browser-Safe Configuration
# ------------------------------------------------------------------
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_SUPABASE_URL=https://<your-dev-project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<your-dev-supabase-anon-key>

# Optional fallback if D8 keeps WhatsApp number in env (digits only, country code, no "+")
NEXT_PUBLIC_WHATSAPP_NUMBER=<country-code-and-number>

# Optional dedicated CDN base URL for 3D GLB/PBR assets
NEXT_PUBLIC_3D_ASSETS_BASE_URL=

# ------------------------------------------------------------------
# Server-Only Secrets (NEVER prefix NEXT_PUBLIC_ or import client-side)
# ------------------------------------------------------------------
SUPABASE_SERVICE_ROLE_KEY=<server-only-service-role-key>
REVALIDATION_SECRET=<random-server-only-secret>
```

**Secret Handling:** Never paste real keys into issues, PR descriptions, chat logs, screenshots, or committed files. If a secret is ever exposed, revoke and rotate it immediately.

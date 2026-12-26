# Git Collaboration Workflow — Sri Kumaran Furn and Sofas

> Full collaboration rules also live in [GIT_COLLABORATION.md](./GIT_COLLABORATION.md). Mandatory "always pull latest `main`" workflow below:

## Standard Sync & Branch Workflow

```bash
# 1. Inspect working tree (preserve uncommitted work — never git reset --hard / git clean -fd!)
git status --short --branch
git remote -v

# 2. Fetch latest remote state
git fetch origin --prune

# 3. Update local main cleanly
git switch main
git pull --ff-only origin main

# 4. Work on individual feature branches (create once; reuse thereafter)
git switch -c feature/elango-frontend   # Elango
git switch -c feature/backend-api       # Dhakshatha

# 5. Rebase active feature work against latest main
git fetch origin
git rebase origin/main

# 6. Verify before pushing
git status
git diff --check
git push -u origin feature/<your-branch-name>
```

## Non-Negotiable Rules
- Never do unfinished implementation directly on `main`.
- Never push into the other developer's branch or force-push shared branches.
- Review shared contract/type changes before merging.
- Never commit `.env`, `.env.local`, `.env.production`, or real credentials.

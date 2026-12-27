# Is the website ready for Vercel?

> **Post-integration update:** This document preserves Elango's `0882d15` pre-integration snapshot. The NestJS 11 backend (`3ef315e`), root `vercel.json`, `supabase/` migrations, `/api/health`, malformed-URL `400` handling, Node `24.x` engine pin, `SUPABASE_PUBLISHABLE_KEY` enforcement, query validation, and GitHub Actions CI (`node-version: 24`) have since been integrated into `main` (PR #6 `94ced35` + follow-up audit fixes). Live Vercel Preview deployment remains blocked pending explicit approval for the first-deployment Production classification. See [deployment.md](./deployment.md) and [README.md](../README.md).

Checked on 26 December 2026 by the frontend owner. The proposed setup itself is in [VERCEL_HANDOVER.md](VERCEL_HANDOVER.md), and the earlier page-by-page audit is in [audit-2026-12](audit-2026-12/README.md).

**Status: CONDITIONALLY READY, issues remain.** The frontend builds, packages and runs correctly. No Vercel preview has been made, so nothing here is proof of how the site behaves on Vercel.

Before a first preview:

1. Dhakshatha reviews and adds `vercel.json`.
2. Someone with the right to do so creates the Vercel project. Vercel treats the first deployment of a new project as **production**, even without `--prod`, so this needs approval from both developers and the owners.
3. Either Supabase is connected, or the preview shows only the frontend's own content (`NEXT_PUBLIC_USE_SAMPLE_DATA=true`). The backend refuses to start in production mode on test data.

Before production, the critical backend fault in section N must also be fixed.

## Found on the live site, 27 December 2026

| Fault | Cause | Status |
| --- | --- | --- |
| No photo appeared on 26 of 27 pages | Vercel does not run Next's picture resizer for a site with several services: `/_next/image` answers 404 | Fixed in the frontend, which now uses ready-made sizes. Shown live after the next deployment |
| Every `/api/...` address answers 500 | The backend stops while starting. The same happens locally in production mode without its settings, so missing settings are the likely cause | Open, for the backend owner. The first line of the function's log on Vercel names the missing setting |

## Where the brief and the repository differ

| The brief expects | The repository has |
| --- | --- |
| A NestJS backend | A plain Node server in TypeScript, `backend/src/server.ts` |
| `vercel.json` in the root | None yet, only the proposal in the handover |
| `supabase/` | `database/` |
| `/api/health` | `/api/v1/health`. `/api/health` answers 404 |
| Login and admin pages | None yet. The frontend has no Supabase client, session or cookie |
| GLB sofa models | Sofas built in code from the chosen sizes, drawn in real 3D |

## A. Architecture

Next.js 16.5.3 App Router, React 19, strict TypeScript and Tailwind 4, all inside `frontend/` with its own `package-lock.json`. There is no custom server, middleware, static export, standalone output or use of the server's disk. No package is missing or unused, and `npm audit` reports no known weakness.

## B. Vercel compatibility

| Check | Result |
| --- | --- |
| Install from the lockfile | Passed |
| Build with no `BACKEND_URL` and no Supabase address | Passed |
| Both services packaged by `vercel build` (CLI 63.1.2) on Linux, with the proposed file | Passed. Next.js and Node were recognised, and both run on Node 24 |
| Node version | **Fixed.** `>=20.9.0` would have moved to each new major version by itself. Now `24.x`, the version tested |

## C. API routing and service binding

- The browser calls only `/api/v1/enquiries`, on the site's own address.
- The server reads `BACKEND_URL` when a page is requested, never while building. A trailing slash is accepted, and each call stops after 8 seconds.
- `BACKEND_URL` appears in no browser file and no page. **Added:** the build now fails if browser code imports the module that reads it (tried on a copy).
- No production code contains a fixed Vercel or backend address. `http://localhost:3000` is used for page addresses only when Vercel's own variables are absent.

## D. Supabase

The frontend uses only the public project address, to show photographs. Sign-in, sessions, protected pages and uploads do not exist yet, so they were **not tested**. Access must be enforced by the backend and the database, not by hiding pages.

**Fixed:** without `NEXT_PUBLIC_SUPABASE_URL`, any page with a stored photograph failed completely. Home, sofas, sofa kinds, creations and the sitemap answered 500. They now load without those photographs, and the server log names the missing setting. (`frontend/src/lib/api/from-api.ts`)

## E. Pages

With both services behind the rules of the proposed `vercel.json`, every internal link was followed in Chromium at desktop and phone size: 28 pages each. No page failed, scrolled sideways or lacked a main heading. Unknown pages answer 404. An enquiry sent from the browser was accepted (201).

## F. 3D

The visualiser draws at both sizes. It loads only when it comes into view, shows a still picture meanwhile, and offers a retry if it fails or a message if the device cannot draw 3D. three.js logs one harmless warning, from the React library that uses it.

## G. Security

No secret is in the browser files, the tracked files or the Git history of `frontend/`. Example settings hold placeholders only. Security headers are sent, and other sites cannot show this one inside a frame.

## H. Performance

Not measured again, because nothing that affects speed changed. Earlier figures are in section 13 of the audit. Every page is made on request, and backend answers are reused for five minutes.

## I. Search and accessibility

Titles, descriptions, sharing pictures, page addresses, sitemap and `robots.txt` are present, and business details are the confirmed ones only. With Vercel's own address variable set to a test name, every checked page, the sitemap and `robots.txt` used it, and none mentioned `localhost`. No screen reader was used.

## J and K. Build and tests

| Check | Result |
| --- | --- |
| Type check, ESLint | Passed |
| Unit tests | 85 of 85 passed |
| Production build and start | Passed |
| Playwright | 257 passed, 0 failed, 1 skipped: the test browser cannot imitate the iPhone notch |
| `vercel dev` | **Does not work**: "No dev server available for service backend (framework: node)" |
| Both services together, without Vercel | Passed, through a small local gateway that applies the same rewrites, on the backend's test data |

Phones were emulated. No physical iPhone or Android phone was used.

## L. Vercel preview

**Not made.** No Vercel project for this site exists in the frontend owner's account, and creating one would start with a production deployment. Deployment also belongs to the infrastructure owner. Not known until then: the real service binding, the backend's listening address, limits, and behaviour with real data.

## M. Changed files

| File | Change |
| --- | --- |
| `frontend/src/lib/api/from-api.ts` and its test | Pages survive a missing Supabase address |
| `frontend/src/lib/api/index.ts` | Server-only guard |
| `frontend/package.json`, `package-lock.json` | Node 24 |
| `frontend/.env.example` | Says when each setting is read, and which is not used yet |
| `frontend/src/content/business.ts`, `about`, `contact`, `layout`, `tests/site.spec.ts` | New address and telephone number |
| `README.md`, `docs/` | This report, and facts that changed |

## N. For Dhakshatha

Nothing in `backend/` or `database/` was changed.

| Severity | Issue | Exact change |
| --- | --- | --- |
| **Critical** | One kind of malformed address stops the backend (`backend/src/routes/router.ts`). The exact request is not written here, because this repository is public | Read the address inside the error handling and answer 400 |
| High | All page requests from the site's server share one limit of 60 a minute, kept separately in each running copy | Exempt the service binding or raise its limit, and keep the count in one place |
| High | `vercel.json` is missing | Review and add the file from the handover |
| Medium | A badly encoded address answers 500 (`router.ts:145` and `:261`) | Catch the decoding error and answer 400 |
| Medium | A new-style Supabase secret key is also sent as `Authorization: Bearer` (`supabaseRest.ts:62`) | Send `sb_secret_` keys only in the `apikey` header |
| Medium | The backend listens on `127.0.0.1` by default (`env.ts:107`) | Confirm on the first preview, or set `HOST` |
| Low | Node version is open-ended, and Vercel warns about it (`backend/package.json`) | `"node": "24.x"` |
| Low | `prisma` and three `@supabase` packages are installed but not used in `backend/src` | Remove them, or record why they are needed |
| Low | No automatic checks run on pull requests | Add the existing test commands to GitHub Actions |

## O. Readiness

**CONDITIONALLY READY, issues remain.** After the three steps at the top, make a preview and work through the checklist at the end of the handover.

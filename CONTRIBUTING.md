# Contributing

## Workflow

1. Take a Jira ticket (`VIPDA-<n>`) and move it to "In Bearbeitung".
2. Branch off `main`: `VIPDA-<n>-short-name`, e.g. `VIPDA-42-superuser-role`.
3. Commit, push and open a pull request against `main`. Move the ticket to "In Überprüfung".
4. A team member who did not write the code reviews it using the checklist below.
5. When all checks are green and the review is approved, squash merge. The branch is deleted automatically. Move the ticket to "Erledigt".

`main` is protected: no direct pushes, no force pushes. Every change goes through a pull request with one approval, resolved review threads and green checks.

## Commit messages and PR titles

We use [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/):

```
<type>(<scope>): <summary>
```

- `scope` is the Jira key if there is a ticket, e.g. `feat(VIPDA-42): add superuser role`. It is optional for work without a ticket.
- `summary` is imperative and lower case, without a trailing period, at most about 72 characters.
- Add `!` after the type for a breaking change, e.g. `feat(VIPDA-42)!: ...`, and explain it in the body.
- The body (optional) explains why, not what.

| Type | Use for |
|---|---|
| `feat` | a new feature for users |
| `fix` | a bug fix for users |
| `docs` | documentation only |
| `style` | formatting, no code change |
| `refactor` | code change that neither fixes a bug nor adds a feature |
| `perf` | performance improvement |
| `test` | adding or fixing tests |
| `build` | build system, dependencies, Docker |
| `ci` | GitHub Actions workflows |
| `chore` | other maintenance, e.g. dependency updates by Dependabot |
| `revert` | reverting an earlier commit |

PRs are squash merged and the PR title becomes the commit message on `main`, so the `pr-title` check enforces this format on PR titles. Commits inside a branch should follow it too.

## Checks on every pull request

| Check | What it does |
|---|---|
| `lint` | ESLint |
| `typecheck` | `npm run typecheck` (app and server separately) |
| `test` | unit tests with coverage (`npm run test:unit:coverage`) |
| `e2e` | Playwright end-to-end tests against PostgreSQL |
| `build` | Docker image build (pushed to GHCR from `main` and same-repo PRs) |
| `container-scan` | Trivy scan of the Docker image; findings appear in the Security tab, new fixable high or critical CVEs block the merge |
| `dependency-review` | blocks new dependencies with known high or critical vulnerabilities |
| `pr-title` | Conventional Commits format of the PR title |
| CodeQL | static security analysis; high or critical alerts block the merge |

Run `npm run lint`, `npm run typecheck` and `npm run test:unit` locally before pushing.

## Code review checklist

The reviewer checks:

- [ ] The change does what the Jira ticket and its acceptance criteria ask, and nothing unrelated.
- [ ] I understand the code and could explain it; open questions are asked as review comments.
- [ ] Names are clear, functions are small, no dead or commented-out code.
- [ ] Permissions are checked on the server for every new or changed API route (abilities in `shared/utils/abilities.ts`).
- [ ] Input is validated with zod at the API boundary; no raw HTML from users without sanitizing.
- [ ] Database changes come with a Prisma migration; existing data still works.
- [ ] New logic has unit tests; changed user flows have or update e2e tests.
- [ ] UI texts are German and consistent with the rest of the app.
- [ ] No secrets, credentials or personal data in code, logs or commits.
- [ ] Documentation (README, API docs) is updated if behavior or setup changed.

The reviewer approves only when every point is fulfilled or explicitly discussed in the PR.

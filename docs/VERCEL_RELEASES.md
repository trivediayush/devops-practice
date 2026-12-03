# Vercel release and recovery

GitHub Actions separates code quality, staging, production promotion, and rollback. This prevents a missing Vercel credential from blocking TypeScript/build validation and keeps production routing behind an explicit review.

## Required GitHub Actions secrets

Add these under **Repository Settings → Secrets and variables → Actions**:

- `VERCEL_TOKEN`: a Vercel access token with deployment access to this project.
- `VERCEL_ORG_ID`: the Vercel team or account ID.
- `VERCEL_PROJECT_ID`: the Vercel project ID.

The IDs are available in the linked project's `.vercel/project.json` after running `vercel link`, or in the Vercel project settings. Never commit the token or `.vercel` credentials.

## Release flow

1. Pull requests and pushes to `master` run `.github/workflows/quality-deploy.yml`, which executes `npm run lint` and `npm run build`.
2. Pushes to `master` also run `.github/workflows/vercel-release.yml`. It stages a production-target deployment with `--skip-domain`, then smoke-tests the homepage and built JavaScript/CSS assets without changing production domains.
3. The staging workflow publishes the candidate URL. Inspect it on desktop and mobile before promoting.
4. Open **GitHub → Actions → Promote Vercel Deployment → Run workflow**, paste the staged deployment URL, and type `PROMOTE`. The job uses the `production` GitHub Environment, so configured required reviewers must approve before it receives production traffic.
5. If the three Vercel secrets are absent, staging is skipped with a warning; the quality gate remains independent and can still pass.

Configure a GitHub Environment named `production` and set **Required reviewers**. Configure branch protection on `master` to require the quality check and pull-request review before merging.

Vercel's Git integration may create preview deployments for pull requests. If it is also configured to auto-assign production domains on every push, it can bypass the promotion gate. Disable automatic production deployment for that Git integration (or configure Vercel Deployment Checks to require the GitHub Actions checks) so the manual promotion workflow remains the only production release path.

## Manual production rollback

1. Open **GitHub → Actions → Roll back Vercel Production → Run workflow**.
2. Enter the full deployment URL (for example, `https://project-hash-team.vercel.app`) or deployment ID for the last known-good production deployment.
3. Type `ROLLBACK` and run the workflow.
4. Verify the production domain, homepage, and key user flows in the Vercel dashboard.

Vercel's `rollback` command disables automatic production alias assignment. After the incident is resolved, promote the intended deployment to restore the normal release flow. Keep the previous deployments in Vercel; do not delete them if they may be needed for recovery.

## Local checks

```bash
npm install
npm run lint
npm run build
```

After deploying a Vercel preview, the smoke test can be run locally:

```bash
DEPLOYMENT_URL=https://your-preview.vercel.app node scripts/smoke-deployment.mjs
```

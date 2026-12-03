# Vercel release and recovery

GitHub Actions runs the quality gate separately from the production release workflow. This keeps application validation independent of Vercel credentials and prevents an unconfigured deployment integration from failing the quality check.

## Required GitHub Actions secrets

Add these under **Repository Settings → Secrets and variables → Actions**:

- `VERCEL_TOKEN`: a Vercel access token with deployment access to this project.
- `VERCEL_ORG_ID`: the Vercel team or account ID.
- `VERCEL_PROJECT_ID`: the Vercel project ID.

The IDs are available in the linked project's `.vercel/project.json` after running `vercel link`, or in the Vercel project settings. Never commit the token or `.vercel` credentials.

## Release flow

- Pull requests run `npm run lint` and `npm run build` through `.github/workflows/quality-deploy.yml`.
- Pushes to `master` run the same quality checks.
- `.github/workflows/vercel-release.yml` stages a production-target deployment with `--skip-domain`, then smoke-tests the homepage and built JavaScript/CSS assets without changing production domains.
- The workflow publishes the candidate URL for visual review. The separate promotion job uses the `production` GitHub Environment, so configured required reviewers must approve after inspecting the candidate and before it receives production traffic.
- If the three Vercel secrets are absent, the release workflow reports that deployment was skipped; the TypeScript/build quality gate remains independent and can still pass.
- A failed build or smoke test stops before promotion, so the existing production domain remains assigned to the previous deployment.

Configure a GitHub Environment named `production` and set **Required reviewers**. Reviewers should open the staged URL on desktop and mobile, inspect the changed screens, then approve or reject the promotion. Configure branch protection on `master` to require the quality check and pull-request review before merging.

Vercel's Git integration may create preview deployments for pull requests. If it is also configured to auto-assign production domains on every push, it can bypass the promotion gate. Disable automatic production deployment for that Git integration (or configure Vercel Deployment Checks to require the GitHub Actions checks) so this workflow remains the only production release path.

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

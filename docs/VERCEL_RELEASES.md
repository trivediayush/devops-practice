# Vercel release and recovery

This repository uses GitHub Actions as the quality gate for Vercel releases.

## Required GitHub Actions secrets

Add these under **Repository Settings → Secrets and variables → Actions**:

- `VERCEL_TOKEN`: a Vercel access token with deployment access to this project.
- `VERCEL_ORG_ID`: the Vercel team or account ID.
- `VERCEL_PROJECT_ID`: the Vercel project ID.

The IDs are available in the linked project's `.vercel/project.json` after running `vercel link`, or in the Vercel project settings. Never commit the token or `.vercel` credentials.

## Release flow

- Pull requests run TypeScript validation and a Vite production build.
- Same-repository pull requests also receive a Vercel Preview deployment when the three secrets are configured. The workflow checks the deployed HTML and every built JavaScript/CSS asset.
- A push to `master` must pass the quality job. GitHub Actions then creates a production-target deployment with `--skip-domain`, smoke-tests it, and only then promotes that exact deployment to production.
- A failed build or smoke test stops before promotion, so the existing production domain remains assigned to the previous deployment.

Configure a GitHub Environment named `production`. Add required reviewers there if production promotions and rollbacks should require human approval.

If Vercel's Git integration is also configured to auto-assign production domains on every push, it can bypass this workflow's promotion gate. Disable automatic production deployment for that Git integration (or configure Vercel Deployment Checks to require the GitHub Actions checks) so this workflow remains the only production release path.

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

After deploying a Vercel preview, the workflow smoke test can be run locally:

```bash
DEPLOYMENT_URL=https://your-preview.vercel.app node scripts/smoke-deployment.mjs
```

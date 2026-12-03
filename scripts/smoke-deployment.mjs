const rawUrl = process.env.DEPLOYMENT_URL;
if (!rawUrl) {
  throw new Error('DEPLOYMENT_URL is required.');
}

const deploymentUrl = new URL(rawUrl);
if (deploymentUrl.protocol !== 'https:' || !deploymentUrl.hostname.endsWith('.vercel.app')) {
  throw new Error('Smoke tests only accept an HTTPS Vercel deployment URL.');
}

const response = await fetch(deploymentUrl, { redirect: 'follow' });
if (!response.ok) {
  throw new Error(`Homepage returned HTTP ${response.status}`);
}

const html = await response.text();
for (const [label, pattern] of [
  ['application root', /<div id="root"><\/div>/],
  ['page title', /<title>DevOps Practice/],
  ['Vite JavaScript bundle', /<script[^>]+src="([^"]+\.js)"/],
]) {
  if (!pattern.test(html)) throw new Error(`Missing expected ${label} in homepage HTML.`);
}

const assetPaths = [
  ...html.matchAll(/(?:src|href)="([^"]+\.(?:js|css))"/g),
].map((match) => match[1]);

if (assetPaths.length === 0) throw new Error('No built JS/CSS assets were referenced.');
for (const assetPath of assetPaths) {
  const assetUrl = new URL(assetPath, deploymentUrl);
  const assetResponse = await fetch(assetUrl);
  if (!assetResponse.ok) {
    throw new Error(`Asset failed: ${assetUrl.pathname} returned HTTP ${assetResponse.status}`);
  }
}

console.log(`Smoke test passed: homepage and ${assetPaths.length} built asset(s) returned successfully.`);

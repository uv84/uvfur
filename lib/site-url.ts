export function getSiteOrigin() {
  const configuredOrigin = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  const deploymentHost =
    process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim() ||
    process.env.VERCEL_URL?.trim();
  const origin =
    configuredOrigin ||
    (deploymentHost ? `https://${deploymentHost}` : "http://localhost:3000");
  const normalizedOrigin = /^https?:\/\//i.test(origin)
    ? origin
    : `https://${origin}`;

  return new URL(normalizedOrigin).origin;
}

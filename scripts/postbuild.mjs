#!/usr/bin/env node
/**
 * Deploy-agnostic static build helper.
 * Generates dist/404.html for GitHub Pages so SPA deep links (e.g. /heroes/roshan)
 * are redirected through index.html (which restores the path with history.replaceState).
 * Leaves dist/ ready for Cloudflare Pages / Vercel as well.
 */
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dist = path.resolve(__dirname, '..', 'dist');

const indexHtml = path.join(dist, 'index.html');
const notFoundHtml = path.join(dist, '404.html');

await fs.access(indexHtml);

// Match Vite's `base`: e.g. `/crystal-legends-wiki/` or `/`.
const rawBase = process.env.VITE_BASE ?? '/';
const base = rawBase.startsWith('/') ? rawBase : `/${rawBase}`;
const normalizedBase = base.endsWith('/') ? base : `${base}/`;

const notFoundPage = `<!doctype html>
<html lang="vi">
  <head>
    <meta charset="utf-8" />
    <meta name="robots" content="noindex" />
    <meta name="referrer" content="no-referrer" />
    <meta name="app-base" content="${normalizedBase.replace(/"/g, '&quot;')}" />
    <meta
      http-equiv="Content-Security-Policy"
      content="default-src 'none'; script-src 'self'; base-uri 'self'"
    />
    <title>Redirecting…</title>
    <script src="${normalizedBase.replace(/"/g, '&quot;')}spa-404.js"></script>
  </head>
  <body></body>
</html>
`;

await fs.writeFile(notFoundHtml, notFoundPage, 'utf8');

// GitHub Pages serves static files with a real 200 for directory index pages.
// Copy the SPA shell into each top-level app route so deep links such as
// /releases return HTTP 200 directly instead of going through 404.html.
const releasesJson = JSON.parse(
  await fs.readFile(path.resolve(__dirname, '..', 'src', 'data', 'releases.json'), 'utf8'),
);
const releaseSlugs = (releasesJson.releases ?? [])
  .map((release) => String(release.slug ?? '').trim())
  .filter(Boolean);

// Every hero is published on its own detail route (e.g. /heroes/morphling or
// /heroes/crimson-mars), so pre-render static shells for those deep links too.
const heroesJson = JSON.parse(
  await fs.readFile(path.resolve(__dirname, '..', 'src', 'data', 'heroes.json'), 'utf8'),
);
const heroSlugs = (heroesJson.heroes ?? [])
  .filter((hero) => hero && typeof hero.slug === 'string' && hero.slug.trim())
  .map((hero) => String(hero.slug ?? '').trim())
  .filter(Boolean);

// Guides hub: pre-render shells for /guides, /guides/<slug> and /codes too.
// The forecast page (/forecast) and its /schedule redirect alias both get a
// static shell alongside /releases so deep links return HTTP 200.
const guidesJson = JSON.parse(
  await fs.readFile(path.resolve(__dirname, '..', 'src', 'data', 'guides.json'), 'utf8'),
);
const guideSlugs = (guidesJson.guides ?? [])
  .filter((guide) => guide && guide.published !== false)
  .map((guide) => String(guide.slug ?? '').trim())
  .filter(Boolean);

const STATIC_ROUTES = [
  'releases',
  ...releaseSlugs.map((slug) => `releases/${slug}`),
  'heroes',
  ...heroSlugs.map((slug) => `heroes/${slug}`),
  // Legacy / community alias for Sorcerer (Warlock) deep links.
  'heroes/warlock',
  'gear',
  'tier-list',
  'tier-list/heroes',
  'tier-list/gear',
  'forecast',
  'schedule',
  'guides',
  'guides/glossary',
  ...guideSlugs.map((slug) => `guides/${slug}`),
  'codes',
  'tools',
];
for (const route of STATIC_ROUTES) {
  const routeDir = path.join(dist, route);
  await fs.mkdir(routeDir, { recursive: true });
  await fs.copyFile(indexHtml, path.join(routeDir, 'index.html'));
}

console.log(
  `postbuild: wrote dist/404.html (base ${normalizedBase}) + ${STATIC_ROUTES.length} static route shells for SPA deep links`,
);

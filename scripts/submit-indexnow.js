/**
 * scripts/submit-indexnow.js
 * Computes content hashes for built HTML pages in public/, compares with docs/url-manifest.json,
 * and submits ONLY newly added or changed canonical URLs to IndexNow (use --dry-run before deployment).
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = path.resolve(__dirname, '..');
const PUBLIC_DIR = path.join(ROOT, 'public');
const MANIFEST_PATH = path.join(ROOT, 'docs', 'url-manifest.json');
const HOST = 'gaoduanjichang.blog';
const KEY = 'gaoduanjichang-2026-indexnow-key';
const KEY_LOCATION = `https://${HOST}/${KEY}.txt`;

function walkHtml(dir, base = '') {
  const results = [];
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    const rel = path.posix.join(base, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkHtml(full, rel));
    } else if (entry.name === 'index.html') {
      const urlPath = rel === 'index.html' ? '/' : '/' + rel.replace(/index\.html$/, '');
      results.push({ urlPath, filePath: full });
    }
  }
  return results;
}

async function main() {
  const isDryRun = process.argv.includes('--dry-run');
  if (!fs.existsSync(PUBLIC_DIR)) {
    console.error('public/ not found. Run `npx hexo generate` first.');
    process.exit(1);
  }

  const prevManifest = fs.existsSync(MANIFEST_PATH)
    ? JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'))
    : {};

  const pages = walkHtml(PUBLIC_DIR);
  const nextManifest = {};
  const changedUrls = [];

  for (const p of pages) {
    if (p.urlPath === '/search/' || p.urlPath.startsWith('/404')) continue;
    const html = fs.readFileSync(p.filePath, 'utf8');
    if (html.includes('name="robots" content="noindex')) continue;
    const hash = crypto.createHash('sha256').update(html).digest('hex');
    const fullUrl = `https://${HOST}${p.urlPath}`;
    nextManifest[fullUrl] = hash;
    if (prevManifest[fullUrl] !== hash) {
      changedUrls.push(fullUrl);
    }
  }

  fs.writeFileSync(MANIFEST_PATH, JSON.stringify(nextManifest, null, 2), 'utf8');
  console.log(`Tracked ${Object.keys(nextManifest).length} indexable URLs; ${changedUrls.length} changed/new.`);

  if (changedUrls.length === 0) {
    console.log('No URL changes to submit.');
    return;
  }

  if (isDryRun) {
    console.log('[DRY RUN] Would submit to IndexNow:', changedUrls.slice(0, 10), changedUrls.length > 10 ? `... (+${changedUrls.length - 10} more)` : '');
    return;
  }

  const payload = {
    host: HOST,
    key: KEY,
    keyLocation: KEY_LOCATION,
    urlList: changedUrls
  };

  const res = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify(payload)
  });
  console.log(`IndexNow HTTP ${res.status} ${res.statusText}`);
}

if (typeof hexo === 'undefined') {
  main().catch(err => {
    console.error(err);
    process.exit(1);
  });
}

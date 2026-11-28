/**
 * scripts/validate-seo.js
 * Validates built HTML in public/ for Bing SEO, Butterfly PRO rules, and zero placeholders.
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const PUBLIC_DIR = path.join(ROOT, 'public');

function walkHtml(dir, list = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkHtml(full, list);
    else if (entry.name.endsWith('.html')) list.push(full);
  }
  return list;
}

function main() {
  if (!fs.existsSync(PUBLIC_DIR)) {
    console.error('public/ not found.');
    process.exit(1);
  }

  const files = walkHtml(PUBLIC_DIR);
  const errors = [];
  const titles = new Map();

  for (const file of files) {
    const rel = path.relative(PUBLIC_DIR, file).replace(/\\/g, '/');
    const html = fs.readFileSync(file, 'utf8');

    // 1. Title check
    const titleMatch = html.match(/<title>([^<]+)<\/title>/i);
    if (!titleMatch) {
      errors.push(`[MISSING TITLE] ${rel}`);
    } else {
      const t = titleMatch[1].trim();
      if (!rel.includes('page/')) {
        if (titles.has(t)) errors.push(`[DUPLICATE TITLE] "${t}" in ${rel} and ${titles.get(t)}`);
        titles.set(t, rel);
      }
    }

    // 2. Description check
    if (!/<meta name="description" content="[^"]+"/i.test(html)) {
      errors.push(`[MISSING DESCRIPTION] ${rel}`);
    }

    // 3. Single H1 check
    const h1Matches = html.match(/<h1\b[^>]*>/gi) || [];
    if (h1Matches.length !== 1) {
      errors.push(`[H1 COUNT=${h1Matches.length}] ${rel}`);
    }

    // 4. Canonical or noindex check
    const isNoindex = /name="robots" content="noindex/i.test(html);
    const hasCanonical = /<link rel="canonical" href="https:\/\/gaoduanjichang\.blog\//i.test(html);
    if (!isNoindex && !hasCanonical) {
      errors.push(`[MISSING CANONICAL] ${rel}`);
    }

    // 5. Forbidden placeholders / href="#" / 2027
    if (/href="#"/i.test(html)) {
      errors.push(`[FORBIDDEN href="#"] ${rel}`);
    }
    if (/lorem ipsum/i.test(html)) {
      errors.push(`[FORBIDDEN Lorem Ipsum] ${rel}`);
    }
    if (/2027/.test(html)) {
      errors.push(`[FORBIDDEN YEAR 2027] ${rel}`);
    }
  }

  // Check robots.txt, sitemap.xml, search.json, indexnow key
  for (const reqFile of ['robots.txt', 'sitemap.xml', 'search.json', '404.html', 'gaoduanjichang-2026-indexnow-key.txt']) {
    if (!fs.existsSync(path.join(PUBLIC_DIR, reqFile))) {
      errors.push(`[MISSING OUTPUT FILE] ${reqFile}`);
    }
  }

  // Verify sitemap does not include /search/ or 404
  const sitemapPath = path.join(PUBLIC_DIR, 'sitemap.xml');
  if (fs.existsSync(sitemapPath)) {
    const sm = fs.readFileSync(sitemapPath, 'utf8');
    if (sm.includes('/search/') || sm.includes('404')) {
      errors.push('[SITEMAP LEAK] sitemap.xml contains /search/ or 404');
    }
  }

  console.log(`SEO Validation scanned ${files.length} HTML files.`);
  if (errors.length > 0) {
    console.error(`Found ${errors.length} SEO issues:`);
    errors.forEach(e => console.error(' -', e));
    process.exit(1);
  }
  console.log('ALL SEO CHECKS PASSED!');
}

if (typeof hexo === 'undefined') {
  main();
}

/**
 * scripts/check-links.js
 * Checks all internal <a href="/..."> links across public/*.html to ensure zero broken internal links.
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

function resolveTarget(href) {
  const clean = href.split('#')[0].split('?')[0];
  if (!clean || clean === '/') return fs.existsSync(path.join(PUBLIC_DIR, 'index.html'));
  const rel = clean.replace(/^\//, '');
  const asFile = path.join(PUBLIC_DIR, rel);
  const asDir = path.join(PUBLIC_DIR, rel, 'index.html');
  return fs.existsSync(asFile) || fs.existsSync(asDir);
}

function main() {
  const files = walkHtml(PUBLIC_DIR);
  const broken = [];
  let checkedLinks = 0;

  for (const file of files) {
    const rel = path.relative(PUBLIC_DIR, file).replace(/\\/g, '/');
    const html = fs.readFileSync(file, 'utf8');
    const regex = /<a\s+[^>]*href="(\/[^"]*)"/gi;
    let m;
    while ((m = regex.exec(html)) !== null) {
      const href = m[1];
      checkedLinks++;
      if (!resolveTarget(href)) {
        broken.push(`${rel} -> ${href}`);
      }
    }
  }

  console.log(`Checked ${checkedLinks} internal links across ${files.length} HTML files.`);
  if (broken.length > 0) {
    console.error(`Found ${broken.length} broken internal links:`);
    broken.slice(0, 30).forEach(b => console.error(' -', b));
    process.exit(1);
  }
  console.log('ZERO BROKEN INTERNAL LINKS!');
}

if (typeof hexo === 'undefined') {
  main();
}

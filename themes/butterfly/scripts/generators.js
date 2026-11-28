'use strict';

const fs = require('fs');
const path = require('path');

// Helper: load airports.json
function loadAirportsData(hexo) {
  const filePath = path.join(hexo.source_dir, '_data', 'airports.json');
  if (!fs.existsSync(filePath)) return { brands: [], totalBrands: 0, totalPlans: 0, generatedAt: '2026-11-27' };
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch (e) {
    return { brands: [], totalBrands: 0, totalPlans: 0, generatedAt: '2026-11-27' };
  }
}

// Helper: extract H2/H3 TOC from rendered HTML
hexo.extend.helper.register('butterfly_toc', function (html) {
  if (!html) return [];
  const items = [];
  const regex = /<h([23])[^>]*id="([^"]*)"[^>]*>(.*?)<\/h\1>/gi;
  let match;
  while ((match = regex.exec(html)) !== null) {
    const level = parseInt(match[1], 10);
    const id = match[2];
    const text = match[3].replace(/<[^>]+>/g, '').trim();
    if (id && text) {
      items.push({ level, id, text });
    }
  }
  return items;
});

// Helper: wrap <table> in <div class="table-wrap"> for mobile horizontal scroll
hexo.extend.helper.register('wrap_tables', function (html) {
  if (!html) return '';
  return html.replace(/<table([\s\S]*?)<\/table>/gi, '<div class="table-wrap"><table$1</table></div>');
});

// Helper: get airports data
hexo.extend.helper.register('get_airports', function () {
  return loadAirportsData(hexo);
});

// Helper: render markdown snippet safely using hexo.render
hexo.extend.helper.register('render_md', function (text) {
  if (!text) return '';
  const html = hexo.render.renderSync({ text: String(text), engine: 'markdown' });
  return html.replace(/<table([\s\S]*?)<\/table>/gi, '<div class="table-wrap"><table$1</table></div>');
});

// Helper: get featured posts in configured order
hexo.extend.helper.register('get_featured_posts', function (site) {
  const themeCfg = hexo.theme.config || {};
  const slugs = themeCfg.featured_articles || [];
  const allPosts = site.posts.sort('-date').toArray();
  const bySlug = new Map();
  for (const p of allPosts) {
    const s = p.slug || path.basename(p.source, '.md');
    bySlug.set(s, p);
  }
  const featured = [];
  for (const s of slugs) {
    if (bySlug.has(s)) featured.push(bySlug.get(s));
  }
  return featured.length ? featured : allPosts.slice(0, 7);
});

// Helper: get 2-4 related posts by category/tags
hexo.extend.helper.register('get_related_posts', function (post, site) {
  const allPosts = site.posts.sort('-date').toArray();
  const currentCats = new Set((post.categories ? post.categories.toArray() : []).map(c => c.name));
  const currentTags = new Set((post.tags ? post.tags.toArray() : []).map(t => t.name));

  const scored = [];
  for (const candidate of allPosts) {
    if (candidate.path === post.path) continue;
    let score = 0;
    const cats = candidate.categories ? candidate.categories.toArray() : [];
    const tags = candidate.tags ? candidate.tags.toArray() : [];
    for (const c of cats) if (currentCats.has(c.name)) score += 3;
    for (const t of tags) if (currentTags.has(t.name)) score += 1;
    if (score > 0) scored.push({ post: candidate, score });
  }
  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, 4).map(s => s.post);
});

// Helper: clean plain text excerpt
hexo.extend.helper.register('clean_excerpt', function (post, len = 130) {
  if (post.description) return post.description;
  const raw = (post.excerpt || post.content || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  return raw.length > len ? raw.slice(0, len) + '…' : raw;
});

// Generator 1: Airport Brand Detail Pages (/airports/:slug/)
hexo.extend.generator.register('airport_details', function () {
  const data = loadAirportsData(hexo);
  return (data.brands || []).map(brand => ({
    path: `airports/${brand.slug}/index.html`,
    layout: ['airport-detail', 'page'],
    data: {
      title: `${brand.name}（${brand.enName}）套餐价格、线路架构与资料研究`,
      description: `${brand.name}公开资料研究档案：整理${brand.planCount}条历史套餐价格、线路协议、节点地区、流媒体与AI使用注意事项及推广披露。`,
      brand,
      airportsData: data,
      permalink: `https://gaoduanjichang.blog/airports/${brand.slug}/`
    }
  }));
});

// Generator 2: All Articles Paginated Index (/articles/ and /articles/page/N/)
hexo.extend.generator.register('articles_archive', function (locals) {
  const posts = locals.posts.sort('-date');
  const perPage = 12;
  const totalPages = Math.max(1, Math.ceil(posts.length / perPage));
  const routes = [];

  for (let i = 1; i <= totalPages; i++) {
    const start = (i - 1) * perPage;
    const slice = posts.slice(start, start + perPage);
    routes.push({
      path: i === 1 ? 'articles/index.html' : `articles/page/${i}/index.html`,
      layout: ['articles', 'page'],
      data: {
        title: i === 1 ? '全部技术文章与专题研究' : `全部技术文章 - 第 ${i} 页`,
        description: '高端机场全部原创技术文章索引，涵盖IEPL/IPLC专线、晚高峰稳定性、流媒体4K、AI办公与长期使用选购指南。',
        posts: slice,
        allPosts: posts,
        current: i,
        total: totalPages,
        base: '/articles/',
        prev_link: i > 1 ? (i === 2 ? '/articles/' : `/articles/page/${i - 1}/`) : '',
        next_link: i < totalPages ? `/articles/page/${i + 1}/` : ''
      }
    });
  }
  return routes;
});

// Generator 3: Chinese & English Search Index (/search.json)
hexo.extend.generator.register('search_json', function (locals) {
  const airportsData = loadAirportsData(hexo);
  const items = [];

  locals.posts.sort('-date').forEach(post => {
    const plain = (post.content || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    const cats = post.categories ? post.categories.toArray().map(c => c.name) : [];
    const tags = post.tags ? post.tags.toArray().map(t => t.name) : [];
    items.push({
      type: 'article',
      title: post.title,
      url: '/' + post.path.replace(/index\.html$/, ''),
      date: post.date ? post.date.format('YYYY-MM-DD') : '',
      categories: cats,
      tags,
      keywords: Array.isArray(post.keywords) ? post.keywords.join(' ') : (post.keywords || ''),
      excerpt: post.description || plain.slice(0, 160),
      content: plain.slice(0, 1800)
    });
  });

  (airportsData.brands || []).forEach(brand => {
    const planText = (brand.plans || []).map(p => `${p.name} ${p.price} ${p.cycle} ${p.traffic}`).join(' | ');
    items.push({
      type: 'brand',
      title: `${brand.name}（${brand.enName}）`,
      url: brand.url,
      date: brand.verificationDate,
      categories: ['机场品牌资料库'],
      tags: [brand.name, brand.enName, '机场品牌'],
      keywords: `${brand.name} ${brand.enName} ${brand.protocols} ${brand.architecture}`,
      excerpt: brand.summary,
      content: `${brand.positioning} ${brand.architecture} ${brand.nodes} ${planText}`
    });
  });

  return {
    path: 'search.json',
    data: JSON.stringify(items)
  };
});

// Generator 4: Clean Sitemap.xml (Indexable 200 canonical URLs only)
hexo.extend.generator.register('custom_sitemap', function (locals) {
  const siteUrl = 'https://gaoduanjichang.blog';
  const airportsData = loadAirportsData(hexo);
  const urls = new Map();

  function addUrl(relPath, lastmod, priority = '0.7') {
    const clean = relPath.startsWith('/') ? relPath : '/' + relPath;
    if (!urls.has(clean)) {
      urls.set(clean, { loc: siteUrl + clean, lastmod: lastmod || '2026-11-27', priority });
    }
  }

  addUrl('/', '2026-11-27', '1.0');
  addUrl('/recommend/', '2026-11-27', '0.9');
  addUrl('/tutorials/', '2026-11-27', '0.9');
  addUrl('/articles/', '2026-11-27', '0.8');
  addUrl('/airports/', '2026-11-27', '0.9');
  addUrl('/categories/', '2026-11-27', '0.7');
  addUrl('/archives/', '2026-11-27', '0.6');
  addUrl('/about/', '2026-11-27', '0.5');
  addUrl('/contact/', '2026-11-27', '0.4');
  addUrl('/disclosure/', '2026-11-27', '0.4');
  addUrl('/privacy/', '2026-11-27', '0.4');
  addUrl('/methodology/', '2026-11-27', '0.6');
  addUrl('/sitemap/', '2026-11-27', '0.4');

  // Published posts
  locals.posts.sort('-date').forEach(post => {
    const u = '/' + post.path.replace(/index\.html$/, '');
    const lm = (post.updated || post.date) ? (post.updated || post.date).format('YYYY-MM-DD') : '2026-11-27';
    addUrl(u, lm, '0.8');
  });

  // 18 Brand pages
  (airportsData.brands || []).forEach(brand => {
    addUrl(brand.url, brand.verificationDate || '2026-11-27', '0.8');
  });

  // Non-empty categories
  locals.categories.forEach(cat => {
    if (cat.length > 0) {
      addUrl('/' + cat.path.replace(/index\.html$/, ''), '2026-11-27', '0.7');
    }
  });

  // Non-thin tags (>= 2 posts)
  locals.tags.forEach(tag => {
    if (tag.length >= 2) {
      addUrl('/' + tag.path.replace(/index\.html$/, ''), '2026-11-27', '0.5');
    }
  });

  const xmlRows = Array.from(urls.values()).map(item =>
    `  <url>\n    <loc>${item.loc}</loc>\n    <lastmod>${item.lastmod}</lastmod>\n    <priority>${item.priority}</priority>\n  </url>`
  ).join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${xmlRows}\n</urlset>\n`;

  return {
    path: 'sitemap.xml',
    data: xml
  };
});

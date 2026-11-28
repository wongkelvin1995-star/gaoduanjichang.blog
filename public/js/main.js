(function () {
  'use strict';

  // Mobile Menu Toggle
  const menuBtn = document.getElementById('mobile-menu-btn');
  const mobileDrawer = document.getElementById('mobile-drawer');
  if (menuBtn && mobileDrawer) {
    menuBtn.addEventListener('click', function () {
      const expanded = menuBtn.getAttribute('aria-expanded') === 'true';
      menuBtn.setAttribute('aria-expanded', String(!expanded));
      mobileDrawer.classList.toggle('open');
    });
  }

  // Back to Top
  const backTopBtn = document.getElementById('back-to-top');
  if (backTopBtn) {
    window.addEventListener('scroll', function () {
      if (window.scrollY > 360) {
        backTopBtn.classList.add('visible');
      } else {
        backTopBtn.classList.remove('visible');
      }
    }, { passive: true });

    backTopBtn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // Mobile TOC Toggle
  const tocToggle = document.getElementById('mobile-toc-toggle');
  const mobileTocList = document.getElementById('mobile-toc-list');
  if (tocToggle && mobileTocList) {
    tocToggle.addEventListener('click', function () {
      const hidden = mobileTocList.style.display === 'none' || !mobileTocList.style.display;
      mobileTocList.style.display = hidden ? 'block' : 'none';
      tocToggle.setAttribute('aria-expanded', String(hidden));
    });
  }

  // Copy Article URL
  const copyBtn = document.getElementById('copy-link-btn');
  if (copyBtn) {
    copyBtn.addEventListener('click', function () {
      const url = window.location.href;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(function () {
          const orig = copyBtn.textContent;
          copyBtn.textContent = '已复制链接';
          setTimeout(function () { copyBtn.textContent = orig; }, 2000);
        });
      }
    });
  }

  // Header & Sidebar Search Forms -> /search/?q=...
  document.querySelectorAll('.js-search-form').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      const input = form.querySelector('input[type="search"], input[type="text"]');
      const q = input ? input.value.trim() : '';
      window.location.href = '/search/' + (q ? '?q=' + encodeURIComponent(q) : '');
    });
  });

  // Keyboard shortcut '/' to focus search
  document.addEventListener('keydown', function (e) {
    if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) {
      const pageSearch = document.getElementById('page-search-input');
      const headerSearch = document.getElementById('header-search-input');
      const target = pageSearch || headerSearch;
      if (target) {
        e.preventDefault();
        target.focus();
      }
    }
  });

  // Full Chinese & English Search on /search/
  const searchInput = document.getElementById('page-search-input');
  const resultsContainer = document.getElementById('search-results');
  const statsEl = document.getElementById('search-stats');
  const suggestBox = document.getElementById('search-suggestions');

  if (searchInput && resultsContainer) {
    let searchIndex = [];
    let activeIdx = -1;

    function escapeHtml(str) {
      return String(str).replace(/[&<>"']/g, function (s) {
        return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[s];
      });
    }

    function highlightText(text, terms) {
      let out = escapeHtml(text);
      terms.forEach(function (term) {
        if (!term) return;
        const safe = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        out = out.replace(new RegExp('(' + safe + ')', 'gi'), '<mark class="search-hl">$1</mark>');
      });
      return out;
    }

    function scoreItem(item, query, terms) {
      const title = (item.title || '').toLowerCase();
      const kw = (item.keywords || '').toLowerCase();
      const cats = (item.categories || []).join(' ').toLowerCase();
      const tags = (item.tags || []).join(' ').toLowerCase();
      const excerpt = (item.excerpt || '').toLowerCase();
      const content = (item.content || '').toLowerCase();
      const q = query.toLowerCase();

      let score = 0;
      if (title === q) score += 100;
      if (title.includes(q)) score += 50;
      if (kw.includes(q)) score += 35;
      if (tags.includes(q) || cats.includes(q)) score += 25;
      if (excerpt.includes(q)) score += 15;
      if (content.includes(q)) score += 8;

      // Multi-term matching
      let termHits = 0;
      terms.forEach(function (t) {
        if (title.includes(t)) { score += 20; termHits++; }
        else if (kw.includes(t) || tags.includes(t)) { score += 12; termHits++; }
        else if (content.includes(t) || excerpt.includes(t)) { score += 5; termHits++; }
      });

      if (terms.length > 1 && termHits === terms.length) score += 25;
      return score;
    }

    function renderResults(query) {
      const q = query.trim();
      activeIdx = -1;

      if (!q) {
        if (statsEl) statsEl.textContent = '请输入关键词开始检索（支持中文、英文品牌名、线路术语及套餐信息）。';
        resultsContainer.innerHTML = '';
        if (suggestBox) suggestBox.style.display = 'block';
        return;
      }

      if (suggestBox) suggestBox.style.display = 'none';
      const terms = q.toLowerCase().split(/\s+/).filter(Boolean);

      const matched = searchIndex
        .map(function (item) { return { item: item, score: scoreItem(item, q, terms) }; })
        .filter(function (entry) { return entry.score > 0; })
        .sort(function (a, b) { return b.score - a.score; });

      if (statsEl) {
        statsEl.textContent = '共找到 ' + matched.length + ' 条与 “' + q + '” 相关的结果';
      }

      if (matched.length === 0) {
        resultsContainer.innerHTML =
          '<div class="panel-card" style="margin-top:12px;">' +
          '<h3 style="margin-top:0;">未找到完全匹配的内容</h3>' +
          '<p>建议尝试更简短的关键词，例如：<code>IEPL</code>、<code>IPLC</code>、<code>灵动云</code>、<code>晚高峰</code>、<code>Netflix</code>、<code>ChatGPT</code>。</p>' +
          '<p><a href="/airports/">浏览全部 18 家机场品牌资料库 →</a> | <a href="/articles/">查看全部原创技术文章 →</a></p>' +
          '</div>';
        return;
      }

      resultsContainer.innerHTML = matched.slice(0, 40).map(function (entry, idx) {
        const it = entry.item;
        const badge = it.type === 'brand' ? '品牌档案' : '技术文章';
        const snippet = it.excerpt || (it.content || '').slice(0, 140);
        return (
          '<article class="panel-card search-result-item" data-idx="' + idx + '" style="margin-bottom:12px;">' +
          '<div style="display:flex;align-items:center;gap:8px;margin-bottom:6px;">' +
          '<span class="badge">' + badge + '</span>' +
          '<span style="font-size:0.82rem;color:var(--text-muted);">' + escapeHtml(it.date || '') + '</span>' +
          '</div>' +
          '<h3 style="margin:0 0 6px;font-size:1.08rem;"><a href="' + escapeHtml(it.url) + '">' + highlightText(it.title, terms) + '</a></h3>' +
          '<p style="margin:0;font-size:0.9rem;color:var(--text-secondary);">' + highlightText(snippet, terms) + '</p>' +
          '</article>'
        );
      }).join('');
    }

    fetch('/search.json')
      .then(function (r) { return r.json(); })
      .then(function (data) {
        searchIndex = Array.isArray(data) ? data : [];
        const params = new URLSearchParams(window.location.search);
        const initQ = params.get('q') || '';
        if (initQ) {
          searchInput.value = initQ;
        }
        renderResults(initQ);
      })
      .catch(function () {
        if (statsEl) statsEl.textContent = '搜索索引加载失败，请刷新重试。';
      });

    searchInput.addEventListener('input', function () {
      renderResults(searchInput.value);
    });

    // Keyboard navigation in search results
    searchInput.addEventListener('keydown', function (e) {
      const cards = resultsContainer.querySelectorAll('.search-result-item');
      if (!cards.length) return;
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        activeIdx = Math.min(activeIdx + 1, cards.length - 1);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        activeIdx = Math.max(activeIdx - 1, 0);
      } else if (e.key === 'Enter' && activeIdx >= 0) {
        e.preventDefault();
        const link = cards[activeIdx].querySelector('a');
        if (link) window.location.href = link.href;
        return;
      } else {
        return;
      }
      cards.forEach(function (c, i) {
        c.style.borderColor = i === activeIdx ? 'var(--accent)' : 'var(--border)';
      });
      cards[activeIdx].scrollIntoView({ block: 'nearest' });
    });

    // Quick suggestion pills
    document.querySelectorAll('.js-quick-search').forEach(function (btn) {
      btn.addEventListener('click', function () {
        searchInput.value = btn.getAttribute('data-q') || '';
        renderResults(searchInput.value);
        searchInput.focus();
      });
    });
  }
})();


(function () {
  // Interactive Comparison Table on Homepage
  const table = document.getElementById('compare-table');
  if (!table) return;

  const tbody = table.querySelector('tbody');
  const searchEl = document.getElementById('compare-search');
  const routeEl = document.getElementById('compare-route-filter');
  const sortEl = document.getElementById('compare-sort');
  const countEl = document.getElementById('compare-visible-count');
  const rows = Array.from(tbody.querySelectorAll('tr'));

  function updateTable() {
    const q = (searchEl ? searchEl.value : '').trim().toLowerCase();
    const routeFilter = routeEl ? routeEl.value : 'all';
    const sortMode = sortEl ? sortEl.value : 'order-asc';

    const filtered = rows.filter(function (row) {
      const name = (row.getAttribute('data-name') || '').toLowerCase();
      const routeCat = row.getAttribute('data-route-cat') || '';
      const routeText = (row.getAttribute('data-route') || '').toLowerCase();

      const matchQ = !q || name.includes(q) || routeText.includes(q);
      let matchRoute = true;
      if (routeFilter === 'dedicated') {
        matchRoute = /IEPL|IPLC/i.test(routeCat) || /IEPL|IPLC/i.test(routeText);
      } else if (routeFilter !== 'all') {
        matchRoute = routeCat === routeFilter;
      }
      return matchQ && matchRoute;
    });

    filtered.sort(function (a, b) {
      if (sortMode === 'price-asc') {
        return parseFloat(a.getAttribute('data-price') || '9999') - parseFloat(b.getAttribute('data-price') || '9999');
      }
      if (sortMode === 'price-desc') {
        return parseFloat(b.getAttribute('data-price') || '0') - parseFloat(a.getAttribute('data-price') || '0');
      }
      if (sortMode === 'traffic-asc') {
        return parseFloat(a.getAttribute('data-traffic') || '0') - parseFloat(b.getAttribute('data-traffic') || '0');
      }
      if (sortMode === 'traffic-desc') {
        return parseFloat(b.getAttribute('data-traffic') || '0') - parseFloat(a.getAttribute('data-traffic') || '0');
      }
      return parseInt(a.getAttribute('data-order') || '0', 10) - parseInt(b.getAttribute('data-order') || '0', 10);
    });

    tbody.innerHTML = '';
    filtered.forEach(function (row, idx) {
      const numCell = row.querySelector('.js-row-num');
      if (numCell) numCell.textContent = String(idx + 1);
      tbody.appendChild(row);
    });

    if (countEl) {
      countEl.textContent = '当前显示 ' + filtered.length + ' / ' + rows.length + ' 家品牌';
    }
  }

  if (searchEl) searchEl.addEventListener('input', updateTable);
  if (routeEl) routeEl.addEventListener('change', updateTable);
  if (sortEl) sortEl.addEventListener('change', updateTable);

  // Copy Promo Code buttons
  table.addEventListener('click', function (e) {
    const btn = e.target.closest('.js-copy-promo');
    if (!btn) return;
    const code = btn.getAttribute('data-code') || '';
    if (!code) return;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(code).then(function () {
        const orig = btn.textContent;
        btn.textContent = '已复制';
        setTimeout(function () { btn.textContent = orig; }, 1600);
      });
    }
  });
})();

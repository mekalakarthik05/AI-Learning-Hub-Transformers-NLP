// search.js — AI Learning Hub
// Client-side fuzzy search across topics and glossary
// ES6 module

import { fetchJSON, dataPath, debounce, highlightMatch, truncate, domainBadgeClass, difficultyBadgeClass } from './utils.js';

// ── In-memory search index ────────────────────────────────────
let index = null;
let isIndexLoading = false;

async function buildIndex() {
  if (index) return index;
  if (isIndexLoading) return null;
  isIndexLoading = true;

  const [topicsData, glossaryData] = await Promise.all([
    fetchJSON(dataPath('topics.json')),
    fetchJSON(dataPath('glossary.json')),
  ]);

  index = [];

  if (topicsData?.topics) {
    topicsData.topics.forEach(t => {
      index.push({
        type:       'lesson',
        id:         t.id,
        title:      t.title,
        desc:       t.description,
        domain:     t.domain,
        domainLabel:t.domainLabel,
        difficulty: t.difficulty,
        url:        t.lesson_url,
        tags:       (t.tags || []).join(' '),
      });
    });
  }

  if (glossaryData?.terms) {
    glossaryData.terms.forEach(term => {
      index.push({
        type:   'glossary',
        id:     term.term,
        title:  term.term,
        desc:   term.definition,
        domain: term.domain,
        url:    `glossary.html#${term.term.toLowerCase().replace(/\s+/g, '-')}`,
        tags:   (term.related || []).join(' '),
      });
    });
  }

  isIndexLoading = false;
  return index;
}

// ── Fuzzy score: higher = better match ───────────────────────
function score(item, query) {
  const q = query.toLowerCase();
  const title  = item.title.toLowerCase();
  const desc   = (item.desc || '').toLowerCase();
  const tags   = (item.tags || '').toLowerCase();

  let s = 0;
  if (title === q)                  s += 100;
  if (title.startsWith(q))         s += 60;
  if (title.includes(q))           s += 40;
  if (desc.includes(q))            s += 15;
  if (tags.includes(q))            s += 10;

  // Bonus for each word match
  const words = q.split(/\s+/).filter(Boolean);
  words.forEach(w => {
    if (title.includes(w))  s += 8;
    if (desc.includes(w))   s += 3;
    if (tags.includes(w))   s += 2;
  });

  return s;
}

// ── Run search ────────────────────────────────────────────────
async function runSearch(query) {
  const idx = await buildIndex();
  if (!idx || !query.trim()) return [];

  const q = query.trim();
  return idx
    .map(item => ({ ...item, _score: score(item, q) }))
    .filter(item => item._score > 0)
    .sort((a, b) => b._score - a._score)
    .slice(0, 12);
}

// ── Render results list ───────────────────────────────────────
function renderResults(results, query, container) {
  if (!results.length) {
    container.innerHTML = `
      <div class="search-empty">
        <div style="font-size:2rem;margin-bottom:8px;">🔍</div>
        No results for "<strong>${query}</strong>"
      </div>`;
    return;
  }

  const depth = (window.location.pathname.match(/\//g) || []).length;
  const prefix = depth > 2 ? '../../' : depth > 1 ? '../' : '';

  const html = results.map((item, i) => {
    const typeIcon  = item.type === 'lesson' ? '📖' : '📝';
    const titleHL   = highlightMatch(item.title, query);
    const descHL    = highlightMatch(truncate(item.desc, 100), query);
    const domainBadge = item.domain
      ? `<span class="${domainBadgeClass(item.domain)}">${item.domainLabel || item.domain}</span>`
      : '';
    const typeBadge = `<span class="badge ${item.type === 'lesson' ? 'badge--ml' : 'badge--paper'}" style="font-size:10px;">${item.type === 'lesson' ? 'Lesson' : 'Glossary'}</span>`;

    return `
      <a
        href="${prefix}${item.url}"
        class="search-result"
        role="option"
        aria-selected="${i === 0 ? 'true' : 'false'}"
        data-result-index="${i}"
      >
        <span style="font-size:1.2rem;flex-shrink:0;">${typeIcon}</span>
        <span style="flex:1;min-width:0;">
          <div class="search-result__title">${titleHL}</div>
          <div class="search-result__desc">${descHL}</div>
          <div style="display:flex;gap:6px;margin-top:6px;flex-wrap:wrap;">
            ${domainBadge}${typeBadge}
          </div>
        </span>
      </a>
    `;
  }).join('');

  container.innerHTML = html;
}

// ── Keyboard nav within results ───────────────────────────────
let currentIndex = -1;

function navigateResults(direction, container) {
  const items = Array.from(container.querySelectorAll('.search-result'));
  if (!items.length) return;

  items[currentIndex]?.classList.remove('is-active');
  items[currentIndex]?.setAttribute('aria-selected', 'false');

  currentIndex = Math.max(0, Math.min(items.length - 1, currentIndex + direction));

  items[currentIndex]?.classList.add('is-active');
  items[currentIndex]?.setAttribute('aria-selected', 'true');
  items[currentIndex]?.scrollIntoView({ block: 'nearest' });
}

function activateResult(container) {
  const active = container.querySelector('.search-result.is-active, .search-result:first-child');
  if (active) active.click();
}

// ── Initialize ────────────────────────────────────────────────
export function initSearch() {
  const modal    = document.getElementById('search-modal');
  const backdrop = document.getElementById('search-backdrop');
  const input    = document.getElementById('search-input');
  const results  = document.getElementById('search-results');
  const openBtns = document.querySelectorAll('[data-search-open]');
  const closeBtn = document.getElementById('search-close');

  if (!modal || !input) return;

  function openModal() {
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    input.value = '';
    results.innerHTML = '';
    currentIndex = -1;
    setTimeout(() => input.focus(), 50);
    // Pre-load index
    buildIndex();
  }

  function closeModal() {
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    input.value = '';
    results.innerHTML = '';
    currentIndex = -1;
  }

  // Open triggers
  const searchToggle = document.getElementById('search-toggle');
  if (searchToggle) searchToggle.addEventListener('click', openModal);
  openBtns.forEach(btn => btn.addEventListener('click', openModal));
  backdrop?.addEventListener('click', closeModal);
  closeBtn?.addEventListener('click', closeModal);

  // Keyboard shortcut: Ctrl+K or /
  document.addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
      e.preventDefault();
      openModal();
    }
    if (e.key === 'Escape' && modal.classList.contains('is-open')) {
      closeModal();
    }
  });

  // Input handler (debounced)
  const doSearch = debounce(async () => {
    const q = input.value.trim();
    if (!q) { results.innerHTML = ''; currentIndex = -1; return; }
    results.innerHTML = `<div class="search-empty"><div class="spinner"></div></div>`;
    const hits = await runSearch(q);
    currentIndex = -1;
    renderResults(hits, q, results);
  }, 150);

  input.addEventListener('input', doSearch);

  // Arrow key navigation
  input.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown') { e.preventDefault(); navigateResults(1, results); }
    if (e.key === 'ArrowUp')   { e.preventDefault(); navigateResults(-1, results); }
    if (e.key === 'Enter')     { e.preventDefault(); activateResult(results); }
  });
}

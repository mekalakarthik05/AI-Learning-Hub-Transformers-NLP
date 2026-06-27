// main.js — AI Learning Hub
// Application entry point — orchestrates all modules by page type
// ES6 module

import { initTheme }      from './theme.js';
import { initNavigation } from './navigation.js';
import { initToC }        from './toc.js';
import { initSearch }     from './search.js';
import { initProgress }   from './progress.js';
import { initQuiz }       from './quiz.js';
import { getPageId, copyToClipboard, showToast } from './utils.js';

// ── Scroll Reveal (Intersection Observer) ─────────────────────
function initScrollReveal() {
  const revealEls = document.querySelectorAll('.reveal');
  if (!revealEls.length) return;

  const observer = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1, rootMargin: '0px 0px -60px 0px' }
  );

  revealEls.forEach(el => observer.observe(el));
}

// ── Code Block Copy Buttons ───────────────────────────────────
function initCodeCopy() {
  document.querySelectorAll('.code-block__copy').forEach(btn => {
    btn.addEventListener('click', async () => {
      const block = btn.closest('.code-block');
      const code  = block?.querySelector('code');
      if (!code) return;

      const success = await copyToClipboard(code.textContent);
      if (success) {
        btn.classList.add('is-copied');
        btn.textContent = '✓ Copied';
        showToast('Code copied!', 'success', 2000);
        setTimeout(() => {
          btn.classList.remove('is-copied');
          btn.textContent = 'Copy';
        }, 2000);
      }
    });
  });
}

// ── Glossary Page ─────────────────────────────────────────────
async function initGlossary() {
  const { fetchJSON, dataPath, debounce } = await import('./utils.js');
  const container = document.getElementById('glossary-list');
  const searchInput = document.getElementById('glossary-search');
  const alphaFilter = document.getElementById('alpha-filter');

  if (!container) return;

  const data = await fetchJSON(dataPath('glossary.json'));
  if (!data?.terms) return;

  let activeFilter = 'All';
  let searchQuery  = '';

  function render() {
    const q = searchQuery.toLowerCase();
    let filtered = data.terms;

    if (activeFilter !== 'All') {
      filtered = filtered.filter(t => t.first_letter === activeFilter);
    }
    if (q) {
      filtered = filtered.filter(t =>
        t.term.toLowerCase().includes(q) ||
        t.definition.toLowerCase().includes(q)
      );
    }

    filtered.sort((a, b) => a.term.localeCompare(b.term));

    if (!filtered.length) {
      container.innerHTML = `<div class="empty-state"><div class="empty-state__icon">📭</div><p class="empty-state__title">No terms found</p></div>`;
      return;
    }

    container.innerHTML = filtered.map(term => `
      <div class="glossary-card" id="term-${term.term.toLowerCase().replace(/\s+/g, '-')}">
        <div class="glossary-card__header" role="button" tabindex="0" aria-expanded="false">
          <span class="glossary-card__term">${term.term}</span>
          <svg class="glossary-card__chevron" viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <path d="M5 8l5 5 5-5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </div>
        <div class="glossary-card__body">
          <p>${term.definition}</p>
          ${term.related?.length ? `
            <div style="margin-top:12px;display:flex;gap:6px;flex-wrap:wrap;">
              ${term.related.map(r => `<span class="badge badge--ml" style="font-size:11px;">${r}</span>`).join('')}
            </div>` : ''}
        </div>
      </div>
    `).join('');

    // Wire card toggles
    container.querySelectorAll('.glossary-card__header').forEach(header => {
      const toggle = () => {
        const card = header.closest('.glossary-card');
        const expanded = card.classList.toggle('is-open');
        header.setAttribute('aria-expanded', String(expanded));
      };
      header.addEventListener('click', toggle);
      header.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } });
    });
  }

  // Alpha filter pills
  if (alphaFilter) {
    const letters = ['All', ...new Set(data.terms.map(t => t.first_letter).sort())];
    alphaFilter.innerHTML = letters.map(l => `
      <button class="filter-tab ${l === 'All' ? 'is-active' : ''}" data-letter="${l}">${l}</button>
    `).join('');

    alphaFilter.addEventListener('click', e => {
      const btn = e.target.closest('.filter-tab');
      if (!btn) return;
      alphaFilter.querySelector('.is-active')?.classList.remove('is-active');
      btn.classList.add('is-active');
      activeFilter = btn.getAttribute('data-letter');
      render();
    });
  }

  // Search filter
  if (searchInput) {
    searchInput.addEventListener('input', debounce(() => {
      searchQuery = searchInput.value;
      render();
    }, 200));
  }

  render();
}

// ── Catalog Page ──────────────────────────────────────────────
async function initCatalog() {
  const { fetchJSON, dataPath, debounce, domainBadgeClass, difficultyBadgeClass } = await import('./utils.js');
  const grid      = document.getElementById('catalog-grid');
  const domainBar = document.getElementById('domain-filter');
  const diffBar   = document.getElementById('diff-filter');
  const searchInp = document.getElementById('catalog-search');

  if (!grid) return;

  const data = await fetchJSON(dataPath('topics.json'));
  if (!data?.topics) return;

  let activeDomain = 'all';
  let activeDiff   = 'all';
  let searchQ      = '';

  const DOMAIN_ICONS = {
    'ml-fundamentals': '🧮', 'deep-learning': '🧠', 'nlp': '💬',
    'computer-vision': '👁️', 'reinforcement-learning': '🎮', 'mlops': '🚀',
    'module-9': '🧠', 'module-10': '💬',
  };

  function render() {
    const q = searchQ.toLowerCase();
    let items = data.topics;
    if (activeDomain !== 'all') items = items.filter(t => t.domain === activeDomain);
    if (activeDiff   !== 'all') items = items.filter(t => t.difficulty === activeDiff);
    if (q) items = items.filter(t =>
      t.title.toLowerCase().includes(q) ||
      t.description.toLowerCase().includes(q) ||
      (t.tags || []).join(' ').toLowerCase().includes(q)
    );

    if (!items.length) {
      grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1"><div class="empty-state__icon">🔍</div><p class="empty-state__title">No lessons found</p><p class="empty-state__desc">Try clearing your filters or searching for something else.</p></div>`;
      return;
    }

    grid.innerHTML = items.map(t => `
      <a href="${t.lesson_url}" class="lesson-card reveal animate-fade-in-up">
        <div class="lesson-card__header">
          <span style="font-size:1.5rem;">${DOMAIN_ICONS[t.domain] || '📚'}</span>
          <span class="${domainBadgeClass(t.domain)}">${t.domainLabel}</span>
        </div>
        <div class="lesson-card__title">${t.title}</div>
        <div class="lesson-card__desc">${t.description}</div>
        <div class="lesson-card__footer">
          <span class="${difficultyBadgeClass(t.difficulty)}">${t.difficulty}</span>
          <span class="lesson-card__duration">
            <svg width="12" height="12" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <circle cx="8" cy="8" r="7" stroke="currentColor" stroke-width="1.5"/>
              <path d="M8 5v3.5l2 2" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
            </svg>
            ${t.duration_minutes} min
          </span>
        </div>
      </a>
    `).join('');

    initScrollReveal();
  }

  // Domain filter
  if (domainBar) {
    domainBar.addEventListener('click', e => {
      const btn = e.target.closest('.filter-tab');
      if (!btn) return;
      domainBar.querySelector('.is-active')?.classList.remove('is-active');
      btn.classList.add('is-active');
      activeDomain = btn.getAttribute('data-domain');
      render();
    });
  }

  // Difficulty filter
  if (diffBar) {
    diffBar.addEventListener('click', e => {
      const btn = e.target.closest('.filter-tab');
      if (!btn) return;
      diffBar.querySelector('.is-active')?.classList.remove('is-active');
      btn.classList.add('is-active');
      activeDiff = btn.getAttribute('data-diff');
      render();
    });
  }

  // Search
  if (searchInp) {
    searchInp.addEventListener('input', debounce(() => {
      searchQ = searchInp.value;
      render();
    }, 200));
  }

  render();
}

// ── Resources Page ────────────────────────────────────────────
async function initResources() {
  const { fetchJSON, dataPath } = await import('./utils.js');
  const grid    = document.getElementById('resources-grid');
  const tabBar  = document.getElementById('resource-type-filter');

  if (!grid) return;

  const data = await fetchJSON(dataPath('resources.json'));
  if (!data?.resources) return;

  let activeType = 'all';

  const TYPE_ICONS = { paper: '📄', course: '🎓', tool: '🛠️', cheatsheet: '📋' };

  function render() {
    let items = data.resources;
    if (activeType !== 'all') items = items.filter(r => r.type === activeType);

    grid.innerHTML = items.map(r => `
      <a href="${r.url}" target="_blank" rel="noopener noreferrer" class="resource-card reveal">
        <div class="resource-card__header">
          <div>
            <div class="resource-card__title">${r.title}</div>
            <div class="resource-card__authors">${r.authors} · ${r.year}</div>
          </div>
          <span style="font-size:1.5rem;flex-shrink:0;">${TYPE_ICONS[r.type] || '📚'}</span>
        </div>
        <div class="resource-card__desc">${r.description}</div>
        <div class="resource-card__footer">
          <span class="badge badge--${r.type}">${r.type}</span>
          <span class="badge badge--${r.category === 'NLP' ? 'nlp' : r.category === 'Deep Learning' ? 'dl' : r.category === 'Computer Vision' ? 'cv' : r.category === 'Reinforcement Learning' ? 'rl' : 'ml'}">${r.category}</span>
          <svg width="12" height="12" viewBox="0 0 16 16" fill="none" style="margin-left:auto;color:var(--color-text-muted)"><path d="M4 8h8M8 4l4 4-4 4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
        </div>
      </a>
    `).join('');

    initScrollReveal();
  }

  if (tabBar) {
    tabBar.addEventListener('click', e => {
      const btn = e.target.closest('.filter-tab');
      if (!btn) return;
      tabBar.querySelector('.is-active')?.classList.remove('is-active');
      btn.classList.add('is-active');
      activeType = btn.getAttribute('data-type');
      render();
    });
  }

  render();
}

// ── Main Entrypoint ───────────────────────────────────────────
document.addEventListener('DOMContentLoaded', async () => {
  // 1. Theme (always)
  initTheme();

  // 2. Navigation (always)
  await initNavigation();

  // 3. Search (always)
  initSearch();

  // 4. Progress (always)
  initProgress();

  // 5. Scroll reveal (always)
  initScrollReveal();

  // 6. Code copy (always)
  initCodeCopy();

  // 7. Page-specific modules
  const page = getPageId();

  switch (page) {
    case 'lesson':
      initToC();
      break;
    case 'quiz':
      await initQuiz();
      break;
    case 'glossary':
      await initGlossary();
      break;
    case 'catalog':
      await initCatalog();
      break;
    case 'resources':
      await initResources();
      break;
    case 'home':
    case 'paths':
    default:
      // No additional modules needed
      break;
  }
});

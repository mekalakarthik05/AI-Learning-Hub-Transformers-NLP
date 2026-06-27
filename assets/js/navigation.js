// navigation.js — AI Learning Hub
// Sidebar chapter tree, mobile drawer, active state management
// ES6 module

import { fetchJSON, dataPath, on } from './utils.js';
import { isComplete } from './progress.js';

// ── Domain metadata ───────────────────────────────────────────
const DOMAIN_META = {
  'ml-fundamentals':        { label: 'ML Fundamentals',          icon: '🧮' },
  'deep-learning':          { label: 'Deep Learning',            icon: '🧠' },
  'nlp':                    { label: 'Natural Language Processing', icon: '💬' },
  'computer-vision':        { label: 'Computer Vision',          icon: '👁️'  },
  'reinforcement-learning': { label: 'Reinforcement Learning',   icon: '🎮' },
  'mlops':                  { label: 'MLOps & Deployment',       icon: '🚀' },
  'module-9':               { label: 'Attention & Transformers', icon: '🧠' },
  'module-10':              { label: 'Natural Language Processing', icon: '💬' },
};

const DOMAIN_ORDER = [
  'ml-fundamentals', 'deep-learning', 'nlp',
  'computer-vision', 'reinforcement-learning',
  'module-9', 'module-10',
];

// ── Group topics by domain ────────────────────────────────────
function groupByDomain(topics) {
  const grouped = {};
  for (const topic of topics) {
    if (!grouped[topic.domain]) grouped[topic.domain] = [];
    grouped[topic.domain].push(topic);
  }
  // Sort each domain's topics by order field
  for (const domain in grouped) {
    grouped[domain].sort((a, b) => (a.order || 0) - (b.order || 0));
  }
  return grouped;
}

// ── Determine active lesson from URL ─────────────────────────
function getActiveLessonId() {
  return document.body.getAttribute('data-lesson') || null;
}
function getActiveDomain() {
  return document.body.getAttribute('data-domain') || null;
}

// ── Build sidebar HTML ────────────────────────────────────────
function buildSidebar(topics) {
  const grouped    = groupByDomain(topics);
  const activeLessonId = getActiveLessonId();
  const activeDomain   = getActiveDomain();
  const depth = (window.location.pathname.match(/\//g) || []).length;
  const prefix = depth > 2 ? '../../' : depth > 1 ? '../' : '';

  let html = '<nav aria-label="Course chapters" class="sidebar-nav">';

  for (const domainKey of DOMAIN_ORDER) {
    const domainTopics = grouped[domainKey];
    if (!domainTopics || !domainTopics.length) continue;

    const meta       = DOMAIN_META[domainKey] || { label: domainKey, icon: '📚' };
    const isExpanded = domainKey === activeDomain || (!activeDomain && domainKey === 'ml-fundamentals');
    const expandedClass = isExpanded ? 'is-expanded' : '';
    const openClass     = isExpanded ? 'is-open' : '';

    html += `
      <div class="sidebar-chapter" data-domain="${domainKey}">
        <button
          class="sidebar-chapter-toggle ${expandedClass}"
          aria-expanded="${isExpanded}"
          aria-controls="chapter-${domainKey}"
        >
          <span style="display:flex;align-items:center;gap:8px;">
            <span>${meta.icon}</span>
            <span>${meta.label}</span>
          </span>
          <svg class="chevron" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path d="M6 4l4 4-4 4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </button>
        <div class="sidebar-chapter-items ${openClass}" id="chapter-${domainKey}" role="list">
    `;

    for (const topic of domainTopics) {
      const isActive    = topic.id === activeLessonId;
      const isDone      = isComplete(topic.id);
      const activeClass = isActive ? 'is-active' : '';
      const href        = `${prefix}${topic.lesson_url}`;

      html += `
        <a
          href="${href}"
          class="sidebar-link ${activeClass}"
          role="listitem"
          aria-current="${isActive ? 'page' : 'false'}"
          data-lesson-id="${topic.id}"
        >
          <span style="flex:1;line-height:1.3;">${topic.title}</span>
          ${isDone
            ? `<svg class="check-icon" viewBox="0 0 16 16" fill="none" aria-label="Completed">
                <path d="M3 8l4 4 6-7" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
               </svg>`
            : ''}
        </a>
      `;
    }

    html += `</div></div>`;
  }

  html += '</nav>';
  return html;
}

// ── Wire chapter toggles ──────────────────────────────────────
function wireChapterToggles(container) {
  container.querySelectorAll('.sidebar-chapter-toggle').forEach(btn => {
    btn.addEventListener('click', () => {
      const isExpanded = btn.getAttribute('aria-expanded') === 'true';
      const items = document.getElementById(btn.getAttribute('aria-controls'));
      if (!items) return;

      btn.setAttribute('aria-expanded', String(!isExpanded));
      btn.classList.toggle('is-expanded', !isExpanded);
      items.classList.toggle('is-open', !isExpanded);
    });
  });
}

// ── Render sidebar into all .sidebar elements ─────────────────
async function renderSidebar() {
  const targets = document.querySelectorAll('.sidebar, #drawer-nav');
  if (!targets.length) return;

  const data = await fetchJSON(dataPath('topics.json'));
  if (!data || !data.topics) return;

  const html = buildSidebar(data.topics);

  targets.forEach(target => {
    target.innerHTML = html;
    wireChapterToggles(target);
  });
}

// ── Mobile Drawer ─────────────────────────────────────────────
function initDrawer() {
  const overlay = document.getElementById('drawer-overlay');
  const drawer  = document.getElementById('drawer');
  const openBtn = document.querySelector('.nav__hamburger');
  const closeBtn = document.getElementById('drawer-close');

  function openDrawer() {
    overlay?.classList.add('is-open');
    drawer?.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    closeBtn?.focus();
    drawer?.setAttribute('aria-hidden', 'false');
  }

  function closeDrawer() {
    overlay?.classList.remove('is-open');
    drawer?.classList.remove('is-open');
    document.body.style.overflow = '';
    openBtn?.focus();
    drawer?.setAttribute('aria-hidden', 'true');
  }

  openBtn?.addEventListener('click', openDrawer);
  closeBtn?.addEventListener('click', closeDrawer);
  overlay?.addEventListener('click', closeDrawer);

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && drawer?.classList.contains('is-open')) {
      closeDrawer();
    }
  });
}

// ── Active nav link highlighting ──────────────────────────────
function highlightActiveNav() {
  const currentPath = window.location.pathname;
  document.querySelectorAll('.nav__link').forEach(link => {
    const href = link.getAttribute('href') || '';
    if (href !== '#' && currentPath.includes(href)) {
      link.classList.add('is-active');
      link.setAttribute('aria-current', 'page');
    }
  });
}

// ── Update sidebar checkmarks when progress changes ───────────
function refreshSidebarCheckmarks() {
  document.querySelectorAll('.sidebar-link[data-lesson-id]').forEach(link => {
    const lessonId = link.getAttribute('data-lesson-id');
    const existing = link.querySelector('.check-icon');
    if (isComplete(lessonId) && !existing) {
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('class', 'check-icon');
      svg.setAttribute('viewBox', '0 0 16 16');
      svg.setAttribute('fill', 'none');
      svg.setAttribute('aria-label', 'Completed');
      svg.innerHTML = '<path d="M3 8l4 4 6-7" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>';
      link.appendChild(svg);
    } else if (!isComplete(lessonId) && existing) {
      existing.remove();
    }
  });
}

// ── Initialize ────────────────────────────────────────────────
export async function initNavigation() {
  await renderSidebar();
  initDrawer();
  highlightActiveNav();

  // React to progress changes
  on('lesson:complete', refreshSidebarCheckmarks);
  on('lesson:reset',    refreshSidebarCheckmarks);
}

// toc.js — AI Learning Hub
// Auto-generated Table of Contents from heading elements
// Uses IntersectionObserver for scroll-linked active state
// ES6 module

// ── Build ToC from headings ───────────────────────────────────
function collectHeadings() {
  const article = document.getElementById('main-content') || document.querySelector('.lesson-article');
  if (!article) return [];

  return Array.from(article.querySelectorAll('h2, h3')).filter(el => {
    // Skip headings without text
    return el.textContent.trim().length > 0;
  });
}

// ── Ensure each heading has an id ────────────────────────────
function ensureIds(headings) {
  headings.forEach((h, i) => {
    if (!h.id) {
      h.id = h.textContent
        .trim()
        .toLowerCase()
        .replace(/[^\w\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-')
        || `heading-${i}`;
    }
  });
}

// ── Render ToC into rail ──────────────────────────────────────
function renderToC(headings, rail) {
  if (!headings.length) {
    rail.style.display = 'none';
    return;
  }

  let html = `
    <p class="toc-title" aria-label="On this page">On this page</p>
    <nav aria-label="Table of contents">
      <ul class="toc-list">
  `;

  headings.forEach(h => {
    const isH3 = h.tagName === 'H3';
    html += `
      <li>
        <a
          href="#${h.id}"
          class="toc-link${isH3 ? ' toc-link--h3' : ''}"
          data-toc-id="${h.id}"
        >${h.textContent.trim()}</a>
      </li>
    `;
  });

  html += `</ul></nav>`;
  rail.innerHTML = html;

  // Smooth scroll on click
  rail.querySelectorAll('.toc-link').forEach(link => {
    link.addEventListener('click', e => {
      e.preventDefault();
      const target = document.getElementById(link.getAttribute('data-toc-id'));
      if (target) {
        const navHeight = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-height')) || 64;
        const top = target.getBoundingClientRect().top + window.scrollY - navHeight - 20;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    });
  });
}

// ── IntersectionObserver for active section ───────────────────
function wireScrollSpy(headings) {
  let activeId = null;

  const observer = new IntersectionObserver(
    entries => {
      // Find the topmost heading currently intersecting
      const visible = entries
        .filter(e => e.isIntersecting)
        .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);

      if (visible.length > 0) {
        activeId = visible[0].target.id;
      }

      // If nothing visible, use closest heading above viewport
      if (!visible.length) {
        const navHeight = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-height')) || 64;
        const aboveHeadings = headings.filter(h => h.getBoundingClientRect().top < navHeight + 40);
        if (aboveHeadings.length) {
          activeId = aboveHeadings[aboveHeadings.length - 1].id;
        }
      }

      // Update active class
      document.querySelectorAll('.toc-link').forEach(link => {
        const id = link.getAttribute('data-toc-id');
        link.classList.toggle('is-active', id === activeId);
        if (id === activeId) link.setAttribute('aria-current', 'true');
        else link.removeAttribute('aria-current');
      });
    },
    {
      rootMargin: '-64px 0px -70% 0px',
      threshold: [0, 1],
    }
  );

  headings.forEach(h => observer.observe(h));
  return observer;
}

// ── Initialize ────────────────────────────────────────────────
export function initToC() {
  const rail = document.getElementById('toc-rail');
  if (!rail) return;

  const headings = collectHeadings();
  ensureIds(headings);
  renderToC(headings, rail);

  if (headings.length) {
    wireScrollSpy(headings);
  }
}

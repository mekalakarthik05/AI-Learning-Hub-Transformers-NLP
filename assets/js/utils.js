// utils.js — AI Learning Hub
// Shared utility functions used across all modules
// ES6 module — no dependencies

'use strict';

// ── Debounce ──────────────────────────────────────────────────
export function debounce(fn, ms = 200) {
  let timer;
  return function (...args) {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), ms);
  };
}

// ── LocalStorage Wrapper ──────────────────────────────────────
export const storage = {
  get(key, fallback = null) {
    try {
      const item = localStorage.getItem(key);
      return item !== null ? JSON.parse(item) : fallback;
    } catch {
      return fallback;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch {
      return false;
    }
  },
  remove(key) {
    try { localStorage.removeItem(key); } catch {}
  },
};

// ── Cached JSON Fetcher ───────────────────────────────────────
const fetchCache = new Map();

export async function fetchJSON(url) {
  if (fetchCache.has(url)) return fetchCache.get(url);
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    fetchCache.set(url, data);
    return data;
  } catch (err) {
    console.error(`[fetchJSON] Failed to load ${url}:`, err);
    return null;
  }
}

// ── Highlight Matching Text ───────────────────────────────────
export function highlightMatch(text, query) {
  if (!query || !text) return text;
  const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(`(${escaped})`, 'gi');
  return text.replace(regex, '<mark>$1</mark>');
}

// ── Get Current Page Slug ─────────────────────────────────────
export function getPageId() {
  return document.body.getAttribute('data-page') || 'unknown';
}

// ── Resolve Data Path (handle both root and lesson subdirs) ──
export function dataPath(filename) {
  const depth = (window.location.pathname.match(/\//g) || []).length;
  const prefix = depth > 2 ? '../../' : depth > 1 ? '../' : '';
  return `${prefix}data/${filename}`;
}

// ── Root Path (for assets) ────────────────────────────────────
export function rootPath(path) {
  const depth = (window.location.pathname.match(/\//g) || []).length;
  const prefix = depth > 2 ? '../../' : depth > 1 ? '../' : '';
  return `${prefix}${path}`;
}

// ── Show Toast Notification ───────────────────────────────────
let toastTimer = null;

export function showToast(message, type = 'default', duration = 3000) {
  let toast = document.getElementById('global-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'global-toast';
    toast.className = 'toast';
    toast.setAttribute('role', 'status');
    toast.setAttribute('aria-live', 'polite');
    document.body.appendChild(toast);
  }

  toast.className = `toast toast--${type}`;
  toast.textContent = message;

  clearTimeout(toastTimer);
  requestAnimationFrame(() => {
    toast.classList.add('is-visible');
  });

  toastTimer = setTimeout(() => {
    toast.classList.remove('is-visible');
  }, duration);
}

// ── Copy Text to Clipboard ────────────────────────────────────
export async function copyToClipboard(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Fallback for non-secure contexts
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
    return true;
  }
}

// ── Truncate String ───────────────────────────────────────────
export function truncate(str, max = 120) {
  if (!str || str.length <= max) return str;
  return str.slice(0, max).replace(/\s+\S*$/, '') + '…';
}

// ── Emit Custom Event ─────────────────────────────────────────
export function emit(eventName, detail = {}) {
  document.dispatchEvent(new CustomEvent(eventName, { detail, bubbles: true }));
}

// ── On custom event ───────────────────────────────────────────
export function on(eventName, handler) {
  document.addEventListener(eventName, handler);
}

// ── Domain badge class helper ─────────────────────────────────
export function domainBadgeClass(domain) {
  const map = {
    'ml-fundamentals':        'ml',
    'deep-learning':          'dl',
    'nlp':                    'nlp',
    'computer-vision':        'cv',
    'reinforcement-learning': 'rl',
    'mlops':                  'mlops',
    'module-9':               'attention',
    'module-10':              'nlp',
  };
  return `badge badge--${map[domain] || 'ml'}`;
}

// ── Difficulty badge class helper ─────────────────────────────
export function difficultyBadgeClass(difficulty) {
  return `badge badge--${difficulty}`;
}

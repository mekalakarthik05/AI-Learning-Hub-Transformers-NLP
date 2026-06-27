// theme.js — AI Learning Hub
// Dark/light mode toggle with localStorage persistence
// ES6 module

import { storage } from './utils.js';

const STORAGE_KEY = 'ai-hub-theme';
const DARK        = 'dark';
const LIGHT       = 'light';

// ── Detect system preference ──────────────────────────────────
function getSystemTheme() {
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? DARK : LIGHT;
}

// ── Read saved theme or fall back to system preference ────────
function getStoredTheme() {
  return storage.get(STORAGE_KEY, null);
}

// ── Apply theme to <html> element ─────────────────────────────
function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  // Update meta theme-color for mobile browsers
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.content = theme === DARK ? '#080C14' : '#FFFFFF';
}

// ── Save and apply ────────────────────────────────────────────
function setTheme(theme) {
  storage.set(STORAGE_KEY, theme);
  applyTheme(theme);
  updateToggleButton(theme);
  document.dispatchEvent(new CustomEvent('theme:change', { detail: { theme } }));
}

// ── Update toggle button aria and icon ────────────────────────
function updateToggleButton(theme) {
  const btn = document.getElementById('theme-toggle');
  if (!btn) return;
  btn.setAttribute('aria-label', theme === DARK ? 'Switch to light mode' : 'Switch to dark mode');
  btn.setAttribute('aria-pressed', theme === LIGHT ? 'true' : 'false');
}

// ── Toggle between themes ─────────────────────────────────────
function toggleTheme() {
  const current = document.documentElement.getAttribute('data-theme') || DARK;
  setTheme(current === DARK ? LIGHT : DARK);
}

// ── Initialize theme on module load ──────────────────────────
export function initTheme() {
  const saved  = getStoredTheme();
  const system = getSystemTheme();
  const theme  = saved !== null ? saved : system;

  applyTheme(theme);

  // Wire toggle button
  const btn = document.getElementById('theme-toggle');
  if (btn) {
    updateToggleButton(theme);
    btn.addEventListener('click', toggleTheme);
  }

  // Listen for OS preference changes (only if user hasn't manually set theme)
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
    if (getStoredTheme() === null) {
      applyTheme(e.matches ? DARK : LIGHT);
    }
  });
}


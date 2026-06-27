// progress.js — AI Learning Hub
// localStorage-based lesson progress tracker
// ES6 module

import { storage, emit } from './utils.js';

const STORAGE_KEY = 'ai-hub-progress';
const QUIZ_KEY    = 'ai-hub-quiz-results';

// ── Read all progress ─────────────────────────────────────────
function getAllProgress() {
  return storage.get(STORAGE_KEY, {});
}

// ── Check if lesson is complete ───────────────────────────────
export function isComplete(lessonId) {
  return !!getAllProgress()[lessonId];
}

// ── Mark lesson as complete ───────────────────────────────────
export function markComplete(lessonId) {
  if (!lessonId) return;
  const progress = getAllProgress();
  if (!progress[lessonId]) {
    progress[lessonId] = { completedAt: new Date().toISOString() };
    storage.set(STORAGE_KEY, progress);
    emit('lesson:complete', { lessonId });
    updateProgressUI();
  }
}

// ── Mark lesson as incomplete (reset) ─────────────────────────
export function markIncomplete(lessonId) {
  const progress = getAllProgress();
  delete progress[lessonId];
  storage.set(STORAGE_KEY, progress);
  emit('lesson:reset', { lessonId });
}

// ── Get completed lessons count ───────────────────────────────
export function getCompletedCount() {
  return Object.keys(getAllProgress()).length;
}

// ── Save quiz result ──────────────────────────────────────────
export function saveQuizResult(quizId, score, total) {
  const results = storage.get(QUIZ_KEY, {});
  results[quizId] = {
    score,
    total,
    pct: Math.round((score / total) * 100),
    attemptedAt: new Date().toISOString(),
  };
  storage.set(QUIZ_KEY, results);
  emit('quiz:complete', { quizId, score, total });
}

// ── Get average quiz score ────────────────────────────────────
export function getAverageScore() {
  const results = storage.get(QUIZ_KEY, {});
  const entries = Object.values(results);
  if (!entries.length) return 0;
  const sum = entries.reduce((acc, r) => acc + r.pct, 0);
  return Math.round(sum / entries.length);
}

// ── Update progress UI elements on page ───────────────────────
export function updateProgressUI() {
  const completedCount = getCompletedCount();

  // Update any .js-completed-count elements
  document.querySelectorAll('.js-completed-count').forEach(el => {
    el.textContent = completedCount;
  });

  // Update any .js-avg-score elements
  document.querySelectorAll('.js-avg-score').forEach(el => {
    el.textContent = `${getAverageScore()}%`;
  });
}

// ── Helper to set button label (handles both .btn-label and textContent) ──
function setBtnLabel(btn, text) {
  const label = btn.querySelector('.btn-label');
  if (label) label.textContent = text;
  else btn.textContent = text;
}

// ── Initialize ────────────────────────────────────────────────
export function initProgress() {
  updateProgressUI();

  // Wire "mark complete" button if present
  const completeBtn = document.getElementById('mark-complete-btn');
  if (completeBtn) {
    const lessonId = document.body.getAttribute('data-lesson');
    if (!lessonId) return;

    // Reflect current state
    if (isComplete(lessonId)) {
      completeBtn.classList.add('is-complete');
      completeBtn.setAttribute('aria-pressed', 'true');
      setBtnLabel(completeBtn, '✓ Completed');
    }

    completeBtn.addEventListener('click', () => {
      if (isComplete(lessonId)) {
        markIncomplete(lessonId);
        completeBtn.classList.remove('is-complete');
        completeBtn.setAttribute('aria-pressed', 'false');
        setBtnLabel(completeBtn, 'Mark Complete');
      } else {
        markComplete(lessonId);
        completeBtn.classList.add('is-complete');
        completeBtn.setAttribute('aria-pressed', 'true');
        setBtnLabel(completeBtn, '✓ Completed');
      }
    });
  }
}

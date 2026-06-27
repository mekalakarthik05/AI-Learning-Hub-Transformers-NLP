// quiz.js — AI Learning Hub
// Quiz engine: state machine, scoring, localStorage persistence
// ES6 module

import { fetchJSON, dataPath, storage } from './utils.js';
import { saveQuizResult } from './progress.js';

// ── State ─────────────────────────────────────────────────────
let state = {
  quiz:            null,   // full quiz object
  questions:       [],     // array of question objects
  selected:        {},     // { [questionId]: optionIndex }
  submitted:       false,
  currentQ:        0,      // for single-question mode (future)
};

// ── Load quiz data from URL param ─────────────────────────────
async function loadQuiz() {
  const params  = new URLSearchParams(window.location.search);
  const quizId  = params.get('quiz') || params.get('topic');
  const data    = await fetchJSON(dataPath('quiz-bank.json'));
  if (!data || !quizId) return null;

  const quiz = data.quizzes.find(q => q.id === quizId);
  return quiz || null;
}

// ── Render: Question Cards ─────────────────────────────────────
function renderQuestions(quiz) {
  const container = document.getElementById('quiz-questions');
  if (!container) return;

  const letters = ['A', 'B', 'C', 'D'];

  let html = '';
  quiz.questions.forEach((q, qIdx) => {
    html += `
      <div class="quiz-card" data-question-id="${q.id}">
        <div class="quiz-card__number">Question ${qIdx + 1} of ${quiz.questions.length}</div>
        <div class="quiz-card__question">${q.text}</div>
        <div class="quiz-options" role="radiogroup" aria-labelledby="q${q.id}-label">
          ${q.options.map((opt, oIdx) => `
            <button
              class="quiz-option"
              role="radio"
              aria-checked="false"
              data-q-id="${q.id}"
              data-opt="${oIdx}"
              type="button"
            >
              <span class="quiz-option__letter" aria-hidden="true">${letters[oIdx]}</span>
              <span class="quiz-option__text">${opt}</span>
            </button>
          `).join('')}
        </div>
        <div class="quiz-explanation" id="explanation-${q.id}" style="display:none;" aria-live="polite"></div>
      </div>
    `;
  });

  container.innerHTML = html;
  wireOptions();
  updateProgress();
}

// ── Wire option click handlers ────────────────────────────────
function wireOptions() {
  document.querySelectorAll('.quiz-option').forEach(btn => {
    btn.addEventListener('click', () => {
      if (state.submitted) return;
      const qId  = btn.getAttribute('data-q-id');
      const oIdx = parseInt(btn.getAttribute('data-opt'), 10);

      // Deselect previous in same question
      document.querySelectorAll(`.quiz-option[data-q-id="${qId}"]`).forEach(b => {
        b.classList.remove('is-selected');
        b.setAttribute('aria-checked', 'false');
      });

      // Select this option
      btn.classList.add('is-selected');
      btn.setAttribute('aria-checked', 'true');
      state.selected[qId] = oIdx;

      // Update submit button state
      updateSubmitBtn();
      updateProgress();
    });
  });
}

// ── Update submit button ──────────────────────────────────────
function updateSubmitBtn() {
  const btn = document.getElementById('quiz-submit-btn');
  if (!btn) return;
  const totalQ = state.questions.length;
  const answered = Object.keys(state.selected).length;
  btn.disabled = answered < totalQ;
  btn.setAttribute('aria-disabled', String(answered < totalQ));
}

// ── Update progress bar and counter ──────────────────────────
function updateProgress() {
  const answered = Object.keys(state.selected).length;
  const total    = state.questions.length;
  const pct      = total ? Math.round((answered / total) * 100) : 0;

  const fill    = document.querySelector('.quiz-progress .progress-bar__fill');
  const counter = document.querySelector('.quiz-progress .js-answered');

  if (fill)    fill.style.width = `${pct}%`;
  if (counter) counter.textContent = `${answered}/${total} answered`;
}

// ── Submit quiz and show results ──────────────────────────────
function submitQuiz() {
  if (state.submitted) return;
  state.submitted = true;

  let correct = 0;
  state.questions.forEach(q => {
    const selected  = state.selected[q.id] ?? -1;
    const isCorrect = selected === q.correct;
    if (isCorrect) correct++;

    // Style all options
    document.querySelectorAll(`.quiz-option[data-q-id="${q.id}"]`).forEach(btn => {
      const oIdx = parseInt(btn.getAttribute('data-opt'), 10);
      btn.classList.remove('is-selected');
      btn.disabled = true;

      if (oIdx === q.correct) btn.classList.add('is-correct');
      else if (oIdx === selected) btn.classList.add('is-wrong');
    });

    // Show explanation
    const expEl = document.getElementById(`explanation-${q.id}`);
    if (expEl && q.explanation) {
      expEl.textContent = q.explanation;
      expEl.style.display = 'block';
    }
  });

  // Save result
  saveQuizResult(state.quiz.id, correct, state.questions.length);

  // Show score card
  showScoreCard(correct, state.questions.length);
}

// ── Show score summary ────────────────────────────────────────
function showScoreCard(correct, total) {
  const pct = Math.round((correct / total) * 100);
  const card = document.getElementById('quiz-score-card');
  if (!card) return;

  const emoji = pct >= 80 ? '🎉' : pct >= 60 ? '👍' : '📚';
  const msg   = pct >= 80
    ? 'Excellent work! You have a strong grasp of this topic.'
    : pct >= 60
    ? 'Good effort! Review the questions you missed.'
    : 'Keep studying! Re-read the lesson and try again.';

  card.innerHTML = `
    <div class="quiz-score-card animate-scale-in">
      <div class="quiz-score-circle" style="--score-pct:${pct}">
        <span class="quiz-score-circle__value">${pct}%</span>
        <span class="quiz-score-circle__label">${correct}/${total}</span>
      </div>
      <div style="font-size:2.5rem;margin-bottom:12px;">${emoji}</div>
      <h2 style="font-size:1.5rem;font-weight:700;margin-bottom:8px;">Quiz Complete!</h2>
      <p style="color:var(--color-text-secondary);max-width:400px;margin:0 auto 24px;line-height:1.6;">${msg}</p>
      <div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap;">
        <button id="quiz-retry-btn" class="btn btn--ghost">↩ Retry Quiz</button>
        <a href="${dataPath('').replace('data/', '')}catalog.html" class="btn btn--primary">Browse Lessons →</a>
      </div>
    </div>
  `;
  card.style.display = 'block';

  // Scroll to score
  card.scrollIntoView({ behavior: 'smooth', block: 'center' });

  // Wire retry
  document.getElementById('quiz-retry-btn')?.addEventListener('click', retryQuiz);
}

// ── Retry quiz ────────────────────────────────────────────────
function retryQuiz() {
  state.selected  = {};
  state.submitted = false;

  const card = document.getElementById('quiz-score-card');
  if (card) card.style.display = 'none';

  renderQuestions(state.quiz);
  updateSubmitBtn();
  updateProgress();

  document.querySelector('.quiz-card')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// ── Initialize ────────────────────────────────────────────────
export async function initQuiz() {
  const container = document.getElementById('quiz-questions');
  if (!container) return;

  // Show loading state
  container.innerHTML = `<div style="text-align:center;padding:40px;color:var(--color-text-muted)"><div class="spinner" style="margin:0 auto 16px;width:28px;height:28px;border-width:3px;"></div>Loading quiz…</div>`;

  const quiz = await loadQuiz();

  if (!quiz) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-state__icon">❓</div>
        <p class="empty-state__title">Quiz not found</p>
        <p class="empty-state__desc">Please select a valid topic from the catalog.</p>
        <a href="catalog.html" class="btn btn--primary" style="margin-top:20px;">Go to Catalog</a>
      </div>`;
    return;
  }

  state.quiz      = quiz;
  state.questions = quiz.questions;

  // Render quiz title
  const titleEl = document.getElementById('quiz-title');
  if (titleEl) titleEl.textContent = quiz.topic.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase()) + ' Quiz';

  const countEl = document.getElementById('quiz-count');
  if (countEl) countEl.textContent = `${quiz.questions.length} questions`;

  // Render questions
  renderQuestions(quiz);

  // Wire submit
  const submitBtn = document.getElementById('quiz-submit-btn');
  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.addEventListener('click', submitQuiz);
  }
}

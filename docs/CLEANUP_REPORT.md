# Cleanup Report — AI Learning Hub

**Date:** 2026-06-27
**Scope:** Remove unused assets — JS exports, CSS selectors, keyframes

---

## Files Removed (None)

No files were deleted. All 62 project files remain intact.

- **19 orphaned lesson files** — KEPT. Each is referenced by at least one internal prev/next link within its directory. The user's rule ("if referenced anywhere, keep it") applies.
- **Duplicate-named lesson files** (`nlp/llm-overview.html` & `module-10/llm-overview.html`, `nlp/word-embeddings.html` & `module-10/word-embeddings.html`) — KEPT. They contain different content (deep vs overview). Not true duplicates.
- **Empty folders** — None found.
- **Obsolete files** — None found.

---

## JavaScript Dead Code Removed

### `assets/js/utils.js` (-66 lines)
| Export | Reason |
|---|---|
| `throttle()` | Never imported by any module |
| `slugify()` | Never imported by any module |
| `formatDuration()` | Never imported by any module |
| `scrollToEl()` | Never imported by any module |
| `getLessonId()` | Never imported by any module |
| `getDomain()` | Never imported by any module |

### `assets/js/progress.js` (-36 lines)
| Export | Reason |
|---|---|
| `getDomainProgress()` | Never imported by any module |
| `getQuizResult()` | Never imported by any module |
| `resetAllProgress()` | Never imported by any module |

### `assets/js/theme.js` (-24 lines)
| Export | Reason |
|---|---|
| `THEME_INLINE_SCRIPT` | Never imported by any JS module. The inline script template is hard-coded directly into every HTML `<head>`; the exported constant was dead code. |

### `assets/js/navigation.js` (-29 lines import only)
| Import | Reason |
|---|---|
| `rootPath` | Imported but never called or referenced in the module body |

---

## CSS Dead Selectors Removed

### `assets/css/components.css` (-456 lines)
| Selectors Removed | Reason |
|---|---|
| `.sidebar-section`, `.sidebar-section-title` | Replaced by `.sidebar-chapter` / `.sidebar-chapter-toggle` |
| `.hero__inner`, `.hero__eyebrow`, `.hero__title`, `.hero__subtitle`, `.hero__actions`, `.hero__stats`, `.hero__stat-value`, `.hero__stat-label` | Hero section refactored; these BEM children never used |
| `.path-card`, `.path-card__icon`, `.path-card__level`, `.path-card__title`, `.path-card__desc`, `.path-card__meta`, `.path-card__cta` | Replaced by `.lesson-card` when `paths.html` was removed |
| `.domain-card`, `.domain-card__icon`, `.domain-card__title`, `.domain-card__count`, `.domain-card__desc` | Replaced by `.lesson-card` in catalog |
| `.quiz-container` | Never referenced; quiz layout uses different structure |
| `.skeleton`, `@keyframes skeleton-wave` | Loading skeleton never used |
| `.feature-card`, `.feature-card__icon`, `.feature-card__title`, `.feature-card__desc` | Replaced by `.resource-card` |

### `assets/css/layout.css` (-68 lines)
| Selectors Removed | Reason |
|---|---|
| `.page-shell--wide` | Only `page-shell--catalog` variant is used |
| `.section--alt` | Modifier never applied |
| `.grid-3`, `.grid-4` | Only `grid-2` is used (catalog + resources grids) |
| `.flex-center`, `.flex-between`, `.flex-col` | Flex utilities never used as classes |
| `.gap-2`, `.gap-3`, `.gap-4`, `.gap-6` | Gap utilities never used as classes |

### `assets/css/typography.css` (-31 lines)
| Selectors Removed | Reason |
|---|---|
| `.text-2xl`, `.text-accent` | Typography utilities never used as classes |
| `.font-normal`, `.font-medium`, `.font-semibold` | Font-weight utilities never used as classes |
| `.tracking-tight`, `.tracking-wide` | Letter-spacing utilities never used as classes |
| `.gradient-text` | Gradient text class never used |

### `assets/css/animations.css` (-90 lines)
| Selectors Removed | Reason |
|---|---|
| `.animate-fade-in-down`, `.animate-slide-left`, `.animate-float` | Animation utility classes never used |
| `.reveal-left`, `.reveal-right` | Scroll-reveal directional variants never used |
| `.hero-gradient-bg` | Hero gradient background never used |
| `.hover-lift` | Hover lift class never used |
| `.feature-strip .feature-card` | Referenced removed `.feature-card` |
| `.gradient-text` | Animation variant of removed typography class |
| `@keyframes skeleton-wave`, `@keyframes float`, `@keyframes slide-in-left`, `@keyframes gradient-shift` | Keyframes only used by removed selectors |

---

## CSS Classes KEPT (Dynamically Constructed)

These classes are not written literally in HTML/JS but are constructed dynamically at runtime via template literals. CSS rules kept:

| Class | Dynamic Construction |
|---|---|
| `.badge--course`, `.badge--paper`, `.badge--tool`, `.badge--cheatsheet` | `` badge--${r.type} `` in `main.js:277` (resources page) |
| `.badge--mlops` | `` badge--${map[domain]} `` in `navigation.js:203` (domain badge) |
| `.toast--success`, `.toast--error` | `` toast--${type} `` in `utils.js:143` (showToast) |
| `.btn--sm` | `` btn--${size} `` pattern (potential dynamic use) |

---

## JSON Files — No Changes

| File | Status |
|---|---|
| `data/topics.json` | All 17 entries referenced in catalog and sidebar |
| `data/quiz-bank.json` | Both quizzes (`module-9-quiz`, `module-10-quiz`) referenced from lesson pages |
| `data/glossary.json` | All terms rendered on glossary page |
| `data/resources.json` | All resources rendered on resources page |

---

## Final Project Structure

```
AI Learning Hub/
├── index.html
├── catalog.html
├── glossary.html
├── quiz.html
├── resources.html
├── RELEASE_RC1.md
├── CLEANUP_REPORT.md
├── data/
│   ├── topics.json        (17 entries)
│   ├── quiz-bank.json     (2 quizzes)
│   ├── glossary.json
│   └── resources.json
├── assets/
│   ├── css/
│   │   ├── tokens.css
│   │   ├── reset.css
│   │   ├── typography.css
│   │   ├── layout.css
│   │   ├── components.css
│   │   ├── animations.css
│   │   └── themes.css
│   ├── js/
│   │   ├── main.js
│   │   ├── navigation.js
│   │   ├── search.js
│   │   ├── progress.js
│   │   ├── quiz.js
│   │   ├── toc.js
│   │   ├── theme.js
│   │   └── utils.js
│   └── images/
│       └── logo.svg
└── lessons/
    ├── ml-fundamentals/    (5 files — orphaned, kept)
    ├── deep-learning/      (4 files — orphaned, kept)
    ├── nlp/                (4 files — orphaned, kept)
    ├── computer-vision/    (3 files — orphaned, kept)
    ├── reinforcement-learning/ (3 files — orphaned, kept)
    ├── module-9/           (8 files — in topics.json)
    └── module-10/          (9 files — in topics.json)
```

**Total: 62 files, 0 removed, ~770 lines of dead code eliminated.**

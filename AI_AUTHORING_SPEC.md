# ParallelLearn — Assessment & Page Authoring Specification (AI-Ready)

> **Purpose:** Reference specification for any AI or author creating/editing HTML assessment pages, drills, or UI features in `ParallelLearn` (`public/courses/**`). Follow every rule strictly so all pages stay visually uniform, bug-free, and compatible with cloud sync and RBAC scheduling.

---

## 1. Visual Design & Language Policy (PrairieLearn Bootstrap 5.3 Style)

- **Color Tokens:**
  - Navbar: `#212529` (dark)
  - Primary: `#0d6efd` | Success: `#198754` | Danger: `#dc3545` | Warning: `#ffc107` | Purple (Draw/Rubric): `#6f42c1`
  - Page background: `#f8f9fa` or `#ffffff` | Border: `#dee2e6`
- **Layout Structure:**
  - Two-view SPA inside a single self-contained HTML file:
    1. **Overview view**: Assessment card header (`bg-primary`), total score + progress bar, question table (ID, Title, Topic/Category, Points, Status badge, Open button).
    2. **Focus view**: 2-column grid (`minmax(0, 1fr) 295px`) — left main question card + feedback card; right sidebar with `Assessment overview` button, total score progress bar, current question status, `Previous` / `Next` buttons, and numbered jump grid (`#q-jump-grid`).
- **Strict English Functional UI:**
  - **ALL** functional UI text MUST be in clean English: navbar links, buttons (`Save & Grade`, `Save Draft`, `Reset`, `Previous`, `Next`, `Open`), tabs, badges, form labels, placeholders, error messages, alerts, and confirmation dialogs.
  - **Bilingual EN + CN** is ONLY used inside academic solution/explanation blocks (`explainEn` + `explainCn`) after grading.
- **No Emojis in Functional UI:**
  - Do **NOT** put emojis or decorative symbols (`⚙`, `⬆`, `⬇`, `📥`, `📤`, `↻`, `⏱ No Calculator`, etc.) on functional buttons, navbar items, or settings controls.

---

## 2. Global Navigation Bar (`pl-navbar.js`)

Every HTML page under `public/courses/` **MUST** include the shared navbar script right before `</body>`:

```html
<script defer src="/js/pl-navbar.js"></script>
</body>
```

- **Left side of `<nav class="pl-navbar">`:**
  - Brand link (`ParallelLearn` → `/dashboard.html`) — `pl-navbar.js` automatically upgrades it to the PrairieLearn hover animation (`ParallelLearn` slides up, `Go home ›` fades in underneath).
  - Course label link (`../courseportal.html`), `Assessments` overview button, `← Course Portal` link.
  - **Never** hardcode `https://parallelearn.pages.dev/dashboard`; always use `/dashboard.html` or relative paths.
- **Right side of `<nav>`:**
  - Do **NOT** manually render user bars, `Course Requests`, `Logout`, or static pills like `⏱ No Calculator`.
  - `pl-navbar.js` automatically mounts the PrairieLearn-style username dropdown (`Admin Console` for admins only, `Settings`, `Log out`), hides the `USER` role badge (displays `BETA` and `ADMIN` badges only), and attaches automatic cloud sync.
  - Only show a countdown timer pill (`#timer-pill`) when the assessment is actually a **timed exam** (`timeLimitMinutes > 0`).

---

## 3. Zero Prompt Leakage & Code Hygiene (Strict)

- **Never leave AI prompt text or internal metadata on the rendered page.** Forbidden strings include:
  - `No Calculator`, `No Lockdown`, `Canvas`, `Piazza`
  - Difficulty-quota labels: `20% Easy Tier`, `40% Medium Tier`, `Hard Tier (Part 1/2)`
  - Source references: `(Workbook P1.3)`, `Real Test 6 Q1`, `【補充】`, `【存疑】`, `速通`
  - AI meta-phrases: `ChatGPT`, `Claude`, `Gemini`, `按要求`, `提示词`
- **Originality Rule:** When inspired by a real exam, preserve the **same core concepts and grading rubric**, but significantly change the specific instructions, addresses, bit widths, molecules, numbers, or question formats (never duplicate a real exam verbatim).
- **JavaScript Hygiene:**
  - Never allow raw unescaped newlines inside single-quoted JS strings or regex literals (always use `'\n'`, `/\r?\n/`, `/[^\n]*/`).
  - Inside `new RegExp(...)` string/template literals, always double-escape (`\\s`, `\\w`, `\\b`, `\\(`, `\\)`).
  - Verify zero control characters (`< 0x20` other than `\t`, `\r`, `\n`, e.g., no `\x08` backspace) and zero JS `SyntaxError`s before saving.

---

## 4. Assessment Modes: Exam vs. Practice, Timer, Attempts & Answer Release

Standardize every assessment's `CONFIG` object so behavior is explicit and predictable:

```js
const CONFIG = {
  id: "course_module_slug",       // unique slug
  title: "Assessment Title",
  subtitle: "Concise academic scope (no prompt artifacts)",
  mode: "practice",               // "practice" | "exam"
  timeLimitMinutes: null,         // null (untimed) | integer (e.g. 50, 60)
  maxAttempts: null,              // null (unlimited) | integer (e.g. 1, 2)
  answerRelease: "immediate",     // "immediate" | "after_submit_all" | "hidden"
  trackFirstAttemptRed: false     // true for drills requiring persistent first-attempt error tracking
};
```

### Behavior Rules by Mode
1. **Practice Mode (`mode: "practice"`):**
   - `timeLimitMinutes: null`, `maxAttempts: null`, `answerRelease: "immediate"`.
   - Students can save, grade, view EN/CN explanations immediately, edit answers, and click `Reset` to restart.
2. **Exam Mode (`mode: "exam"`):**
   - `timeLimitMinutes`: e.g. `50` or `60`. Displays countdown timer in navbar; auto-submits and locks inputs on `00:00`.
   - `maxAttempts`: enforces per-question attempt counter (`attemptsUsed < maxAttempts`); disables input + `Save & Grade` once exhausted.
   - `answerRelease`:
     - `"immediate"`: show score + explanation right after grading each question.
     - `"after_submit_all"`: hide standard answer and explanations until the student clicks **Submit Exam** (or timer expires); show only `"Saved"` status while in progress.
     - `"hidden"`: record score/submission only; do not display solutions in the client UI (wait until an instructor switches release or publishes a solution version).
3. **First-Attempt Persistent Red Tracking (`trackFirstAttemptRed: true`):**
   - Each question state stores `firstAttempt: null` (reset to `null` only on `Reset`).
   - On the **first** grading (`handleSaveAndGrade` / `manualGradeAll`), lock `qs.firstAttempt = ok ? "pass" : "fail"` if `qs.firstAttempt === null`.
   - Students may still change answers and re-grade afterwards.
   - In the right-side jump grid (`#q-jump-grid`), if `qs.firstAttempt === "fail"`, **always apply `st-fail` (red)** until `Reset`, even if corrected on a later attempt. Do **not** add extra explanatory banners about this rule.
4. **Server-Side Release / Close Windows (Admin Console):**
   - Scheduled open (`release_at`) and close (`retract_at`) windows, visibility (`public` / `shared` / `private`), and status (`draft` / `testing` / `published` / `archived`) are controlled server-side in `Admin Console → Content Governance` (grouped by Course → Folder with batch schedule/retract) and enforced by `functions/courses/_middleware.js`.

---

## 5. Interactive Drawing / Diagram Questions

For circuit/datapath/FSM/pipeline modification or chemistry drawing questions:

- **Layered Canvas Architecture:**
  - Render the baseline vector schematic as an inline `<svg viewBox="0 0 W H">` inside `.sketch-bg` (`pointer-events: none`), with a transparent `<canvas>` positioned directly over it (`position: absolute; inset: 0; width: 100%; height: 100%`).
  - **Eraser MUST use `ctx.globalCompositeOperation = 'destination-out'`** so erasing removes only user ink and never damages the underlying schematic.
  - **Clear Ink** uses `ctx.clearRect(...)` (never fills opaque white over an SVG background).
- **Required Drawing Controls:**
  - Color swatches (default Red `#dc2626` for circuit additions), `Freehand` pen, `Straight Wire` line mode (for circuits/arrows), `Eraser`, `Undo` history stack, `Clear Ink`, touch/stylus support (`touch-action: none`), and optional written notes textarea.
- **Reference Solution & Self-Grading:**
  - Reveal a **Red-Pen Reference Solution SVG** with click-to-zoom modal (`zoom-modal`) + **TA Grading Checklist** self-grade point buttons (or combine with auto-graded control-signal/numerical sub-inputs).

---

## 6. Local Persistence & Cross-Device Cloud Sync Compatibility

`pl-navbar.js` and `functions/api/user/progress.js` automatically sync student progress across devices (1.5s debounced single-key auto-upload on `localStorage.setItem` + `?since=` incremental auto-download on every login/page load/refresh).

To stay **100% compatible** with smart question-level merging:

1. **Whitelisted `STORAGE_KEY` Prefix:**
   - Key **MUST** start with `parallelLearn:`, `pl:`, or `pl_` (e.g., `parallelLearn:cpen211:quiz6-partB:v3`, `pl_chem233_drill_05_eq_easy`).
2. **Supported State Shapes (choose one):**
   - **Array-based** (MCQ / Drills / Exams):
     ```js
     {
       view: "overview",
       currentIdx: 0,
       questions: [
         { qid: "q1", draft: "", submittedAnswer: null, status: "unanswered", firstAttempt: null, score: 0, drawingDataUrl: "", notes: "" }
       ]
     }
     ```
   - **Map-based** (Coding / Multi-part Assessments):
     ```js
     {
       view: "overview",
       currentIdx: 0,
       answers: {
         Q1: { score: null, saved: false, revealed: false, mcqValues: {}, ctrlValues: {}, calcValues: {}, drawingDataUrl: "", notes: "" }
       }
     }
     ```
3. **Smart Merge Guarantee:**
   - Unanswered/blank questions from one device will **never** overwrite answered questions on another device.
   - When both devices answered the same question, the **newer** submission wins (while preserving `firstAttempt: "fail"` if recorded).
4. **Payload Size Limit:**
   - Keep each `storage_key` value under **750 KB** (text/MCQ quizzes are typically 1–6 KB; keep sketchpad canvas dimensions reasonable, e.g., `900×420` or `840×280`).

---

## 7. Quick Prompt Snippet (Copy to Any AI When Authoring New Pages)

```text
Follow ParallelLearn's AI_AUTHORING_SPEC.md strictly:
1. Single self-contained HTML matching PrairieLearn Bootstrap 5.3 style (dark #212529 navbar, #0d6efd primary cards, Overview + 2-column Focus view with right sidebar & #q-jump-grid).
2. Include <script defer src="/js/pl-navbar.js"></script> before </body>. Do NOT add custom user bars, Course Requests, Logout, or "No Calculator" pills; use /dashboard.html and ../courseportal.html (no hardcoded domains).
3. All functional UI labels, buttons, badges, and alerts must be clean English with ZERO emojis. Bilingual EN/CN goes ONLY in solution explanations (explainEn / explainCn).
4. Zero prompt leakage: never include "No Calculator", "Easy/Medium/Hard Tier", "(Workbook ...)", "Real Test ...", or AI meta-text anywhere in the HTML/JS.
5. Configure CONFIG explicitly: mode ("practice" | "exam"), timeLimitMinutes, maxAttempts, answerRelease ("immediate" | "after_submit_all" | "hidden"), trackFirstAttemptRed (if true, lock firstAttempt on first grade and keep #q-jump-grid red on first-attempt errors until Reset).
6. For drawing questions, layer a transparent <canvas> over an inline SVG schematic using destination-out eraser, Freehand + Straight Wire tools, Undo, Clear Ink, click-to-zoom Red-Pen solution SVG, and self-grade rubric.
7. Use a whitelisted STORAGE_KEY prefix (parallelLearn:, pl:, or pl_) and standard questions[] or answers{} state shape so cross-device smart-merge cloud sync works automatically.
```

# Indonesian Language Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make Learning Lab fully usable in Indonesian at `/id/…`, with a Settings button for language and theme.

**Architecture:** One dictionary of interface text per language (English defines the keys). English content stays the source of structure; Indonesian files in `src/content/id/` hold only text and are overlaid on the English tree, falling back to English when missing. Page bodies move into language-aware views rendered by thin route files under `src/pages/` and `src/pages/id/`.

**Tech Stack:** Astro 7 content collections (glob loader), React 19 islands, TypeScript, Vitest, Playwright.

**Spec:** `docs/superpowers/specs/2026-12-13-indonesian-language-design.md`

## Global Constraints

- English addresses, text and behaviour stay exactly as they are; all existing tests keep passing unchanged except the theme test (Task 5 replaces the cycling theme button).
- Indonesian pages: the same paths under `/id/` (slugs stay English). Always build links with `url()` so `SITE_BASE` keeps working.
- Language names: "English", "Bahasa Indonesia". Site name "Learning Lab" in both.
- Lesson ids (and so progress keys) are identical in both languages.
- Indonesian decimals use a comma in prose and simulation readouts; code keeps dots.
- A missing Indonesian dictionary string must fail `npm run check`.
- Interface copy: use the Indonesian strings in the **Copy table** at the end of this plan verbatim; tests assert them.

## Review Focus

1. A lesson with no Indonesian file, opened at `/id/…` → English lesson text with the Indonesian notice on top, Indonesian interface around it, quiz still works, and the article has `lang="en"`. (Task 2 unit, Task 6 manual check)
2. Switching language on a page with a `#chapter` anchor or on the 404 page → lands on the same page in the other language, never a 404. (Task 5)
3. Completing a lesson in one language → shown as Completed on both the English and the Indonesian subject pages. (Task 6)
4. Indonesian exercise with an Indonesian `expected` output (e.g. `Ada berusia 16 tahun`) → counts as correct; the English exercise is unaffected. (Task 6)
5. 375 px phone, Indonesian (longer words) → header with Settings and menu buttons, subject page and lesson page have no sideways scroll; the Settings panel fits on screen. (Task 5)

---

## Task 1: Language basics and interface dictionaries

**Files:**
- Create: `src/i18n/locales.ts`, `src/i18n/paths.ts`, `src/i18n/en.ts`, `src/i18n/id.ts`, `src/i18n/index.ts`
- Modify: `src/lib/physics/uniform-motion.ts` (`formatQuantity` gets a `lang` parameter)
- Test: `tests/unit/i18n.test.ts`, `tests/unit/uniform-motion.test.ts`

**Interfaces:**
- Produces (`locales.ts`): `LANGS = ['en', 'id'] as const`, `type Lang`, `DEFAULT_LANG: Lang = 'en'`, `LANG_NAMES: Record<Lang, string>`, `isLang(value: string | undefined): value is Lang`.
- Produces (`paths.ts`): `localizePath(path: string, lang: Lang): string` (unlocalized path in, e.g. `/physics/` → `/id/physics/`; `/` → `/id/`; English unchanged; keeps `#hash`), `href(path: string, lang: Lang): string` = `url(localizePath(path, lang))`, `langFromPath(pathname: string, base = import.meta.env.BASE_URL): Lang` (`'id'` when the path after `base` starts with `id/`, else `'en'`).
- Produces (`en.ts`/`id.ts`/`index.ts`): `en` object of all interface strings (plain strings, or functions for strings with numbers); `type Dictionary` derived from `en` with literal strings widened to `string`; `id: Dictionary`; `t(lang: Lang): Dictionary`. Keys are the implementer's choice, grouped by area (`nav`, `footer`, `home`, `subject`, `lesson`, `progress`, `quiz`, `code`, `sim`, `settings`, `notFound`). This task adds every row of the Copy table; later tasks only use them.
- Produces: `formatQuantity(value: number, decimals = 1, lang: Lang = 'en'): string` (Indonesian: decimal comma; minus sign and "no −0.0" rules unchanged).

- [ ] **Step 1: Write failing tests** in `tests/unit/i18n.test.ts`:
  - `localizePath('/', 'id')` → `'/id/'`; `localizePath('/physics/kinematics/uniform-linear-motion/', 'id')` → `'/id/physics/kinematics/uniform-linear-motion/'`; `localizePath('/mathematics/#algebra', 'id')` → `'/id/mathematics/#algebra'`; `localizePath('/physics/', 'en')` → `'/physics/'`.
  - `isLang('id')` true, `isLang('fr')` and `isLang(undefined)` false.
  - `langFromPath('/id/physics/', '/')` → `'id'`; `langFromPath('/Math/id/', '/Math/')` → `'id'`; `langFromPath('/identity/', '/')` → `'en'`; `langFromPath('/', '/')` → `'en'`.
  - every key of `t('en')` exists in `t('id')`, and no Indonesian string value is empty (call functions with sample numbers).
  - `t('id').quiz.result(3, 5, 0.6)`-style function strings: `"Kamu menjawab benar 3 dari 5 soal (60%)"`; `t('en')` equivalent `"You got 3 of 5 right (60%)"`. (Use your key names; assert these exact outputs.)
  - in `uniform-motion.test.ts`: `formatQuantity(2, 1, 'id')` → `'2,0'`; `formatQuantity(-10, 1, 'id')` → `'−10,0'`; `formatQuantity(-0.04, 1, 'id')` → `'0,0'`; existing English tests unchanged.
- [ ] **Step 2:** `npx vitest run tests/unit/i18n.test.ts tests/unit/uniform-motion.test.ts` → FAIL (modules missing).
- [ ] **Step 3: Implement** the files above; fill both dictionaries from the Copy table.
- [ ] **Step 4:** `npx vitest run` → all pass; `npx astro check` → 0 errors.
- [ ] **Step 5: Commit** "Add language basics and interface dictionaries".

## Task 2: Indonesian content collections, overlay and validation

**Files:**
- Modify: `src/lib/content-schema.ts`, `src/content.config.ts`, `src/lib/content-model.ts`, `src/lib/content.ts`
- Create: `src/content/id/subjects/{programming,mathematics,physics}.yaml`, `src/content/id/chapters/{programming/basics,mathematics/algebra,physics/kinematics}.yaml`
- Test: `tests/unit/content-model.test.ts`

**Interfaces:**
- Produces (`content-schema.ts`): `textTranslationSchema` = `{ title: string, description: string }` (subjects, chapters); `lessonTranslationSchema` = `lessonSchema` picked to `title`, `description`, `objectives`, `quiz` (same rules as English, incl. the answer-in-options check).
- Produces (`content.config.ts`): collections `subjectsId` (`src/content/id/subjects`, `*.yaml`), `chaptersId` (`src/content/id/chapters`, `*/*.yaml`), `lessonsId` (`src/content/id/lessons`, `**/*.{md,mdx}`). The English globs must not pick up `src/content/id/**` (their bases are separate folders, so they don't).
- Produces (`content-model.ts`):
  - `LessonInfo` gains `translated: boolean` (always `true` for English); `href` is language-specific.
  - `interface Translation { title: string; description: string }`, `interface LessonTranslation extends Translation { objectives: string[]; hasQuiz: boolean }`.
  - `applyTranslations(base: { subjects; chapters; lessons }, tr: { subjects: Map<string, Translation>; chapters: Map<string, Translation>; lessons: Map<string, LessonTranslation> }, lang: Lang): { subjects; chapters; lessons }` overlays text, sets `translated`, rewrites each lesson `href` with `href(path, lang)`.
  - `validateTranslations(base, tr, baseHasQuiz: Map<string, boolean>): void` throws `Content problems found:` listing each `Indonesian file "<id>" has no English original.` and `Lesson "<id>": the English and Indonesian versions must both have a quiz, or both have none.`
- Produces (`content.ts`): `getSubjects(lang?: Lang)`, `getSubjectTree(subjectId: string, lang?: Lang)`, `getAllLessons(lang?: Lang)`, `getLessonEntry(id: string, lang?: Lang): Promise<{ entry: LessonEntry; translated: boolean }>`. `lang` defaults to `'en'`; one cached index per language. English results identical to today.

- [ ] **Step 1: Write failing tests** for `applyTranslations` and `validateTranslations`: an overlaid lesson gets the Indonesian title, `translated: true` and `href` `/id/…`; a lesson without translation keeps the English title with `translated: false` and an `/id/…` href; chapter/subject text overlays, falling back to English when absent; order and duration always come from English; an orphan translation throws naming its id; a quiz mismatch (either direction) throws naming the lesson.
- [ ] **Step 2:** run → FAIL.
- [ ] **Step 3: Implement**; add the six Indonesian subject/chapter YAML files (Copy table, "Content names").
- [ ] **Step 4:** update the one caller of `getLessonEntry` (`src/pages/[subject]/[chapter]/[lesson].astro`) to the new return shape; `npx vitest run` and `npx astro check` pass; `npm run build` succeeds and the existing e2e suite still passes.
- [ ] **Step 5: Commit** "Add Indonesian content collections with English fallback".

## Task 3: Indonesian pages and translated layouts

**Files:**
- Create: `src/views/HomeView.astro`, `src/views/SubjectView.astro`, `src/views/LessonView.astro` (bodies moved from today's pages, plus a `lang: Lang` prop)
- Modify: `src/pages/index.astro`, `src/pages/[subject]/index.astro`, `src/pages/[subject]/[chapter]/[lesson].astro`, `src/pages/404.astro` → thin routes rendering the views with `lang="en"`
- Create: `src/pages/id/index.astro`, `src/pages/id/[subject]/index.astro`, `src/pages/id/[subject]/[chapter]/[lesson].astro` → the same views with `lang="id"`
- Modify: `src/layouts/BaseLayout.astro`, `src/layouts/LessonLayout.astro`, `src/components/layout/{Header,Footer,Breadcrumbs,LessonSidebar,PrevNext}.astro`, `src/components/layout/ResetProgressButton.tsx`, `src/components/progress/{LessonStatusBadge,SubjectProgress}.tsx`, `src/components/quiz/MarkCompleteButton.tsx`
- Test: `tests/e2e/i18n-pages.spec.ts`

**Interfaces:**
- Consumes: Task 1 `t`, `href`, `LANGS`; Task 2 `getSubjects/getSubjectTree/getAllLessons/getLessonEntry(…, lang)`.
- Produces: `BaseLayout` props gain `lang: Lang` and `path: string` (the page's unlocalized path, e.g. `/physics/`); it sets `<html lang>`, emits `<link rel="alternate" hreflang="en|id" href=…>` for both languages and passes `lang`/`path` to `Header` (Task 5 uses them). Every island listed above takes `lang: Lang`.
- `LessonLayout` shows, when `lesson.translated === false` and `lang === 'id'`, a notice `<p data-translation-notice>` with the Copy-table text, and wraps the lesson body in `lang="en"`.
- 404: one page; English block then Indonesian block (Copy table), each with its own home link (`/` and `/id/`); `lang="en"` on the page, `lang="id"` on the Indonesian block.

- [ ] **Step 1: Write failing e2e tests** in `tests/e2e/i18n-pages.spec.ts`:
  - `/id/` has `<html lang="id">`, the heading "Belajar langkah demi langkah, sambil mencoba langsung.", three subject cards named "Pemrograman", "Matematika", "Fisika", each linking under `/id/`.
  - `/id/physics/` shows "Kinematika", "Bab 1", "1 bab · 1 pelajaran · sekitar … menit", the badge "Belum dimulai", and the lesson link goes to `/id/physics/kinematics/uniform-linear-motion/`.
  - an Indonesian lesson page shows breadcrumbs "Fisika › Kinematika › …", "Yang akan kamu pelajari", "Uji pemahamanmu"; its `head` has alternates for `en` and `id`.
  - footer on `/id/` shows "Atur ulang kemajuan".
  - `/` is unchanged: `<html lang="en">`, "Learn step by step, by doing.".
  - `/404.html` shows both "Page not found" and "Halaman tidak ditemukan".
  - 375 px: `/id/physics/kinematics/uniform-linear-motion/` has no page overflow.
- [ ] **Step 2:** `npm run build && npx playwright test tests/e2e/i18n-pages.spec.ts --trace off` → FAIL.
- [ ] **Step 3: Implement** the views, routes and translated components.
- [ ] **Step 4:** build, then the full e2e suite → all pass (English tests unchanged); `npx astro check` 0 errors.
- [ ] **Step 5: Commit** "Add Indonesian pages and translate layouts".

## Task 4: Translate the quiz, code runner and simulation

**Files:**
- Modify: `src/components/quiz/Quiz.tsx`, `src/components/code/{CodeRunner,CodeEditor}.tsx`, `src/components/content/CodeRunner.astro`, `src/lib/runner/run-code.ts`, `src/components/sims/{UniformMotionSim,LineChart,SimSlider}.tsx`, `src/components/content/Simulation.astro`, `src/layouts/LessonLayout.astro`
- Test: `tests/e2e/i18n-islands.spec.ts`

**Interfaces:**
- `RunResult` gains `errorKind?: 'timeout' | 'python-load' | 'runtime'`; `TIMEOUT_MESSAGE`/`PYTHON_LOAD_ERROR` are removed from `run-code.ts`. `CodeRunner` shows our own messages from the dictionary by `errorKind`; runtime errors show the language's own text.
- `Quiz`, `CodeRunner`, `UniformMotionSim` take `lang: Lang`. The MDX wrappers `CodeRunner.astro` and `Simulation.astro` pass `lang={langFromPath(Astro.url.pathname)}` (Task 1), so authors never write `lang` and the remark plugin is unchanged.
- Simulation readout uses `formatQuantity(…, lang)`.

- [ ] **Step 1: Write failing e2e tests** in `tests/e2e/i18n-islands.spec.ts`, independent of lesson wording:
  - Quiz on `/id/…/variables-and-data-types/`: "Soal 1 dari 5"; after choosing any option, either "Benar!" or "Belum tepat." is shown and the button reads "Soal berikutnya".
  - Code runner on the same page: toolbar has "Jalankan" and "Atur ulang"; panel shows "Keluaran" and "Tekan Jalankan untuk melihat hasil kode ini."; replacing the first JavaScript block's code with `while (true) {}` and running shows "Kodemu berjalan terlalu lama — apakah ada perulangan tanpa akhir?".
  - Simulation on `/id/physics/…`: labels "Posisi awal x₀", "Kecepatan v", "Waktu t"; buttons "Putar", "Atur ulang"; readout `x = x₀ + v·t = 0 + 2,0 · 0,0 = 0,0 m`; graph named /Grafik posisi–waktu/.
  - The English pages still say "Run", "Question 1 of 5", `… = 0 + 2.0 · 0.0 = 0.0 m` (already covered by existing tests: run them).
- [ ] **Step 2:** build + run → FAIL.
- [ ] **Step 3: Implement.**
- [ ] **Step 4:** full unit + e2e suites pass; `npx astro check` 0 errors.
- [ ] **Step 5: Commit** "Translate the quiz, code runner and simulation".

## Task 5: Settings button (language and theme)

**Files:**
- Create: `src/components/layout/SettingsMenu.tsx`
- Delete: `src/components/layout/ThemeToggle.tsx`
- Modify: `src/components/layout/Header.astro`, `src/lib/theme.ts` (drop `nextPreference` if unused, with its test)
- Test: `tests/e2e/settings.spec.ts`; update the theme test in `tests/e2e/navigation.spec.ts`

**Interfaces:**
- Consumes: Task 1 `LANGS`, `LANG_NAMES`, `href`, `t`; Task 3 `Header` props `lang`, `path`; existing `readPreference`, `applyTheme`, `watchSystemTheme`.
- Produces: `SettingsMenu({ lang, path }: { lang: Lang; path: string })`: an icon button (gear, `aria-label` and `title` "Settings"/"Pengaturan", `aria-expanded`, `aria-controls`) toggling a panel with:
  - a "Language"/"Bahasa" group of links, one per language, `hreflang`, `lang`, `href={href(path, l)}`, current one `aria-current="true"` with a check mark;
  - a "Theme"/"Tema" `radiogroup` with Light/Dark/System (localized), checked = saved preference; choosing one applies and saves it.
  - Escape closes and focuses the button; a click outside closes; the panel stays within a 375 px viewport.
- The header shows `SettingsMenu` on all sizes, before the mobile subjects menu button.

- [ ] **Step 1: Write failing e2e tests** in `tests/e2e/settings.spec.ts`:
  - On `/physics/kinematics/uniform-linear-motion/`, click "Settings", choose "Bahasa Indonesia" → URL ends `/id/physics/kinematics/uniform-linear-motion/`; open "Pengaturan", choose "English" → back to the English page.
  - On `/mathematics/` the switch goes to `/id/mathematics/`; on `/` to `/id/`.
  - Theme: open Settings, choose "Dark" → `html` has class `dark`; reload → still dark; choose "Light" → no `dark` class.
  - Keyboard: focus the Settings button, Enter opens, Tab reaches the language links and theme radios, Escape closes and focus is back on the button (`aria-expanded="false"`).
  - 375 px on `/id/…/uniform-linear-motion/`: opening the panel causes no page overflow and the panel's bounding box is inside the viewport.
  - Replace the cycling-button test in `navigation.spec.ts` with the theme case above (keep its "survives reload" assertion).
- [ ] **Step 2:** build + run → FAIL.
- [ ] **Step 3: Implement**; remove `ThemeToggle.tsx`.
- [ ] **Step 4:** full unit + e2e suites pass; `npx astro check` 0 errors.
- [ ] **Step 5: Commit** "Add a Settings button for language and theme".

## Task 6: Indonesian lessons and authoring guide

**Files:**
- Create: `src/content/id/lessons/programming/basics/variables-and-data-types.mdx`, `src/content/id/lessons/mathematics/algebra/linear-equations.mdx`, `src/content/id/lessons/physics/kinematics/uniform-linear-motion.mdx`
- Modify: `docs/authoring-guide.md` (new section "Translating into Indonesian"), `README.md` (one line under "What's inside")
- Test: `tests/e2e/i18n-lessons.spec.ts`

**Interfaces:**
- Consumes: Task 2 `lessonTranslationSchema` (frontmatter: title, description, objectives, quiz), Task 4 runnable code and `<Simulation name="uniform-motion" />`.
- Each file is a full translation of its English lesson: same sections in the same order, same examples, same number of quiz questions; code keeps keywords but comments and printed text are Indonesian, and each exercise's `expected` matches what its Indonesian starter code should print once fixed. Indonesian decimals in prose (`{,}` inside math).

- [ ] **Step 1: Write failing e2e tests** in `tests/e2e/i18n-lessons.spec.ts`:
  - Each `/id/` lesson shows its Indonesian title (`Variabel dan Tipe Data`, `Persamaan Linear`, `Gerak Lurus Beraturan`) and no `[data-translation-notice]`.
  - Linear equations (id) contains rendered KaTeX (`.katex` count > 0).
  - Answering the Indonesian Variables quiz with its correct answers shows "Pelajaran selesai!", and both `/programming/` and `/id/programming/` then show the lesson as Completed / "Selesai".
  - The Indonesian Python exercise, fixed so it prints `Ada berusia 16 tahun`, shows "✓ Benar! Keluaranmu sesuai.".
  - The simulation is present on the Indonesian physics lesson.
- [ ] **Step 2:** build + run → FAIL (fallback notice shown, English titles).
- [ ] **Step 3: Write the three lessons**, the guide section (where files go, what to translate, what stays English, fallback, the build errors) and the README line.
- [ ] **Step 4:** full unit + e2e suites (`--repeat-each 3`) pass; `npx astro check` 0 errors.
- [ ] **Step 5: Manual check (Review Focus 1):** temporarily move one Indonesian lesson out of `src/content/id/`, build, open it at `/id/…`: notice shown, `lang="en"` on the body, quiz works. Restore the file. Also confirm an Indonesian file with no English original fails the build with its name.
- [ ] **Step 6: Commit** "Add the Indonesian lessons and translation guide".

---

## Copy table

### Content names
| English | Indonesian |
|---|---|
| Programming / Mathematics / Physics | Pemrograman / Matematika / Fisika |
| Basics / Algebra / Kinematics | Dasar-Dasar / Aljabar / Kinematika |
| Variables & data types / Linear equations / Uniform linear motion (lesson titles) | Variabel dan Tipe Data / Persamaan Linear / Gerak Lurus Beraturan |
Subject and chapter descriptions: translate the English YAML descriptions.

### Interface
| Area | English | Indonesian |
|---|---|---|
| site | Learn programming, mathematics and physics step by step. | Belajar pemrograman, matematika, dan fisika langkah demi langkah. |
| nav | Skip to content | Langsung ke konten |
| nav | Subjects · Subjects menu | Mata pelajaran · Menu mata pelajaran |
| nav | Home | Beranda |
| settings | Settings · Language · Theme | Pengaturan · Bahasa · Tema |
| settings | Light · Dark · System | Terang · Gelap · Sistem |
| footer | Your progress is saved in this browser only. | Kemajuan belajarmu hanya tersimpan di browser ini. |
| footer | Reset progress | Atur ulang kemajuan |
| footer | Reset progress for every lesson? Your completed lessons and quiz scores saved in this browser will be erased. | Atur ulang kemajuan semua pelajaran? Pelajaran yang sudah selesai dan nilai kuis yang tersimpan di browser ini akan dihapus. |
| home | Learn step by step, by doing. | Belajar langkah demi langkah, sambil mencoba langsung. |
| home | Clear explanations, worked examples, code you can run and simulations you can play with. Choose a subject to begin. | Penjelasan yang jelas, contoh soal, kode yang bisa dijalankan, dan simulasi yang bisa dicoba. Pilih mata pelajaran untuk memulai. |
| home | Start learning → | Mulai belajar → |
| subject | {n} chapter(s) · {n} lesson(s) · about {m} min | {n} bab · {n} pelajaran · sekitar {m} menit |
| subject | Chapter {n} | Bab {n} |
| subject | {m} min | {m} menit |
| subject | Lessons for this chapter are coming soon. | Pelajaran untuk bab ini segera hadir. |
| progress | {x} of {n} lesson(s) completed | {x} dari {n} pelajaran selesai |
| progress | Not started · In progress · Completed | Belum dimulai · Sedang dipelajari · Selesai |
| lesson | Basic · Intermediate | Dasar · Menengah |
| lesson | What you’ll learn | Yang akan kamu pelajari |
| lesson | In this chapter: {chapter} · Lessons in this chapter | Di bab ini: {chapter} · Pelajaran di bab ini |
| lesson | Breadcrumb · Lesson navigation | Navigasi jejak · Navigasi pelajaran |
| lesson | ← Previous lesson · Next lesson → | ← Pelajaran sebelumnya · Pelajaran berikutnya → |
| lesson | Previous lesson: {t} · Next lesson: {t} (aria) | Pelajaran sebelumnya: {t} · Pelajaran berikutnya: {t} |
| lesson | Check your understanding | Uji pemahamanmu |
| lesson | Answer the questions to complete this lesson. You need {p}% to pass. | Jawab pertanyaan berikut untuk menyelesaikan pelajaran ini. Kamu perlu {p}% untuk lulus. |
| lesson | Finished this lesson? · Mark it as complete to track your progress. | Sudah selesai mempelajarinya? · Tandai selesai untuk mencatat kemajuanmu. |
| lesson | Mark as complete · ✓ Completed | Tandai selesai · ✓ Selesai |
| lesson | (notice, id only) | Pelajaran ini belum tersedia dalam Bahasa Indonesia, jadi ditampilkan dalam bahasa Inggris. |
| quiz | Question {i} of {n} | Soal {i} dari {n} |
| quiz | Correct! · Not quite. | Benar! · Belum tepat. |
| quiz | Next question · See results | Soal berikutnya · Lihat hasil |
| quiz | Your result | Hasilmu |
| quiz | You got {c} of {n} right ({p}%) | Kamu menjawab benar {c} dari {n} soal ({p}%) |
| quiz | Lesson completed! · Great work. Your progress has been saved. | Pelajaran selesai! · Kerja bagus! Kemajuanmu sudah disimpan. |
| quiz | This lesson stays completed. · Your best score is kept. Review the lesson and try again any time. | Pelajaran ini tetap selesai. · Nilai terbaikmu tetap disimpan. Ulangi pelajaran dan coba lagi kapan saja. |
| quiz | You need {p}% to complete this lesson. · Read the explanations, review the lesson and try again. | Kamu perlu {p}% untuk menyelesaikan pelajaran ini. · Baca penjelasannya, ulangi pelajaran, lalu coba lagi. |
| quiz | Try again · Next lesson: {t} → | Coba lagi · Pelajaran berikutnya: {t} → |
| code | Exercise · Reset · Run | Latihan · Atur ulang · Jalankan |
| code | Put back the original code · Run (Ctrl/⌘ + Enter) | Kembalikan kode awal · Jalankan (Ctrl/⌘ + Enter) |
| code | {Language} code editor | Editor kode {Language} |
| code | Output · Ctrl/⌘ + Enter to run · Esc then Tab to leave the editor | Keluaran · Ctrl/⌘ + Enter untuk menjalankan · Esc lalu Tab untuk keluar dari editor |
| code | Loading Python… (first time only, this can take a few seconds) | Memuat Python… (hanya pertama kali, bisa memakan waktu beberapa detik) |
| code | Running… · Press Run to see what this code does. · (no output) | Menjalankan… · Tekan Jalankan untuk melihat hasil kode ini. · (tidak ada keluaran) |
| code | ✓ Correct! Your output matches. | ✓ Benar! Keluaranmu sesuai. |
| code | Not yet. Fix the error above, then run again. | Belum. Perbaiki kesalahan di atas, lalu jalankan lagi. |
| code | Not yet. Compare your output with the expected output: · Expected · Yours | Belum. Bandingkan keluaranmu dengan keluaran yang diharapkan: · Diharapkan · Punyamu |
| code | Show hint · Hint: | Lihat petunjuk · Petunjuk: |
| code | Your code took too long — is there an infinite loop? | Kodemu berjalan terlalu lama — apakah ada perulangan tanpa akhir? |
| code | Python couldn't be loaded. Check your connection and press Run to try again. | Python tidak dapat dimuat. Periksa koneksimu, lalu tekan Jalankan untuk mencoba lagi. |
| code | Something went wrong while running your code. | Terjadi kesalahan saat menjalankan kodemu. |
| sim | Simulation: uniform motion · Change the values, then press Play. | Simulasi: gerak lurus beraturan · Ubah nilainya, lalu tekan Putar. |
| sim | Starting position x₀ · Velocity v · Time t | Posisi awal x₀ · Kecepatan v · Waktu t |
| sim | metres · metres per second · seconds (slider value text) | meter · meter per detik · detik |
| sim | Play · Pause · Reset | Putar · Jeda · Atur ulang |
| sim | start · The car reached the end of the track. | awal · Mobil sudah sampai di ujung lintasan. |
| sim | Track from −50 m to 50 m. The car starts at {a} m and is now at {b} m. | Lintasan dari −50 m sampai 50 m. Mobil mulai di {a} m dan sekarang di {b} m. |
| sim | Position–time graph · slope = velocity | Grafik posisi–waktu · kemiringan = kecepatan |
| sim | Velocity–time graph · shaded area = Δx | Grafik kecepatan–waktu · luas daerah berarsir = Δx |
| sim | (graph descriptions for screen readers) | translate the English sentences, keeping the numbers |
| 404 | Page not found · This page doesn’t exist or may have moved. Pick a subject from the home page to keep learning. · Go to the home page | Halaman tidak ditemukan · Halaman ini tidak ada atau sudah dipindahkan. Pilih mata pelajaran dari beranda untuk lanjut belajar. · Ke beranda |

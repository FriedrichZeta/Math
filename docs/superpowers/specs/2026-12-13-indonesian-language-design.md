# Indonesian language — design

Date: 2026-12-13 · Status: approved in conversation ("Everything", plus a Settings button)

## Intent

Make Learning Lab fully usable in Indonesian, so students who read Indonesian more
comfortably can learn without leaving their language. English stays as it is.

## Goals

- Every piece of text has an Indonesian version: interface, subject and chapter names,
  and the three sample lessons including quizzes and code exercises.
- A **Settings** button in the header lets anyone change the language (and the theme).
- Switching language keeps you on the same page.
- Adding Indonesian content later needs no code: a second file next to the English one.

## Non-goals

- Guessing the language from the browser, or remembering it between visits. The address
  is the choice: English at `/…`, Indonesian at `/id/…`.
- Translated page addresses (slugs stay English, e.g. `/id/physics/kinematics/uniform-linear-motion/`).
- Translating error messages produced by JavaScript or Python themselves (a `NameError`
  stays a `NameError`). Our own messages around them are translated.
- More languages now. The design must allow a third language without restructuring.

## Anti-goals

- A half-translated page that mixes languages without saying so.
- Breaking existing English links or losing saved progress.
- A translation drifting from the English structure (different lesson order, a quiz
  missing in one language) without the build saying so.

## Decisions

### Addresses and language

- English: unchanged (`/`, `/programming/`, `/programming/basics/variables-and-data-types/`).
- Indonesian: the same paths under `/id/`.
- `<html lang>` matches the page; each page links its other-language version with
  `<link rel="alternate" hreflang>`.
- Language names: "English" and "Bahasa Indonesia". The site name "Learning Lab" stays in both.

### Settings button

- A gear icon button in the header (desktop and mobile), labelled "Settings" / "Pengaturan".
- It opens a small panel with:
  - **Language**: English · Bahasa Indonesia. Each is a link to the same page in that
    language; the current one is marked. Works without JavaScript once the panel is open.
  - **Theme**: Light · Dark · System, as a radio group (replaces today's cycling theme button).
- Escape or a click outside closes it and returns focus to the button. Fully keyboard usable.

### Content

- English files are the source of truth for structure: which subjects, chapters and
  lessons exist, their order, icon, duration and level.
- Indonesian files live in a mirror folder and hold only the text:
  - `src/content/id/subjects/{subject}.yaml`: title, description
  - `src/content/id/chapters/{subject}/{chapter}.yaml`: title, description
  - `src/content/id/lessons/{subject}/{chapter}/{lesson}.mdx`: title, description,
    objectives, quiz, and the lesson body
- Progress is keyed by the lesson's path, which is the same in both languages, so it is shared.
- Missing translation: subject/chapter names fall back to English; a lesson falls back to
  the English text with a short Indonesian notice at the top ("Pelajaran ini belum tersedia
  dalam Bahasa Indonesia…"), and the article is marked `lang="en"`.
- The build fails, naming the file, when:
  - an Indonesian file has no English original;
  - an Indonesian lesson has no quiz but the English one does, or the other way round;
  - (as today) a quiz answer isn't one of its options.

### Interface text

- All interface strings live in one dictionary per language. The English dictionary
  defines the keys; a missing Indonesian string is a type error (`npm run check` fails).
- Strings with numbers are small functions (e.g. "2 of 5 right"), so word order and
  plurals can differ per language (Indonesian has no plural "s").
- Islands receive the page language as a prop.

### Numbers

- Indonesian uses a decimal comma: simulation readouts and tooltips show `2,0 m/s`;
  Indonesian lesson prose uses commas (`{,}` inside math so KaTeX spaces it correctly).
- Code keeps dots (it is code).

### 404 page

- One page (hosts serve a single `404.html`), with the message in both languages.

## Approaches considered

1. **Mirror folders with text-only translation files** (chosen). Structure lives in one
   place, so order and quizzes can't drift; authors copy a file and translate it.
2. Language folders for everything (`content/en/…`, `content/id/…`), each complete.
   Simple to read, but structure is duplicated and drifts; moving English files would
   also change lesson ids and erase saved progress.
3. Astro's built-in i18n routing. It only handles addresses; we would still need all of
   the above, and it adds rules about the default language we don't need.

## Left to the builder

- Exact Indonesian wording (written to be natural for Indonesian high-school students;
  standard school terms such as *gerak lurus beraturan (GLB)*, *persamaan linear*,
  *variabel*, *tipe data*).
- Component and file names, the shape of the dictionary helpers.
- Tests: unit tests for path helpers, the merge/fallback logic and validation; end-to-end
  tests for switching language from Settings, an Indonesian lesson with quiz and code
  exercise, shared progress, the Settings panel with the keyboard, and 375 px phones.

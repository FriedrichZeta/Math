/**
 * English interface text. This file defines the keys: every other language must
 * provide the same ones (checked by TypeScript). Sentences with numbers are functions,
 * so each language can order words and handle plurals its own way.
 */
const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

export const en = {
  siteDescription: 'Learn programming, mathematics and physics step by step.',
  nav: {
    skip: 'Skip to content',
    subjects: 'Subjects',
    subjectsMenu: 'Subjects menu',
    home: 'Home',
  },
  settings: {
    button: 'Settings',
    language: 'Language',
    theme: 'Theme',
    light: 'Light',
    dark: 'Dark',
    system: 'System',
  },
  footer: {
    saved: 'Your progress is saved in this browser only.',
    reset: 'Reset progress',
    resetConfirm:
      'Reset progress for every lesson? Your completed lessons and quiz scores saved in this browser will be erased.',
  },
  home: {
    heading: 'Learn step by step, by doing.',
    intro:
      'Clear explanations, worked examples, code you can run and simulations you can play with. Choose a subject to begin.',
    start: 'Start learning →',
  },
  subject: {
    summary: (chapters: number, lessons: number, minutes: number) =>
      `${plural(chapters, 'chapter', 'chapters')} · ${plural(lessons, 'lesson', 'lessons')} · about ${minutes} min`,
    chapter: (n: number) => `Chapter ${n}`,
    minutes: (m: number) => `${m} min`,
    comingSoon: 'Lessons for this chapter are coming soon.',
  },
  progress: {
    completedCount: (done: number, total: number) =>
      `${done} of ${total} ${total === 1 ? 'lesson' : 'lessons'} completed`,
    notStarted: 'Not started',
    inProgress: 'In progress',
    completed: 'Completed',
  },
  lesson: {
    basic: 'Basic',
    intermediate: 'Intermediate',
    objectives: 'What you’ll learn',
    inChapter: (chapter: string) => `In this chapter: ${chapter}`,
    chapterLessons: 'Lessons in this chapter',
    breadcrumb: 'Breadcrumb',
    navigation: 'Lesson navigation',
    previous: '← Previous lesson',
    next: 'Next lesson →',
    previousLabel: (title: string) => `Previous lesson: ${title}`,
    nextLabel: (title: string) => `Next lesson: ${title}`,
    quizTitle: 'Check your understanding',
    quizIntro: (percent: number) => `Answer the questions to complete this lesson. You need ${percent}% to pass.`,
    finishedTitle: 'Finished this lesson?',
    finishedText: 'Mark it as complete to track your progress.',
    markComplete: 'Mark as complete',
    markedComplete: '✓ Completed',
    notTranslated: 'This lesson is not available in English yet.',
  },
  quiz: {
    progress: (index: number, total: number) => `Question ${index} of ${total}`,
    correct: 'Correct!',
    wrong: 'Not quite.',
    next: 'Next question',
    seeResults: 'See results',
    resultTitle: 'Your result',
    result: (correct: number, total: number, percent: number) =>
      `You got ${correct} of ${total} right (${percent}%)`,
    passedTitle: 'Lesson completed!',
    passedText: 'Great work. Your progress has been saved.',
    keptTitle: 'This lesson stays completed.',
    keptText: 'Your best score is kept. Review the lesson and try again any time.',
    failedTitle: (percent: number) => `You need ${percent}% to complete this lesson.`,
    failedText: 'Read the explanations, review the lesson and try again.',
    retry: 'Try again',
    nextLesson: (title: string) => `Next lesson: ${title} →`,
  },
  code: {
    exercise: 'Exercise',
    reset: 'Reset',
    resetTitle: 'Put back the original code',
    run: 'Run',
    runTitle: 'Run (Ctrl/⌘ + Enter)',
    editorLabel: (language: string) => `${language} code editor`,
    output: 'Output',
    keys: 'Ctrl/⌘ + Enter to run · Esc then Tab to leave the editor',
    loadingPython: 'Loading Python… (first time only, this can take a few seconds)',
    running: 'Running…',
    idle: 'Press Run to see what this code does.',
    noOutput: '(no output)',
    correct: '✓ Correct! Your output matches.',
    fixError: 'Not yet.',
    fixErrorText: 'Fix the error above, then run again.',
    compare: 'Not yet. Compare your output with the expected output:',
    expected: 'Expected',
    yours: 'Yours',
    showHint: 'Show hint',
    hint: 'Hint:',
    timeout: 'Your code took too long — is there an infinite loop?',
    pythonLoadError: "Python couldn't be loaded. Check your connection and press Run to try again.",
    runtimeError: 'Something went wrong while running your code.',
  },
  sim: {
    title: 'Simulation: uniform motion',
    instructions: 'Change the values, then press Play.',
    startPosition: 'Starting position x₀',
    velocity: 'Velocity v',
    time: 'Time t',
    metres: (value: string) => `${value} metres`,
    metresPerSecond: (value: string) => `${value} metres per second`,
    seconds: (value: string) => `${value} seconds`,
    play: 'Play',
    pause: 'Pause',
    reset: 'Reset',
    start: 'start',
    reachedEnd: 'The car reached the end of the track.',
    track: (start: string, now: string) =>
      `Track from −50 m to 50 m. The car starts at ${start} m and is now at ${now} m.`,
    positionGraph: 'Position–time graph',
    positionGraphHint: 'slope = velocity',
    velocityGraph: 'Velocity–time graph',
    velocityGraphHint: 'shaded area = Δx',
    positionGraphDescription: (x0: string, v: string, tEnd: string) =>
      `Position–time graph: a straight line starting at ${x0} m with slope ${v} m/s, until t = ${tEnd} s.`,
    velocityGraphDescription: (v: string, tEnd: string, t: string, dx: string) =>
      `Velocity–time graph: a horizontal line at ${v} m/s until t = ${tEnd} s. The shaded area up to t = ${t} s is the displacement, ${dx} m.`,
  },
  numberLine: {
    integersTitle: 'Simulation: number line',
    integersInstructions: 'Change the numbers to see the jump.',
    startNumber: 'Start number a',
    secondNumber: 'Second number b',
    operation: 'Operation',
    add: 'Add',
    subtract: 'Subtract',
    reset: 'Reset',
    start: 'start',
    moveRight: (n: string) => `${n} right →`,
    moveLeft: (n: string) => `← ${n} left`,
    noMove: 'no move',
    explainAddPositive: (b: string) => `Adding ${b} means moving ${b} to the right.`,
    explainAddNegative: (b: string, n: string) => `Adding ${b} means moving ${n} to the left.`,
    explainSubtractPositive: (b: string) => `Subtracting ${b} means moving ${b} to the left.`,
    explainSubtractNegative: (b: string, n: string) => `Subtracting ${b} is the same as adding ${n}: move ${n} to the right.`,
    explainAddZero: 'Adding 0 leaves the number where it is.',
    explainSubtractZero: 'Subtracting 0 leaves the number where it is.',
    integerDescription: (a: string, move: string, r: string) =>
      `Number line from −20 to 20. Start at ${a}, ${move}, end at ${r}.`,
    describeRight: (n: string) => `move ${n} to the right`,
    describeLeft: (n: string) => `move ${n} to the left`,
    describeStay: 'do not move',
    fractionsTitle: 'Simulation: fractions on the number line',
    fractionsInstructions: 'Change the values to move the point.',
    partsPerWhole: 'Parts in each whole d',
    numberOfParts: 'Number of parts n',
    partsPerWholeValue: (d: number) => `${plural(d, 'part', 'parts')} in each whole`,
    partsValue: (n: number) => plural(n, 'part', 'parts'),
    recurring: 'recurring',
    steps: (n: number, size: string) => `${plural(n, 'step', 'steps')} of ${size} from 0.`,
    noSteps: '0 steps: the point stays at 0.',
    about: (x: string) => `about ${x}`,
    fractionDescription: (d: string, n: string, value: string) =>
      `Number line from 0 to 3, each whole split into ${d} equal parts. The point is at ${n}/${d}, which is ${value}.`,
    fractionDescriptionWholes: (n: string, value: string) =>
      `Number line from 0 to 3, marked at every whole number. The point is at ${n}/1, which is ${value}.`,
  },
  grapher: {
    reset: 'Reset',
    traceLabel: 'Point x',
    tracePrefix: 'Point:',
    tableCaption: (formula: string) => `Table of values for ${formula}`,
    axisX: 'x',
    axisY: 'y',
    proportion: {
      title: 'Simulation: direct and inverse proportion',
      instructions: 'Choose a relationship and a constant, then move the point.',
      relationship: 'Relationship',
      direct: 'Direct: y = kx',
      inverse: 'Inverse: y = k/x',
      constant: 'Constant k',
      captionDirect: 'Direct proportion: y ÷ x is the same at every point.',
      captionInverse: 'Inverse proportion: x × y is the same at every point.',
      descriptionDirect: (formula: string, point: string) =>
        `Graph of ${formula} for x from 0 to 10: a straight line through the origin. The point is at ${point}.`,
      descriptionInverse: (formula: string, point: string) =>
        `Graph of ${formula} for x from 0 to 10: a curve that falls steeply and then levels off, never touching the axes. The point is at ${point}.`,
    },
  },
  callout: {
    tip: 'Tip',
    note: 'Note',
    warning: 'Watch out',
  },
  notFound: {
    title: 'Page not found',
    text: 'This page doesn’t exist or may have moved. Pick a subject from the home page to keep learning.',
    home: 'Go to the home page',
  },
};

/** The shape every language's dictionary must have. */
type Widen<T> = T extends string
  ? string
  : T extends (...args: infer A) => string
    ? (...args: A) => string
    : { [K in keyof T]: Widen<T[K]> };
export type Dictionary = Widen<typeof en>;

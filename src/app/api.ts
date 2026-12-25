// The facade the screens call. Screens never import src/model or src/store directly.
// Implemented over the v0.2 engine (src/model/engine) and the Dexie store (src/store) (TECH-DESIGN-BE section 5, D-21):
// Today's plan, the check draw, practice selection, goals, milestones and the Result all come from the engine.
// The ported v0.1 model (src/model/*.ts) is kept for the parity tests only; here only its bank index is used.
/* eslint-disable @typescript-eslint/no-explicit-any -- the bank index is untyped (Bank = any) */
import { indexBank, type Bank } from '../model/bank';
import { sameRuleFrom } from '../model/sameRule';
import { GLOSS, markKey, markUnits } from '../model/marks';
import {
  type Clock,
  type Engine,
  type EngineState,
  type Ev,
  type Priors,
  DAY_MS,
  ENGINE_VERSION,
  FRESH_DAYS,
  TARGET_E,
  addDay,
  bookTheExam,
  bookFacts,
  BOOK_E_HI,
  BOOK_MAX_ERRORS,
  repeatedRules,
  countedPerDay,
  MOCKS_PER_DAY,
  chapterRanks,
  createEngine,
  dayOf,
  daysFrom,
  drawExam,
  errorDist,
  errorReview,
  TUNE,
  hash32,
  meanSeconds,
  secondsFor,
  minutesToAdd,
  planGoal,
  seededRng,
  type ERange,
  type GoalReason,
  type GoalStatus as GoalStatusEngine,
  type HoursRange,
  seenOf,
  subSkill,
  studyDays as engineStudyDays,
} from '../model/engine';
import { type EventRow, type PrefsDoc, type SessionRow, type Store, type TestRow, openStore } from '../store/db';
import {
  type BackupSummary,
  type ImportReport,
  backupFileName,
  exportBackup,
  importBackup,
  parseBackup,
  previewBackup,
  serializeBackup,
} from '../store/backup';
import { type Lang, getLang, isLang, setLang } from '../i18n/t';
import { APP_VERSION, isWindowsApp } from '../platform/windows';
import { appBookingMocks, mockFacts } from './booking';
import { upgradeLegacyRows } from '../store/legacy';
export { BOOK_RULE_TEXT, type BookRuleText } from './booking';
import { currentRoute } from './router';
import { dayOneBlocks } from './dayOne';
import { CALIBRATION_KEEP, errorsRange, snapshotPatch } from '../model/stats';

export type { BackupSummary, ImportReport } from '../store/backup';
export { BackupError } from '../store/backup';
export type { Lang } from '../i18n/t';

// ---------- public types ----------

/** V = VERO, F = FALSO, N = "Non lo so" (check only). */
export type Choice = 'V' | 'F' | 'N';
export type Theme = 'system' | 'light' | 'dark';
/** Normal, Large, Larger. */
export type TextSize = 0 | 1 | 2;
export type CheckState = 'none' | 'partial' | 'done';

export interface Prefs {
  lang: Lang | null;
  /** Minutes a day, 10 to 120 in steps of 5. */
  minutes: number;
  /** YYYY-MM-DD or null ("No date yet"). */
  examDate: string | null;
  theme: Theme;
  textSize: TextSize;
  /** V / F / N inside the answer group. */
  keys: boolean;
  setupDone: boolean;
  checkState: CheckState;
  hintsSeen: boolean;
  /** U-08: first-run hints closed so far ("Ho capito" / "Got it"), 0 to HINT_STEPS; stored after each one, so a
   *  reload resumes at the next hint. Always set by the facade (0 when never stored). */
  hintStep?: number;
}

/** One reason sentence per code (i18n key `reason.<code>`). */
export type ReasonCode = 'shareTop' | 'shareRank' | 'share' | 'due' | 'explore' | 'contrast' | 'mock' | 'rules' | 'check' | 'mixed' | 'reading' | 'errors' | 'repeat';

export interface StatementView {
  qid: string;
  /** Italian statement text; always rendered with lang="it". */
  text: string;
  /** Figure number, or null. Use figureSources() for the URLs. */
  figure: number | null;
  chapter: number;
  /** The rule (subtopic) label from the bank, in Italian (render with lang="it"); null or missing: name the chapter
   *  (ruling #8). */
  sub?: string | null;
}

export type StepKind = 'practice' | 'due' | 'mock' | 'rules' | 'check';

export interface TodayStep {
  id: string;
  kind: StepKind;
  reason: ReasonCode;
  /** Chapter name in the interface language, when the reason names one. */
  topic: string | null;
  chapter: number | null;
  /** Questions this chapter has in the exam (the rank 1-3 reason sentence), or null. */
  weight: number | null;
  /** Statements in the step (30 for a mock). */
  size: number;
  minutes: number;
  state: 'done' | 'next' | 'later';
  /** Answers already given when the step is half done (shows "Continue"). */
  answered: number;
  /** For a mock in progress: ms left on the clock. */
  msLeft: number | null;
  /** Mistakes to review split over more than one block: this block's place ("part 1 of 2"). */
  part?: { n: number; of: number };
}

export interface TodayView {
  day: string;
  steps: TodayStep[];
  /** About how many minutes are left today. */
  minutesLeft: number;
  /** All steps done. */
  done: boolean;
  /** Answers in the check so far (check of 60). */
  checkAnswered: number;
  /** The check was answered today, so it counts toward today's minutes. */
  checkToday: boolean;
}

export type SessionKind = 'check' | 'practice' | 'mock';

export type StartRequest =
  | { kind: 'check' }
  | { kind: 'step'; stepId: string }
  | { kind: 'practice'; chapter?: number }
  | { kind: 'mock' };

export interface SessionView {
  id: string;
  kind: SessionKind;
  stepId: string | null;
  reason: ReasonCode | null;
  topic: string | null;
  /** Questions the step's chapter has in the exam, or null. */
  weight: number | null;
  items: StatementView[];
  /** One entry per item: the choice given, or null. */
  answers: (Choice | null)[];
  startedAt: number;
  /** Mock only: the clock ends here (ms since epoch). */
  deadline: number | null;
  /** Error review (D-57): per item, the rule card shown before it (the first item of each missed rule), else null. */
  rules: (RuleCardView | null)[] | null;
}

/** The rule of a missed subtopic, shown before its new statements in the error review (D-57). */
export interface RuleCardView {
  /** the topic name, or the Italian rule note's title in Italian */
  title: string;
  /** the Why of the missed statements of this rule, in the interface language (at most 2) */
  lines: string[];
}

export interface AnswerInput {
  sessionId: string;
  index: number;
  choice: Choice;
  /** Time to answer, ms. */
  ms: number;
}

/** "True, on the same rule" (D-56): a VERO statement of the same subtopic, shown after a wrong answer in practice. */
export interface SameRuleView {
  item: StatementView;
  /** Its English meaning, for EN users; else null. */
  meaning: string | null;
}

export interface AnswerResult {
  /** Right or wrong; for "Non lo so" always false. */
  correct: boolean;
  /** The official answer: true = VERO. */
  answerTrue: boolean;
  /** The explanation in the interface language (null in the check and the mock, or when missing). */
  why: string | null;
  /** The English meaning: EN users only. */
  meaning: string | null;
  /** Practice, wrong answer: a true statement on the same rule, to read (never in the check or a mock); else null. */
  sameRule: SameRuleView | null;
  /** Resolves when the answer is stored; rejects on a store error (show the error card). */
  saved: Promise<void>;
}

export type FinishHow = 'done' | 'handIn' | 'leave';

export interface SessionSummary {
  id: string;
  kind: SessionKind;
  answered: number;
  correct: number;
  /** Mock: wrong plus unanswered. */
  errors: number;
  passed: boolean | null;
  wrong: { item: StatementView; choice: Choice | null; answerTrue: boolean }[];
  /** Practice and mock (U-09): statements of this session now open in Mistakes (answered wrong or "Non lo so"); set
   *  by finishSession, so the end summary can say "N saved to Mistakes". Blanks in a mock are not saved. */
  mistakesSaved?: number;
}

/** A rule (subtopic) by name (ruling #8): the bank's Italian subtopic label, and its topic in the interface language. */
export interface RuleName {
  key: string;
  /** the subtopic label (Italian, render with lang="it"); null when the bank has none, then use the topic */
  name: string | null;
  chapter: number;
  topic: string;
}

export interface ProgressView {
  stops: { id: string; state: 'done' | 'now' | 'later'; progress: number; checks: MileCheck[] }[];
  /** Rules missed in 2 of the last 5 mocks (ruling #9): advice on "Book the exam", not a condition. */
  repeated: RuleName[];
  /** Weakest first. */
  topics: { chapter: number; name: string; right: number; total: number; weight: number }[];
  /** Handed-in mocks only, oldest first. */
  mocks: { id: string; day: string; errors: number }[];
  studyDays: number;
}

export interface MistakeRow {
  item: StatementView;
  lastTs: number;
  due: string;
  dueToday: boolean;
  /** Answered "Non lo so" in the check and never answered since. */
  isNew: boolean;
}

export interface MistakesView {
  learned: number;
  dueToday: number;
  groups: { chapter: number; name: string; rows: MistakeRow[] }[];
}

export interface WordView {
  word: string;
  /** EN meaning from the glossary (EN users), else null. */
  meaning: string | null;
  /** IT: what the trap word does in a statement (the text of the word sheet), else null. */
  trap: string | null;
  own: string | null;
  qids: string[];
}

export interface InitResult {
  prefs: Prefs;
  /** 'elsewhere' when another window holds the lock (D-21). */
  lock: 'ok' | 'elsewhere';
}

export interface Api {
  init(): Promise<InitResult>;
  /** Re-render signal for useSyncExternalStore. */
  subscribe(cb: () => void): () => void;
  version(): number;
  getToday(): Promise<TodayView>;
  startSession(req: StartRequest): Promise<SessionView>;
  answer(input: AnswerInput): AnswerResult;
  /**
   * done: end of a practice block, or "See my result now" in the check (the check stays open below 60 answers);
   * handIn: mock handed in (or time up), stored as a test; leave: mock left, stored as abandoned, not on the chart.
   * "Stop for now" needs no call: every answer is already stored and the session resumes from Today.
   */
  finishSession(id: string, how: FinishHow): Promise<SessionSummary>;
  getProgress(): Promise<ProgressView>;
  getMistakes(): Promise<MistakesView>;
  getWords(): Promise<WordView[]>;
  topicName(chapter: number): string;
  prefs: {
    get(): Prefs;
    set(patch: Partial<Prefs>): Promise<Prefs>;
  };
  backup: {
    /** The file text and its name (via-libera-progress-YYYY-MM-DD.json). Saving it is the platform's job. */
    save(): Promise<{ fileName: string; text: string }>;
    preview(text: string): Promise<BackupSummary>;
    /** Merge only; never replaces. */
    restore(text: string): Promise<ImportReport>;
  };
}

// ---------- constants ----------

const BASE = import.meta.env.BASE_URL;
const CHECK_N = 60;
const CHECK_MIN_RESULT = 25;
const MOCK_N = 30;
const MOCK_MS = 20 * 60 * 1000;
const MOCK_MAX_ERRORS = 3;
const PRACTICE_N = 10;
const DEFAULT_PREFS: Prefs = {
  lang: null,
  minutes: 30,
  examDate: null,
  theme: 'system',
  textSize: 0,
  keys: true,
  setupDone: false,
  checkState: 'none',
  hintsSeen: false,
  hintStep: 0,
};
/** U-08: the first-run tour has this many hints (UI-SPEC section 8). */
export const HINT_STEPS = 3;

// ---------- figures ----------

/** Every file of the content pack (manifest paths, relative to content/). */
let contentFiles: Set<string> = new Set();
/** Figures whose SME check is open: the local source PNG (content/img, never in public builds) is tried first. */
let figureFallback: Set<number> = new Set();

/**
 * URLs for a figure. Our SVG (content/fig/N.svg) when the content has it. For a figure whose SME check is open, the
 * local PNG first and the SVG on error. With no SVG the src fails and the Statement shows the text placeholder.
 */
export function figureSources(n: number): { src: string; fallback: string | null } {
  const png = `${BASE}content/img/${n}.png`;
  const rel = `fig/${n}.svg`; // manifest paths are relative to content/
  const svg = `${BASE}content/${rel}`;
  if (!contentFiles.has(rel)) return { src: figureFallback.has(n) ? png : svg, fallback: null };
  return figureFallback.has(n) ? { src: png, fallback: svg } : { src: svg, fallback: null };
}

// ---------- internal state ----------

/** Rule notes of one language (content/lang/<lang>/notes.json). */
export interface Notes {
  rules: { title: string; html: string; ch: number[] }[];
  words: [string, string][];
  reading: string;
}

/** Trap-word help (content/lang/<lang>/traps.json); Italian only (UI-SPEC 7: IT users get trap-word explanations). */
export interface Traps {
  intro: string;
  end: string;
  rateText: string;
  classes: Record<string, { title: string; words: string[]; html: string; vero: string; falso: string; end: string }>;
  /** One entry per word. `rate` is set only where the bank backs it ("spesso falso, non sempre", D-15). */
  words?: { w: string; does: string; vero?: { text: string } | null; falso?: { text: string } | null; rate?: string | null; end: string }[];
}

/** The help texts of one interface language. The meaning and the word help exist for English only. */
interface Pack {
  why: Record<string, string>;
  meaning: Record<string, string>;
  gloss: Record<string, string>;
  notes: Notes | null;
  traps: Traps | null;
  /** M-08: rule display names per `chapter:sub` key (content/lang/{lang}/rules.json, P-CONTENT); null for a key whose
   *  bank name is only a figure number, so the topic is used. Missing file or key: the bank's name. */
  rules: Record<string, string | null> | null;
  /** The Italian display names, kept with the EN pack: the EN interface shows "EN gloss (IT name)" (D-84). */
  rulesIt: Record<string, string | null> | null;
}

interface StoredBlock {
  id: string;
  mode: string;
  ch: number | null;
  qids: string[];
  modes: string[];
  exam: boolean;
  reason: ReasonCode;
  minutes: number;
  /** The chapter's rank by its share of expected errors when the plan was built (1 = weakest). */
  rank?: number;
}

interface StoredPlan {
  day: string;
  /** The engine that built it; a plan from another engine version is rebuilt. */
  engine?: string;
  seed?: number;
  blocks: StoredBlock[];
  secs: number;
  /** Set by invalidatePlan: rebuild on the next read, but keep the steps already done today (US-12). */
  stale?: boolean;
}

/** One mock statement while the mock runs (D-55): the first and the last answer, the time spent on it over every
 *  visit, and when it was last answered. Written to the answer log at hand-in. */
export interface MockMark {
  first: Choice;
  last: Choice;
  ms: number;
  ts: number;
}

interface Live {
  row: SessionRow & {
    kind: SessionKind; qids: string[]; stepId?: string | null; deadline?: number | null; modes?: string[]; mockLog?: (MockMark | null)[]; timed?: boolean;
    /** error review (D-57): the rule card before each missed rule's first statement */
    rules?: (RuleCardView | null)[];
  };
  answers: (Choice | null)[];
  events: EventRow[];
  writing: Promise<void>;
}

let store: Store | null = null;
let B: Bank = null;
const packs: Partial<Record<Lang, Pack>> = {};
/** The help texts of the active interface language, or null while they are not loaded. Never another language's. */
const pack = (): Pack | null => packs[getLang()] ?? null;
/** English chapter names, one per chapter (content/lang/en/topics.json, D-18). */
let topicsEn: string[] = [];
let prefsDoc: PrefsDoc = { id: 'me' };
let prefs: Prefs = { ...DEFAULT_PREFS };
let events: EventRow[] = [];
let tests: TestRow[] = [];
let sessions: SessionRow[] = [];
const live = new Map<string, Live>();
let eng: Engine | null = null;
let ver = 0;
/** Resolves once init() has loaded the store (the Windows updater waits for it before its launch check). */
let markReady: () => void = () => undefined;
const storeReady = new Promise<void>((r) => {
  markReady = r;
});
const listeners = new Set<() => void>();

function bump() {
  ver++;
  listeners.forEach((cb) => cb());
}

function need<T>(x: T | null): T {
  if (x === null) throw new Error('api.init() has not finished');
  return x;
}

async function getJson<T>(path: string): Promise<T> {
  const r = await fetch(BASE + path);
  if (!r.ok) throw new Error(`${path}: HTTP ${r.status}`);
  return (await r.json()) as T;
}

function readPrefs(doc: PrefsDoc): Prefs {
  const p = { ...DEFAULT_PREFS };
  if (isLang(doc.lang)) p.lang = doc.lang;
  if (typeof doc.budget === 'number') p.minutes = doc.budget;
  if (typeof doc.examDate === 'string' || doc.examDate === null) p.examDate = (doc.examDate as string | null) ?? null;
  if (doc.theme === 'light' || doc.theme === 'dark' || doc.theme === 'system') p.theme = doc.theme;
  if (doc.textSize === 0 || doc.textSize === 1 || doc.textSize === 2) p.textSize = doc.textSize;
  if (typeof doc.keys === 'boolean') p.keys = doc.keys;
  if (typeof doc.setupDone === 'boolean') p.setupDone = doc.setupDone;
  if (doc.checkState === 'none' || doc.checkState === 'partial' || doc.checkState === 'done') p.checkState = doc.checkState;
  if (typeof doc.hintsSeen === 'boolean') p.hintsSeen = doc.hintsSeen;
  if (typeof doc.hintStep === 'number' && Number.isFinite(doc.hintStep)) p.hintStep = Math.max(0, Math.min(HINT_STEPS, Math.floor(doc.hintStep)));
  return p;
}

function toDoc(patch: Partial<Prefs>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(patch)) {
    if (k === 'minutes') out.budget = v;
    else if (k === 'examDate') out.examDate = v ?? null;
    else out[k] = v;
  }
  return out;
}

/** Theme, text size and language are mirrored to <html> and localStorage (applied before first paint). */
function applyLook(p: Prefs) {
  const el = document.documentElement;
  if (p.theme === 'system') el.removeAttribute('data-theme');
  else el.setAttribute('data-theme', p.theme);
  el.setAttribute('data-size', String(p.textSize));
  try {
    localStorage.setItem('vl.theme', p.theme);
    localStorage.setItem('vl.size', String(p.textSize));
  } catch {
    /* ignore */
  }
  if (p.lang) setLang(p.lang);
}

/**
 * Load the help texts of one language once. Only files the manifest lists are asked for, and one that fails to load
 * leaves the others usable; without the explanations the pack is not kept, so the next call tries again.
 */
async function loadPack(lang: Lang): Promise<void> {
  if (packs[lang]) return;
  const get = async <T>(name: string, from: Lang = lang): Promise<T | null> => {
    const rel = `lang/${from}/${name}.json`;
    // no manifest (it failed to load): ask anyway
    if (contentFiles.size && !contentFiles.has(rel)) return null;
    return getJson<T>(`content/${rel}`).catch(() => null);
  };
  const [why, meaning, gloss, notes, traps, rules, rulesIt] = await Promise.all([
    get<Record<string, string>>('why'),
    get<Record<string, string>>('meaning'),
    get<Record<string, string>>('gloss'),
    get<Notes>('notes'),
    get<Traps>('traps'),
    get<unknown>('rules'),
    lang === 'it' ? Promise.resolve(null) : get<unknown>('rules', 'it'),
  ]);
  const names = ruleNames(rules);
  if (why) packs[lang] = { why, meaning: meaning ?? {}, gloss: gloss ?? {}, notes, traps, rules: names, rulesIt: lang === 'it' ? names : ruleNames(rulesIt) };
}

/** The `names` map of a rules.json (`{ version: 1, lang, note, names }`, D-84); a bare map is read as the names. */
function ruleNames(raw: unknown): Record<string, string | null> | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const o = raw as Record<string, unknown>;
  const names = 'names' in o ? o.names : 'version' in o ? null : o;
  return names && typeof names === 'object' && !Array.isArray(names) ? (names as Record<string, string | null>) : null;
}

async function takeLock(): Promise<'ok' | 'elsewhere'> {
  const locks = (navigator as Navigator & { locks?: LockManager }).locks;
  if (!locks) return 'ok';
  return new Promise((resolve) => {
    void locks.request('via-libera-writer', { ifAvailable: true }, (lock) => {
      if (!lock) {
        resolve('elsewhere');
        return undefined;
      }
      resolve('ok');
      return new Promise<void>(() => {}); // held for the life of the page
    });
  });
}

// ---------- engine adapter ----------

/** The device clock: now, and the offset that turns UTC into local time (D-21). */
function clock(): Clock {
  const now = Date.now();
  return { now, tzOffsetMin: -new Date(now).getTimezoneOffset() };
}
/** Local calendar day of a timestamp (YYYY-MM-DD); the engine's dayOf is the only date function. */
const dayAt = (ts: number = Date.now()): string => dayOf(ts, { tzOffsetMin: -new Date(ts).getTimezoneOffset() });
/** Whole days from a to b; negative when b is before a. */
const daysBetween = (a: string, b: string): number => (b >= a ? daysFrom(a, b) : -daysFrom(b, a));

let stCache: { evs: EventRow[]; tz: number; st: EngineState } | null = null;
/** Stats (D-72): the engine's guess before each answer of the last replay (the latest CALIBRATION_KEEP), and how many
 *  it made in all. */
let preds: { p: number; ok: boolean }[] = [];
let predN = 0;

/** Engine state: replay of the whole answer log (D-21), recomputed only when the log changes. */
function engState(): EngineState {
  const e = need(eng);
  const tz = clock().tzOffsetMin;
  if (stCache && stCache.evs === events && stCache.tz === tz) return stCache.st;
  const ring: { p: number; ok: boolean }[] = [];
  let n = 0;
  const st = e.replay(events as unknown as Ev[], { tzOffsetMin: tz }, (ev, p) => {
    n++;
    ring.push({ p, ok: !!ev.ok });
    if (ring.length > 2 * CALIBRATION_KEEP) ring.splice(0, ring.length - CALIBRATION_KEEP);
  });
  preds = ring.slice(-CALIBRATION_KEEP);
  predN = n;
  stCache = { evs: events, tz, st };
  return st;
}

interface Mile {
  id: string;
  done: boolean;
  progress: number;
  /** the conditions of the stop with the learner's own numbers (ruling #24) */
  checks: MileCheck[];
}

/** One condition of a milestone (ruling #24): what the learner has against what the stop needs. `atMost`: the
 *  number must not go above `need` (errors, open mistakes); else it must reach it. Decimals are rounded to 1. */
export interface MileCheck {
  key: MileCheckKey;
  have: number;
  need: number;
  ok: boolean;
  atMost?: true;
}
export type MileCheckKey =
  | 'checkAnswers'
  | 'trapAnswers'
  | 'trapRate'
  | 'mockAnswers'
  | 'mockChanges'
  | 'topicsOk'
  | 'openMistakes'
  | 'expected'
  | 'mocksTaken'
  | 'mocksGood'
  | 'mocksMean'
  | 'mocksTime'
  | 'bookGood'
  | 'bookDays'
  | 'bookFresh'
  | 'bookWorst'
  | 'bookExpected'
  | 'bookExpectedHi';

interface Derived {
  key: string;
  st: EngineState;
  goal: ReturnType<Engine['goal']>;
  miles: Mile[];
  /** Open (tracked, not closed) mistakes. */
  open: number;
}
let derivedCache: Derived | null = null;

/** Mocks handed in (not left), oldest first: the chart's list. */
function handedInMocks(): { id: string; day: string; errors: number; secs?: number }[] {
  const abandoned = new Set(sessions.filter((s) => s.abandoned).map((s) => s.id));
  return tests
    .filter((t) => !abandoned.has(t.id))
    .map((t) => ({ id: t.id, day: typeof t.date === 'number' ? dayAt(t.date) : String(t.date), at: typeof t.date === 'number' ? t.date : 0, errors: t.errors, secs: t.secs }))
    .sort((a, b) => a.day.localeCompare(b.day) || a.at - b.at)
    .map(({ at: _at, ...m }) => m);
}
/** Mocks that count toward M4 and M5: handed in, and at most MOCKS_PER_DAY a day (ruling #10), oldest first. */
function countedMocks(): { id: string; day: string; errors: number; secs?: number }[] {
  // a paper test imported from the old app stays on the chart but never counts toward M4 and M5 (V5)
  const imported = new Set(tests.filter((t) => t.imported === true).map((t) => t.id));
  return countedPerDay(handedInMocks().filter((m) => !imported.has(m.id)));
}

const REVIEW_MODES = new Set(['r', 's', 'k']);
const EXAM_SECS = 20 * 60;
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));

/** Milestones M0–M5 over the engine (TECH-DESIGN-BE 4.7, D-05, D-20). */
function milestones(st: EngineState, E: { mid: number; hi: number; pw: number[] }, open: number): Mile[] {
  const eb = need(eng).eb;
  // M0 Check: finished, or ended early with 25 answers or more
  const checkN = st.checkN;
  const m0 = prefs.checkState === 'done' || checkN >= CHECK_MIN_RESULT;
  // M1 Trap words (ported rule): trap sentences cost no more than 1.3x plain ones over 60 trap answers, and over
  // 60 mock answers at most 1 right answer changed to wrong per 30
  let tn = 0;
  let tw = 0;
  let pn = 0;
  let pwr = 0;
  let examN = 0;
  let hurt = 0;
  const perCh = new Array<number>(eb.chapters).fill(0);
  // the change count reads only mocks that stored first-versus-final answers (D-55): older mock rows say 0
  const timed = new Set(sessions.filter((s) => s.timed === true).map((s) => s.id));
  for (const e of events) {
    const i = eb.idx.get(e.qid);
    if (i === undefined || REVIEW_MODES.has(e.mode)) continue;
    const wrong = !e.ok || !!e.dk;
    const c = eb.ch[i] as number;
    perCh[c] = (perCh[c] ?? 0) + 1;
    if (eb.trap[i]) {
      tn++;
      if (wrong) tw++;
    } else {
      pn++;
      if (wrong) pwr++;
    }
    if (e.mode === 'x' && timed.has(e.sid)) {
      examN++;
      if (e.changed === 1) hurt++;
    }
  }
  const trapRate = tn ? tw / tn : 0;
  const plainRate = pn ? pwr / pn : null;
  const trapCap = 1.3 * Math.max(plainRate ?? 0, 0.03);
  const rOk = tn >= 60 && plainRate !== null && trapRate <= trapCap;
  const dOk = examN >= 60 && (hurt / examN) * 30 <= 1;
  // M2 All topics: 20 answers and P(wrong) at most 7% (quota-2 chapters) or 10% in every chapter
  const okC = perCh.filter((n, c) => n >= 20 && (E.pw[c] ?? 1) <= (eb.quota[c] === 2 ? 0.07 : 0.1)).length;
  // M3 Mistakes cleared
  const m3 = open <= 10 && E.mid <= 2.5;
  // M4 Mock form: 4 of the last 5 with 3 errors or fewer, 2.0 on average, each with 3 minutes to spare
  const mocks = countedMocks();
  const last5 = mocks.slice(-5);
  const last3 = mocks.slice(-3);
  const good5 = last5.filter((t) => t.errors <= MOCK_MAX_ERRORS).length;
  const mean5 = last5.length ? last5.reduce((a, t) => a + t.errors, 0) / last5.length : null;
  const timeOk = last5.every((t) => t.secs === undefined || t.secs <= EXAM_SECS - 180);
  const m4 = last5.length === 5 && good5 >= 4 && (mean5 as number) <= 2 && timeOk;
  // M5 Book the exam (D-05, D-55): the gated bookTheExam itself, over the same booking mocks the simulator uses
  // (abandoned mocks left out, n = statements drawn). Its progress bar is unchanged.
  const good3 = last3.filter((t) => t.errors <= 2).length;
  const eOk = E.mid <= TARGET_E && E.hi <= BOOK_E_HI;
  const booking = appBookingMocks(tests, sessions, dayAt);
  const bf = bookFacts(booking);
  const m5 = bookTheExam(E, booking);
  const r1 = (x: number) => Math.round(x * 10) / 10;
  const atLeast = (key: MileCheckKey, have: number, need: number): MileCheck => ({ key, have, need, ok: have >= need });
  const atMost = (key: MileCheckKey, have: number, need: number, ok = have <= need): MileCheck => ({ key, have, need, ok, atMost: true });
  const timedOk = last5.filter((t) => t.secs === undefined || t.secs <= EXAM_SECS - 180).length;
  return [
    {
      id: 'M0', done: m0, progress: clamp01(checkN / CHECK_N),
      checks: [prefs.checkState === 'done' ? { key: 'checkAnswers', have: Math.max(checkN, CHECK_MIN_RESULT), need: CHECK_MIN_RESULT, ok: true } : atLeast('checkAnswers', checkN, CHECK_MIN_RESULT)],
    },
    {
      id: 'M1', done: rOk && dOk, progress: clamp01(Math.min(1, tn / 60) * (rOk ? 1 : 0.8) * (dOk ? 1 : 0.8)),
      checks: [
        atLeast('trapAnswers', tn, 60),
        atMost('trapRate', Math.round(trapRate * 100), Math.round(trapCap * 100), plainRate !== null && trapRate <= trapCap),
        atLeast('mockAnswers', examN, 60),
        atMost('mockChanges', r1(examN ? (hurt / examN) * 30 : 0), 1, examN > 0 && (hurt / examN) * 30 <= 1),
      ],
    },
    { id: 'M2', done: okC === eb.chapters, progress: clamp01(okC / eb.chapters), checks: [atLeast('topicsOk', okC, eb.chapters)] },
    {
      id: 'M3',
      done: m3,
      progress: clamp01(0.5 * Math.min(1, 10 / Math.max(10, open)) + 0.5 * Math.min(1, Math.max(0, (6 - E.mid) / (6 - 2.5)))),
      checks: [atMost('openMistakes', open, 10), atMost('expected', r1(E.mid), 2.5, E.mid <= 2.5)],
    },
    {
      id: 'M4',
      done: m4,
      progress: clamp01(last5.length ? (good5 / 4) * 0.6 + (mean5 !== null ? Math.min(1, 2 / Math.max(2, mean5)) * 0.4 : 0) : 0),
      checks: [
        atLeast('mocksTaken', last5.length, 5),
        atLeast('mocksGood', good5, 4),
        atMost('mocksMean', r1(mean5 ?? 0), 2, mean5 !== null && mean5 <= 2),
        atLeast('mocksTime', timedOk, 5),
      ],
    },
    {
      id: 'M5',
      done: m5,
      progress: clamp01(0.4 * (good3 / 3) + 0.6 * (eOk ? 1 : Math.max(0, (6 - E.mid) / (6 - TARGET_E)))),
      // the booking rule's own numbers (D-05, ruling #9), over the same booking list as bookTheExam
      checks: [
        atLeast('bookGood', bf.good3, 3),
        atLeast('bookDays', bf.days3, 3),
        atLeast('bookFresh', bf.last3 ? bf.fresh3 : 0, 3),
        atMost('bookWorst', bf.worst5, BOOK_MAX_ERRORS, bf.last3 > 0 && bf.worst5 <= BOOK_MAX_ERRORS),
        atMost('bookExpected', r1(E.mid), TARGET_E, E.mid <= TARGET_E),
        atMost('bookExpectedHi', r1(E.hi), BOOK_E_HI, E.hi <= BOOK_E_HI),
      ],
    },
  ];
}

/** Goal, E and milestones for the current state, prefs and day. Seeded by (day, answers) so a day's numbers hold still. */
function derived(): Derived {
  const e = need(eng);
  const st = engState();
  const c = clock();
  const day = dayOf(c.now, c);
  const key = [day, st.n, prefs.minutes, prefs.examDate, prefs.checkState, tests.length, sessions.length].join('|');
  if (derivedCache && derivedCache.key === key && derivedCache.st === st) return derivedCache;
  const goal = e.goal(st, { minutes: prefs.minutes, examDate: prefs.examDate }, c, seededRng(hash32(day + ':' + st.n)));
  let open = 0;
  for (const it of st.items.values()) if (it.tracked && !it.closed) open++;
  derivedCache = { key, st, goal, open, miles: milestones(st, goal.E, open) };
  // once the check has begun the day's snapshot is the held E, written by goalVerdict (D-78)
  if (prefs.checkState === 'none') keepSnapshot(day, st, goal.E, open);
  return derivedCache;
}

/** Stats (D-72): the first E of a day, kept under `statsDaily` (once a day, the latest 365; part of "Save a copy"). */
let snapDay = '';
function keepSnapshot(day: string, st: EngineState, E: { mid: number; pw: number[]; pass: number }, open: number): void {
  if (snapDay === day || !store || st.n === 0) return;
  const r = errorsRange(E.mid, errorDist(E.pw, need(eng).eb.quota));
  const patch = snapshotPatch(prefsDoc.statsDaily, day, { mid: Math.round(E.mid * 10) / 10, lo: r.lo, hi: r.hi, pass: Math.round(E.pass * 100) / 100, open });
  snapDay = day;
  if (!patch) return;
  // a failed write only loses the day's band point, never an answer
  void store.savePrefs({ statsDaily: patch }).then(
    (doc) => {
      prefsDoc = { ...prefsDoc, statsDaily: doc.statsDaily };
    },
    () => undefined,
  );
}

/** Days between mocks at the learner's stage (D-20): 7 until M2, 3 after M2, 2 from M4. */
function mockGap(miles: Mile[]): number {
  const done = (id: string) => miles.find((m) => m.id === id)?.done === true;
  return done('M4') ? 2 : done('M2') ? 3 : 7;
}

function stmt(qi: number): StatementView {
  const q = B.q[qi];
  return { qid: q[5], text: q[1], figure: q[3] ? Number(q[3]) : null, chapter: q[0], sub: ruleName(`${q[0]}:${q[4]}`).name };
}
const qiOf = (qid: string): number => {
  const qi = B.byQid[qid];
  if (qi === undefined) throw new Error(`unknown statement ${qid}`);
  return qi;
};

/** A subtopic key ("chapter:subtopic") by name (ruling #8); the topic is the fallback. */
function ruleName(key: string): RuleName {
  const [c = 0, sIx = -1] = key.split(':').map(Number);
  // M-08: the display name of the interface language when its rules.json has the key (null there: the topic is used);
  // otherwise the bank's name
  const p = pack();
  const shown = p?.rules?.[key];
  const bank = B?.chapters?.[c]?.subs?.[sIx];
  let name = shown === null ? null : typeof shown === 'string' && shown.trim() ? shown : bank;
  // EN: the gloss with the Italian name in brackets, as topicName() does for chapters (D-84)
  if (getLang() === 'en' && typeof shown === 'string' && shown.trim()) {
    const it = p?.rulesIt?.[key];
    const itName = typeof it === 'string' && it.trim() ? it : typeof bank === 'string' && bank.trim() ? bank : null;
    if (itName && itName !== shown) name = `${shown} (${itName})`;
  }
  return { key, name: typeof name === 'string' && name.trim() ? name : null, chapter: c, topic: topicName(c) };
}

function topicName(ch: number): string {
  const c = B?.chapters?.[ch];
  if (!c) return '';
  const en = topicsEn[ch];
  if (getLang() === 'en' && en) return `${en} (${c.name})`;
  return String(c.name);
}

const REASONS = new Set<ReasonCode>(['shareTop', 'shareRank', 'share', 'due', 'explore', 'contrast', 'mock', 'rules', 'check', 'mixed', 'reading', 'errors', 'repeat']);

/**
 * A session belongs to a plan step only when the step id matches and it holds the step's own statements. Step ids
 * are short ("b1", "b2") and a restored session may carry the id of another device's plan: an id alone never ticks
 * a step (US-03, D-40).
 */
function ownsStep(row: object, b: StoredBlock): boolean {
  const s = row as { stepId?: unknown; qids?: unknown };
  if (String(s.stepId ?? '') !== b.id) return false;
  const q = Array.isArray(s.qids) ? (s.qids as string[]) : null;
  if (!q || !q.length) return false;
  if (b.exam) return q.length === b.qids.length && q.every((x, i) => x === b.qids[i]);
  const own = new Set(b.qids);
  return q.every((x) => own.has(x));
}

/** The plan stored in a backup's settings, when it is a usable plan for this day and engine; else null. */
function planInFile(text: string, day: string): StoredPlan | null {
  try {
    const docs = parseBackup(text).file.data.prefs;
    const doc = docs.find((d) => d.id === 'me') ?? docs[0];
    const p = doc?.plan as StoredPlan | undefined;
    if (!p || p.day !== day || p.engine !== ENGINE_VERSION || !Array.isArray(p.blocks)) return null;
    return { ...p, stale: false };
  } catch {
    return null;
  }
}

function savePlan(p: StoredPlan): Promise<unknown> {
  prefsDoc = { ...prefsDoc, plan: p };
  return need(store).savePrefs({ plan: null }).then(() => need(store).savePrefs({ plan: p }));
}

/** Minutes spent today in the knowledge check (finished or not); they count against the day's minutes. */
function checkMinutesToday(day: string): number {
  const ms = sessions.filter((s) => s.kind === 'check' && s.day === day).reduce((a, s) => a + (s.activeMs ?? 0), 0);
  return ms / 60000;
}

/**
 * Today's plan from the engine, stored with its day and seed; built once a day (D-21). After invalidatePlan the
 * plan is rebuilt for the steps still to do, but the steps already done today are kept exactly as they were done,
 * and no topic appears in two steps of one day. A language switch never touches it: only labels are re-rendered.
 */
async function currentPlan(): Promise<StoredPlan> {
  const e = need(eng);
  const c = clock();
  const day = dayOf(c.now, c);
  const old = prefsDoc.plan as StoredPlan | undefined;
  const sameDay = !!old && old.day === day && old.engine === ENGINE_VERSION && Array.isArray(old.blocks);
  if (sameDay && !old.stale) return old;
  const st = engState();
  // day one: the check's minutes count against the day, and no full mock on the day the check is done
  const checkMin = checkMinutesToday(day);
  const minutes = Math.max(5, prefs.minutes - checkMin);
  const gap = checkMin > 0 ? Number.POSITIVE_INFINITY : mockGap(heldMiles());
  // the readings shown today stay out of today's plan; the mock draw counts them as seen (D-56)
  const shown = shownToday();
  // ruling #7: the rules missed in 2 of the last 5 mocks. Their block (and the rules step before it) waits while the
  // chapter of the first of them was revised in the 3 days before today; revised today, both stay
  const rep = repeatPlan(day, await chaptersWithRules());
  const plan = e.plan(
    st,
    { minutes, checkState: prefs.checkState, mockGap: gap, seen: shownAt, available: shown.size ? (q) => !shown.has(q) : undefined, repeatSubs: rep.subs, repeatBlock: rep.block },
    c,
  );
  const { rank: ranks } = chapterRanks(e.eb, st, c);
  // the check is its own step on Today (see getToday), so the engine's check block is left out here
  const fresh: StoredBlock[] = plan.blocks
    .filter((b) => b.id !== 'check' && b.items.length > 0)
    .map((b) => {
      const code = b.reasonKey.replace(/^reason\./, '') as ReasonCode;
      // the repeated-rules block is not a topic block: it keeps its place, after the mock (ruling #7)
      const rank = b.chapter !== undefined && b.id !== REPEAT_ID ? ranks[b.chapter] : undefined;
      // a weak-topic block names its rank (1-3) and its exam weight, the same ranking Result uses (UI-SPEC 6)
      const shared = (code === 'share' || code === 'shareTop') && rank !== undefined && rank <= 3;
      const reason: ReasonCode = shared ? (rank === 1 ? 'shareTop' : 'shareRank') : REASONS.has(code) ? code : b.reason;
      return {
        id: b.id,
        mode: b.mode,
        ch: b.chapter ?? null,
        exam: !!b.exam,
        qids: b.items.slice(),
        modes: b.items.map(() => b.mode),
        reason,
        minutes: b.minutes,
        ...(rank !== undefined ? { rank } : {}),
      };
    });
  // the rules step (D-33) right before the repeated-rules block, when its chapter has rule notes (ruling #7)
  const at = fresh.findIndex((b) => b.id === REPEAT_ID);
  if (at >= 0 && rep.rulesCh !== null) fresh.splice(at, 0, { id: RULES_ID, mode: RULES_ID, ch: rep.rulesCh, exam: false, qids: [], modes: [], reason: 'rules', minutes: rep.rulesMin });
  const ordered = checkMin > 0 ? dayOneBlocks(fresh, weakInCheck().map((w) => w.chapter), (ch) => topicBlock(ch, fresh)) : byRank(fresh);
  const blocks = sameDay ? mergeBlocks(old.blocks, ordered, day) : dedupeTopics(ordered);
  const p: StoredPlan = { day, engine: ENGINE_VERSION, seed: plan.seed, blocks, secs: meanSeconds(e.eb, st) };
  await savePlan(p);
  return p;
}

/** Plan step ids of ruling #7: the rules reading (Today kind 'rules') and the block on the repeated rules. */
const RULES_ID = 'rules';
const REPEAT_ID = 'repeat';
/** Days after a revision of a chapter in which its repeated-rules step and block are not planned again (ruling #7). */
export const REVISED_SKIP_DAYS = 3;

/** The day each chapter's rules were last read to the end (Revision "Done"), from the settings document. */
function revisedDays(): Record<string, string> {
  const v = prefsDoc.revised;
  return v && typeof v === 'object' ? (v as Record<string, string>) : {};
}

/** U-06: a step's minutes from its statements at the learner's current practice pace (the engine's per-statement
 *  seconds, the same for practice, review and repeated-rule blocks), so every step is estimated the same way and the
 *  day's total (TodayView.minutesLeft) is the sum of the steps shown. A whole number, at least 1. */
function stepMinutes(qids: string[]): number {
  const e = need(eng);
  const st = engState();
  let secs = 0;
  for (const q of qids) {
    const i = e.eb.idx.get(q);
    secs += i === undefined ? meanSeconds(e.eb, st) : secondsFor(e.eb, st, i);
  }
  return Math.max(1, Math.round(secs / 60));
}

/** Ruling #7 for today's plan: the subtopics missed in 2 of the last 5 counted mocks, whether they get their block,
 *  and the chapter (with rule notes) whose rules step goes before it. */
function repeatPlan(day: string, withRules: Set<number>): { subs: string[]; block: boolean; rulesCh: number | null; rulesMin: number } {
  const subs = repeatedRules(countedMocks().map((m) => tests.find((t) => t.id === m.id)?.missedSubs as string[] | undefined));
  if (!subs.length) return { subs, block: false, rulesCh: null, rulesMin: 0 };
  const ch = +subs[0]!.split(':')[0]!;
  const last = revisedDays()[String(ch)];
  const ago = last ? daysBetween(last, day) : Number.POSITIVE_INFINITY;
  const block = !(ago >= 1 && ago <= REVISED_SKIP_DAYS);
  const notes = (pack()?.notes?.rules ?? []).filter((r) => r.ch?.includes(ch)).length;
  return { subs, block, rulesCh: block && withRules.has(ch) ? ch : null, rulesMin: Math.max(1, Math.min(5, notes)) };
}

/** The repeated rules as one string, to see whether a mock changed them. */
const repeatKey = (): string => repeatedRules(countedMocks().map((m) => tests.find((t) => t.id === m.id)?.missedSubs as string[] | undefined)).join(',');

/** Revision "Done" (D-33): the chapter's rules were read today. Ticks today's rules step and holds the repeated-rules
 *  step and block of that chapter for the next REVISED_SKIP_DAYS days (ruling #7). */
export async function markRevised(chapter: number): Promise<void> {
  await kvSet('revised', { ...revisedDays(), [String(chapter)]: dayAt() });
}

/**
 * Topic blocks in the order of the engine's chapter ranking, in the slots topic blocks already take; reviews and the
 * mock keep their place. The day of the check has its own order (dayOneBlocks).
 */
function byRank(blocks: StoredBlock[]): StoredBlock[] {
  const isTopic = (b: StoredBlock) => !b.exam && b.mode !== 'r' && b.ch !== null && b.rank !== undefined;
  const topics = blocks.filter(isTopic).sort((x, y) => (x.rank ?? 99) - (y.rank ?? 99));
  let k = 0;
  return blocks.map((b) => (isTopic(b) ? (topics[k++] as StoredBlock) : b));
}

/** One block on a topic the engine's draw left out of the day, picked by the engine; none of it is in another step. */
function topicBlock(ch: number, others: StoredBlock[]): StoredBlock | null {
  const e = need(eng);
  const taken = new Set([...others.flatMap((b) => b.qids), ...shownToday()]);
  const available = (q: string) => {
    const i = e.eb.idx.get(q);
    return i !== undefined && e.eb.ch[i] === ch && !taken.has(q);
  };
  const c = clock();
  const st = engState();
  // 5 minutes: one block and no mock; seeded, so a rebuild of the same day gives the same step
  const plan = e.plan(st, { minutes: 5, available }, c, seededRng(hash32(`${dayOf(c.now, c)}:${st.n}:${ch}`)));
  const b = plan.blocks.find((x) => !x.exam && x.mode !== 'r' && x.items.length > 0);
  if (!b) return null;
  return { id: `t${ch}`, mode: b.mode, ch, exam: false, qids: b.items.slice(), modes: b.items.map(() => b.mode), reason: 'share', minutes: b.minutes };
}

/** Keep the first step of each topic (and one mock); a later step on the same topic is dropped. The rules step and
 *  the repeated-rules block are exempt (ruling #7): they are about rules, not the topic. */
function dedupeTopics(blocks: StoredBlock[], seen = new Set<number>(), mock = false, has = new Set<string>()): StoredBlock[] {
  const out: StoredBlock[] = [];
  for (const b of blocks) {
    if (b.id === RULES_ID || b.id === REPEAT_ID) {
      if (!has.has(b.id)) out.push(b);
      has.add(b.id);
      continue;
    }
    if (b.exam) {
      if (mock) continue;
      mock = true;
    } else if (b.ch !== null) {
      if (seen.has(b.ch)) continue;
      seen.add(b.ch);
    }
    out.push(b);
  }
  return out;
}

/**
 * A same-day rebuild: steps done today (or open now) stay as they were, in their order and with their topic; the new
 * steps follow with ids that cannot collide with a kept one, and without a topic or a mock the day already has.
 */
function mergeBlocks(prev: StoredBlock[], fresh: StoredBlock[], day: string): StoredBlock[] {
  const today = sessions.filter((s) => s.day === day && s.stepId);
  const liveRows = [...live.values()].map((l) => l.row).filter((r) => r.stepId);
  const kept = prev.filter((b) => today.some((s) => ownsStep(s, b)) || liveRows.some((r) => ownsStep(r, b)));
  const ids = new Set(prev.map((b) => b.id));
  const seen = new Set<number>(kept.flatMap((b) => (b.ch !== null && !b.exam ? [b.ch] : [])));
  // a repeated-rules block done today is not planned twice; the rules step keeps its id (it has no session)
  const has = new Set(kept.flatMap((b) => (b.id === REPEAT_ID || b.id.startsWith(REPEAT_ID + '-') ? [REPEAT_ID] : [])));
  const rest = dedupeTopics(fresh, seen, kept.some((b) => b.exam), has).map((b) => {
    if (b.id === RULES_ID) return b;
    let id = b.id;
    for (let n = 2; ids.has(id); n++) id = `${b.id}-${n}`;
    ids.add(id);
    return id === b.id ? b : { ...b, id };
  });
  return [...kept, ...rest];
}

function invalidatePlan(): Promise<unknown> {
  const old = prefsDoc.plan as StoredPlan | undefined;
  if (!old || !Array.isArray(old.blocks)) {
    prefsDoc = { ...prefsDoc, plan: undefined };
    return need(store).savePrefs({ plan: null });
  }
  return savePlan({ ...old, stale: true });
}

/** A practice block in one chapter, picked by the engine's selection policy; topped up at random from the chapter. */
function chapterDraw(ch: number, n: number): string[] {
  const e = need(eng);
  const shownNow = shownToday();
  const inCh = (q: string) => {
    const i = e.eb.idx.get(q);
    return i !== undefined && e.eb.ch[i] === ch && !shownNow.has(q);
  };
  // 5 minutes: one block and no mock; no checkState: no check block
  const plan = e.plan(engState(), { minutes: 5, available: inCh }, clock(), Math.random);
  const out = [...new Set(plan.blocks.filter((b) => !b.exam).flatMap((b) => b.items))].slice(0, n);
  // the top-up never brings back a statement missed today (D-56)
  const missed = missedToday();
  const shown = shownToday();
  const pool = (e.eb.byCh[ch] ?? []).map((i) => e.eb.qid[i] as string).filter((q) => !out.includes(q) && !missed.has(q) && !shown.has(q));
  while (out.length < n && pool.length) out.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0] as string);
  return out;
}

/** Statements answered wrong today: no plan step, top-up or review asks them again before tomorrow (D-56). */
function missedToday(): Set<string> {
  const c = clock();
  const today = dayOf(c.now, c);
  const out = new Set<string>();
  for (const [q, it] of engState().items) if (it.lastWrongDay === today) out.add(q);
  return out;
}

/**
 * The 60 statements of the knowledge check, drawn by the engine: one per chapter first (quota order), then the
 * subtopics with the most uncertainty. Drawn up front so the screen's list never changes under it.
 */
function checkDraw(): string[] {
  const e = need(eng);
  const st = engState();
  const asked: string[] = [];
  while (asked.length < CHECK_N) {
    const q = e.nextCheckItem(st, asked, Math.random);
    if (!q) break;
    asked.push(q);
  }
  return asked;
}

// ---------- sessions ----------

const newId = (kind: string) => `${kind}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

function ok(qid: string, c: Choice): 0 | 1 {
  const a = B.q[qiOf(qid)][2];
  return (c === 'V' && a === 1) || (c === 'F' && a === 0) ? 1 : 0;
}

function view(l: Live): SessionView {
  const r = l.row;
  const step = r.stepId ? (prefsDoc.plan as StoredPlan | undefined)?.blocks.find((b) => b.id === r.stepId) : undefined;
  return {
    id: r.id,
    kind: r.kind,
    stepId: r.stepId ?? null,
    reason: r.kind === 'check' ? 'check' : r.kind === 'mock' ? 'mock' : r.rules ? 'errors' : step ? step.reason : null,
    topic: step?.ch != null ? topicName(step.ch) : null,
    weight: step?.ch != null ? (B.quota[step.ch] ?? null) : null,
    items: r.qids.map((q) => stmt(qiOf(q))),
    answers: l.answers.slice(),
    startedAt: r.start,
    deadline: r.deadline ?? null,
    rules: r.rules ?? null,
  };
}

/** Write the whole live session (row and answers) in one transaction; serialised per session. */
function persist(l: Live): Promise<void> {
  const s = need(store);
  const run = async () => {
    const { db } = s;
    const activeMs = l.events.reduce((a, e) => a + Math.min(e.ms, 120000), 0);
    l.row.activeMs = activeMs;
    l.row.n = l.events.length;
    await db.transaction('rw', db.sessions, db.events, async () => {
      await db.events.where('sid').equals(l.row.id).delete();
      await db.sessions.put({ ...l.row });
      if (l.events.length) await db.events.bulkAdd(l.events.map((e, seq) => ({ ...e, seq, sid: l.row.id })));
    });
  };
  l.writing = l.writing.then(run, run);
  return l.writing;
}

function syncMemory(l: Live) {
  sessions = sessions.filter((s) => s.id !== l.row.id).concat([{ ...l.row }]);
  events = events.filter((e) => e.sid !== l.row.id).concat(l.events);
}

async function openLive(kind: SessionKind, qids: string[], modes: string[], extra: { stepId?: string | null; deadline?: number | null; rules?: (RuleCardView | null)[] }): Promise<Live> {
  const now = Date.now();
  const id = newId(kind);
  const l: Live = {
    row: { id, day: dayAt(now), start: now, activeMs: 0, n: 0, kind, qids, modes, mode: modes[0] ?? 'p', ...extra },
    answers: qids.map(() => null),
    events: [],
    writing: Promise.resolve(),
  };
  if (kind === 'mock') {
    l.row.testId = id;
    // a mock from v0.6.0 on stores real times and first-versus-final answers (D-55); older mock rows do not
    l.row.timed = true;
    l.row.mockLog = qids.map(() => null);
  }
  live.set(id, l);
  syncMemory(l);
  await persist(l);
  bump();
  return l;
}

function findOpen(pred: (l: Live) => boolean): Live | null {
  for (const l of live.values()) if (!l.row.end && pred(l)) return l;
  return null;
}

function restoreLive(rows: SessionRow[], evs: EventRow[]) {
  for (const r of rows) {
    const row = r as Live['row'];
    if (row.end || !Array.isArray(row.qids) || !row.kind) continue;
    const mine = evs.filter((e) => e.sid === row.id).sort((a, b) => a.seq - b.seq);
    const answers: (Choice | null)[] = row.qids.map(() => null);
    const mockAns = (row as Record<string, unknown>).mockAns as (Choice | null)[] | undefined;
    if (row.kind === 'mock' && Array.isArray(mockAns)) mockAns.forEach((c, i) => (answers[i] = c));
    for (const e of mine) {
      const i = row.qids.indexOf(e.qid);
      if (i >= 0) answers[i] = e.dk ? 'N' : (e.ok === 1) === (B.q[qiOf(e.qid)][2] === 1) ? 'V' : 'F';
    }
    live.set(row.id, { row, answers, events: mine, writing: Promise.resolve() });
  }
}

/** changed: 1 when the first answer was right and the final one wrong, 2 for any other change, 0 for none (D-55). */
function mockChange(qid: string, m: MockMark | null | undefined, final: Choice): 0 | 1 | 2 {
  if (!m || m.first === final) return 0;
  return m.first !== 'N' && ok(qid, m.first) === 1 && ok(qid, final) === 0 ? 1 : 2;
}

/** Fresh and missed subtopics of a mock at hand-in (D-56), from the answers stored before it started. */
function mockFactsOf(l: Live) {
  const eb = need(eng).eb;
  const from = l.row.start - FRESH_DAYS * DAY_MS;
  const before = new Set(events.filter((e) => e.sid !== l.row.id && e.ts >= from && e.ts < l.row.start).map((e) => e.qid));
  const right = l.row.qids.map((q, i) => {
    const c = l.answers[i];
    return c ? ok(q, c) : null;
  });
  return mockFacts(l.row.qids, right, (q) => before.has(q), (q) => {
    const i = eb.idx.get(q);
    return i === undefined ? undefined : eb.key[i];
  });
}

/** What the mock draw counts as seen: the engine's last answers and the "true on the same rule" readings (D-56). */
function seenNow() {
  return seenOf(engState(), Date.now(), shownAt);
}

/** Days a "true on the same rule" reading is remembered (kv `sameRuleShown`, qid to day). */
const SHOWN_KEEP_DAYS = 14;

/** The readings shown in the last 14 days: qid to the local day it was shown (exported for tests). */
export function shownMap(): Record<string, string> {
  const m = prefsDoc.sameRuleShown;
  return m && typeof m === 'object' && !Array.isArray(m) ? (m as Record<string, string>) : {};
}
/** When a reading was shown, as the start of that local day (the draw ranks it as seen on that day). */
function shownAt(q: string): number | undefined {
  const d = shownMap()[q];
  if (typeof d !== 'string') return undefined;
  const t = new Date(`${d}T00:00:00`).getTime();
  return Number.isFinite(t) ? t : undefined;
}
/** Readings shown today: left out of today's plan and its top-ups (D-56). */
function shownToday(): Set<string> {
  const today = dayAt();
  return new Set(Object.entries(shownMap()).filter(([, d]) => d === today).map(([q]) => q));
}
async function markShown(q: string): Promise<void> {
  const today = dayAt();
  // the prefs merge is per key: null drops a reading older than 14 days
  const patch: Record<string, string | null> = {};
  for (const [k, d] of Object.entries(shownMap())) if (typeof d !== 'string' || daysBetween(d, today) >= SHOWN_KEEP_DAYS) patch[k] = null;
  patch[q] = today;
  prefsDoc = await need(store).savePrefs({ sameRuleShown: patch });
}

/**
 * A VERO statement of the same subtopic as `qid` and on the same rule (D-56, D-60), from the verified bank (the
 * engine's bank). Never `qid` itself, none of this session's or today's plan, no open mistake (its answer would help
 * close it falsely, D-06) and no reading shown in the last 14 days. Of those, only one with the same figure or a shared
 * content word qualifies (`pickSameRule`). Null, and no card, when none is left.
 */
function sameRuleFor(qid: string, l: Live): string | null {
  const eb = need(eng).eb;
  const i = eb.idx.get(qid);
  if (i === undefined) return null;
  const plan = prefsDoc.plan as StoredPlan | undefined;
  const busy = new Set<string>([...l.row.qids, ...(plan && Array.isArray(plan.blocks) ? plan.blocks.flatMap((b) => b.qids) : [])]);
  const st = engState();
  const siblings = (eb.bySub.get(eb.key[i]!) ?? [])
    .filter((j) => eb.ans[j] === 1 && j !== i)
    .map((j) => stmt(qiOf(eb.qid[j]!)));
  const m = stmt(qiOf(qid));
  return sameRuleFrom({ text: m.text, figure: m.figure }, subName(B.q[qiOf(qid)]), siblings, {
    busy,
    shown: shownMap(),
    history: (q) => st.items.get(q),
  });
}

/** The ministry name of a bank row's subtopic ("" when the chapter lists none). */
function subName(q: unknown[]): string {
  const ch = (B.chapters as { subs?: unknown[] }[])[q[0] as number];
  const n = ch && Array.isArray(ch.subs) ? ch.subs[q[4] as number] : undefined;
  return typeof n === 'string' ? n : '';
}

/** The answer log of a mock at hand-in: one event per answered statement, with its time and change (D-55). A mock
 *  started before v0.6.0 has no marks: its events keep ms 0 and changed 0, as they were stored then. */
function mockEvents(l: Live): EventRow[] {
  const r = l.row;
  const log = Array.isArray(r.mockLog) ? r.mockLog : [];
  return r.qids.flatMap((qid, i): EventRow[] => {
    const c = l.answers[i];
    if (!c) return [];
    const m = log[i];
    const ts = m && Number.isFinite(m.ts) && m.ts > 0 ? m.ts : r.start + i;
    const ms = m && Number.isFinite(m.ms) && m.ms > 0 ? Math.round(m.ms) : 0;
    return [{ sid: r.id, seq: i, qid, ok: ok(qid, c), ms, changed: mockChange(qid, m, c), mode: 'x', ts }];
  });
}

/** U-09: distinct statements answered wrong (or "Non lo so") in a session that are open mistakes now. */
function mistakesSavedOf(qids: string[], answers: (Choice | null)[]): number {
  const st = engState();
  const seen = new Set<string>();
  qids.forEach((qid, i) => {
    const c = answers[i];
    if (!c || (c !== 'N' && ok(qid, c))) return;
    const it = st.items.get(qid);
    if (it && it.tracked && !it.closed) seen.add(qid);
  });
  return seen.size;
}

function summary(l: Live): SessionSummary {
  const r = l.row;
  let correct = 0;
  const wrong: SessionSummary['wrong'] = [];
  r.qids.forEach((qid, i) => {
    const c = l.answers[i] ?? null;
    const item = stmt(qiOf(qid));
    const answerTrue = B.q[qiOf(qid)][2] === 1;
    if (c && c !== 'N' && ok(qid, c)) correct++;
    else if (c || r.kind === 'mock') wrong.push({ item, choice: c, answerTrue });
  });
  const answered = l.answers.filter((x) => x !== null).length;
  const errors = r.kind === 'mock' ? r.qids.length - correct : answered - correct;
  return {
    id: r.id,
    kind: r.kind,
    answered,
    correct,
    errors,
    passed: r.kind === 'mock' ? errors <= MOCK_MAX_ERRORS : null,
    wrong,
  };
}

// ---------- the facade ----------

export const api: Api = {
  async init() {
    const [lock, s, bank, manifest, priors] = await Promise.all([
      takeLock(),
      openStore(),
      getJson<any>('content/quiz.json'),
      getJson<{ files?: { path: string }[]; figures?: { fallback?: number[] } }>('content/manifest.json').catch(() => ({
        files: [],
        figures: undefined,
      })),
      // without priors the engine starts every item at difficulty 0 (it still works)
      getJson<Priors>('content/priors.json').catch(() => null),
      getJson<string[]>('content/lang/en/topics.json')
        .then((t) => {
          topicsEn = Array.isArray(t) ? t : [];
        })
        .catch(() => undefined),
    ]);
    store = s;
    B = indexBank(bank, null);
    eng = createEngine(bank, priors);
    stCache = null;
    derivedCache = null;
    contentFiles = new Set((manifest.files ?? []).map((f) => f.path));
    figureFallback = new Set(Array.isArray(manifest.figures?.fallback) ? manifest.figures.fallback : []);
    [prefsDoc, events, sessions, tests] = await Promise.all([s.getPrefs(), s.getEventsSince(0), s.getSessions(), s.getTests()]);
    // rows from an older restore of an old-app history: paper answers and paper tests (V1, V5)
    tests = upgradeLegacyRows(tests, sessions, events);
    prefs = readPrefs(prefsDoc);
    restoreLive(sessions, events);
    // a mock whose clock ran out while the app was closed is abandoned, not counted (D-34)
    for (const l of live.values()) {
      if (l.row.kind === 'mock' && l.row.deadline && l.row.deadline <= Date.now()) await api.finishSession(l.row.id, 'leave');
    }
    applyLook(prefs);
    if (prefs.lang) await loadPack(prefs.lang);
    bump();
    markReady();
    return { prefs: { ...prefs }, lock };
  },

  subscribe(cb) {
    listeners.add(cb);
    return () => listeners.delete(cb);
  },

  version: () => ver,

  async getToday() {
    const plan = await currentPlan();
    const today = plan.day;
    const doneToday = sessions.filter((s) => s.day === today && s.end && s.stepId);
    const steps: TodayStep[] = [];
    const check = findOpen((l) => l.row.kind === 'check');
    const checkAnswered = check ? check.answers.filter((x) => x !== null).length : 0;
    if (prefs.checkState === 'partial' || check) {
      steps.push({
        id: 'check', kind: 'check', reason: 'check', topic: null, chapter: null, weight: null,
        size: CHECK_N, minutes: Math.max(1, Math.round(((CHECK_N - checkAnswered) * meanSeconds(need(eng).eb, engState())) / 60)),
        state: 'later', answered: checkAnswered, msLeft: null,
      });
    }
    plan.blocks.forEach((b) => {
      const open = findOpen((l) => l.row.stepId === b.id);
      steps.push({
        id: b.id,
        kind: b.exam ? 'mock' : b.mode === RULES_ID ? 'rules' : b.mode === 'r' ? 'due' : 'practice',
        reason: b.reason,
        topic: b.ch !== null ? topicName(b.ch) : null,
        chapter: b.ch,
        weight: b.ch !== null ? (B.quota[b.ch] ?? null) : null,
        size: b.exam ? MOCK_N : b.qids.length,
        minutes: b.exam ? 20 : b.mode === RULES_ID ? Math.max(1, Math.round(b.minutes)) : stepMinutes(b.qids),
        state: (b.mode === RULES_ID ? revisedDays()[String(b.ch)] === today : doneToday.some((s) => ownsStep(s, b))) ? 'done' : 'later',
        answered: open ? open.answers.filter((x) => x !== null).length : 0,
        msLeft: open?.row.deadline ? Math.max(0, open.row.deadline - Date.now()) : null,
      });
    });
    // two review blocks get "part 1 of 2", so two steps never carry the same name (w4-r1 review)
    const dues = steps.filter((s) => s.kind === 'due');
    if (dues.length > 1) dues.forEach((s, k) => (s.part = { n: k + 1, of: dues.length }));
    // after a long break the due mistakes come before the mock (w4-r1 SME review): the mock then measures the
    // learner after the reviews, not after the gap
    const mockAt = steps.findIndex((s) => s.kind === 'mock' && s.state !== 'done' && s.answered === 0 && s.msLeft === null);
    if (mockAt >= 0 && dues.length && idleBefore(today) >= IDLE_WELCOME_DAYS) {
      const [mock] = steps.splice(mockAt, 1);
      const lastDue = steps.reduce((k, s, i) => (s.kind === 'due' ? i : k), -1);
      steps.splice(Math.max(mockAt, lastDue + 1), 0, mock!);
    }
    const next = steps.find((s) => s.state !== 'done');
    if (next) next.state = 'next';
    const left = steps.filter((s) => s.state !== 'done');
    return { day: today, steps, minutesLeft: left.reduce((a, s) => a + s.minutes, 0), done: left.length === 0, checkAnswered, checkToday: checkMinutesToday(today) > 0 };
  },

  async startSession(req) {
    if (req.kind === 'check') {
      const open = findOpen((l) => l.row.kind === 'check');
      if (open) return view(open);
      const qids = checkDraw();
      const l = await openLive('check', qids, qids.map(() => 'c'), {});
      if (prefs.checkState === 'none') await api.prefs.set({ checkState: 'partial' });
      return view(l);
    }
    if (req.kind === 'mock') {
      const open = findOpen((l) => l.row.kind === 'mock');
      if (open) return view(open);
      // unseen statements first, those answered in the last 3 days last (D-56)
      const qids = drawExam(need(eng).eb, Math.random, undefined, TUNE.unseenDraw ? seenNow() : undefined);
      const l = await openLive('mock', qids, qids.map(() => 'x'), { deadline: Date.now() + MOCK_MS });
      return view(l);
    }
    if (req.kind === 'step') {
      const open = findOpen((l) => l.row.stepId === req.stepId);
      if (open) return view(open);
      if (req.stepId === 'check') return api.startSession({ kind: 'check' });
      const plan = await currentPlan();
      const b = plan.blocks.find((x) => x.id === req.stepId);
      if (!b) throw new Error(`no step ${req.stepId} today`);
      if (b.exam) {
        const l = await openLive('mock', b.qids, b.modes, { stepId: b.id, deadline: Date.now() + MOCK_MS });
        return view(l);
      }
      return view(await openLive('practice', b.qids, b.modes, { stepId: b.id }));
    }
    const qids = req.chapter !== undefined ? chapterDraw(req.chapter, PRACTICE_N) : drawExam(need(eng).eb, Math.random).slice(0, PRACTICE_N);
    return view(await openLive('practice', qids, qids.map(() => 'p'), {}));
  },

  answer({ sessionId, index, choice, ms }) {
    const l = live.get(sessionId);
    if (!l) throw new Error(`no open session ${sessionId}`);
    const qid = l.row.qids[index];
    if (qid === undefined) throw new Error(`no item ${index} in ${sessionId}`);
    const right = ok(qid, choice);
    const answerTrue = B.q[qiOf(qid)][2] === 1;
    const before = l.answers[index] ?? null;
    l.answers[index] = choice;
    let saved: Promise<void>;
    if (l.row.kind === 'mock') {
      // a mock answer can change until hand-in; events are written then, with the time spent and whether it changed
      (l.row as Record<string, unknown>).mockAns = l.answers.slice();
      const took = Number.isFinite(ms) && ms > 0 ? Math.round(ms) : 0;
      const log = Array.isArray(l.row.mockLog) ? l.row.mockLog.slice() : l.row.qids.map(() => null);
      const was = log[index];
      log[index] = was ? { ...was, last: choice, ms: was.ms + took, ts: Date.now() } : { first: choice, last: choice, ms: took, ts: Date.now() };
      l.row.mockLog = log;
      saved = persist(l);
    } else {
      const ts = Date.now();
      const changed: 0 | 1 | 2 = before === null ? 0 : before !== 'N' && ok(qid, before) === 1 && right === 0 ? 1 : 2;
      // never below 0: a clock that steps back would make a time the store and a backup refuse
      const took = Number.isFinite(ms) && ms > 0 ? Math.round(ms) : 0;
      const ev: EventRow = { sid: sessionId, seq: 0, qid, ok: right, ms: took, changed, mode: l.row.modes?.[index] ?? 'p', ts };
      if (choice === 'N') ev.dk = 1;
      const at = l.events.findIndex((e) => e.qid === qid);
      if (at >= 0) l.events[at] = ev;
      else l.events.push(ev);
      if (l.row.kind === 'check') {
        const n = l.answers.filter((x) => x !== null).length;
        if (n >= CHECK_N && prefs.checkState !== 'done') void api.prefs.set({ checkState: 'done' });
      }
      saved = persist(l);
    }
    syncMemory(l);
    // a wrong answer in practice: one true statement on the same rule, read and not asked (D-56)
    let sameRule: SameRuleView | null = null;
    if (l.row.kind === 'practice' && right === 0 && choice !== 'N') {
      const sib = sameRuleFor(qid, l);
      if (sib) {
        sameRule = { item: stmt(qiOf(sib)), meaning: getLang() === 'en' ? (pack()?.meaning[sib] ?? null) : null };
        saved = Promise.all([saved, markShown(sib)]).then(() => undefined);
      }
    }
    bump();
    const help = l.row.kind === 'practice' ? pack() : null;
    return {
      correct: right === 1,
      answerTrue,
      why: help?.why[qid] ?? null,
      meaning: help?.meaning[qid] ?? null,
      sameRule,
      saved,
    };
  },

  async finishSession(id, how) {
    const l = live.get(id);
    if (!l) throw new Error(`no session ${id}`);
    const now = Date.now();
    if (l.row.kind === 'check') {
      // the check stays open until all 60 are answered: "See my result now" from 25 answers, then Today offers
      // "Finish the check" and resumes at the next unanswered statement (D-03)
      const sum = summary(l);
      if (sum.answered < CHECK_N) {
        if (sum.answered >= CHECK_MIN_RESULT && how === 'done') {
          await api.prefs.set({ checkState: 'partial' });
          await invalidatePlan(); // the plan is rebuilt from the answers so far
        }
        await l.writing;
        return sum;
      }
    }
    l.row.end = now;
    if (l.row.kind === 'mock') {
      l.row.abandoned = how === 'leave';
      l.events = mockEvents(l);
      l.row.activeMs = Math.min(now, l.row.deadline ?? now) - l.row.start;
    }
    const sum = summary(l);
    syncMemory(l);
    await persist(l);
    if (l.row.kind !== 'check') sum.mistakesSaved = mistakesSavedOf(l.row.qids, l.answers);
    if (l.row.kind === 'mock' && how !== 'leave') {
      const t: TestRow = {
        id, date: l.row.day, errors: sum.errors, secs: Math.round((Math.min(now, l.row.deadline ?? now) - l.row.start) / 1000),
        ...mockFactsOf(l),
      };
      const before = repeatKey();
      await need(store).saveTest(t);
      tests = tests.filter((x) => x.id !== id).concat([t]);
      // ruling #7: a rule now missed in 2 of the last 5 mocks gets its rules step and block today, after this mock
      if (repeatKey() !== before) await invalidatePlan();
    }
    if (l.row.kind === 'check') {
      await api.prefs.set({ checkState: 'done' });
      await invalidatePlan(); // a plan built before the end of the check is out of date
    }
    live.delete(id);
    bump();
    return sum;
  },

  async getProgress() {
    const d = derived();
    // the stops read the held E of the day, as Stats and Result do (D-78)
    const miles = heldMiles();
    // the road reads in order: stops are ticked only up to "You are here". A later stop already reached on its own
    // stays open until the ones before it are done (w4-r1 review: "Mistakes under control" ticked before "Trap words")
    const cur = miles.findIndex((y) => !y.done);
    const stops = miles.map((x, i) => ({
      id: x.id,
      state: cur === -1 || i < cur ? ('done' as const) : i === cur ? ('now' as const) : ('later' as const),
      progress: x.progress,
      checks: x.checks,
    }));
    const per = B.chapters.map(() => ({ right: 0, total: 0 }));
    for (const e of events) {
      if (e.mode === 'r' || e.mode === 's' || e.mode === 'k') continue;
      const qi = B.byQid[e.qid];
      if (qi === undefined) continue;
      const c = per[B.q[qi][0]];
      if (!c) continue;
      c.total++;
      if (e.ok) c.right++;
    }
    // U-11: the same ranking as Result's "Likely weak so far"
    const topics = rankTopics<ProgressView['topics'][number]>(
      per.map((c: { right: number; total: number }, chapter: number): ProgressView['topics'][number] => ({ chapter, name: topicName(chapter), ...c, weight: Math.round(B.quota[chapter]) })),
      chapterRanks(need(eng).eb, d.st, clock()).rank,
    );
    const mocks = handedInMocks().map(({ id, day, errors }) => ({ id, day, errors }));
    const repeated = repeatedRules(countedMocks().map((m) => tests.find((t) => t.id === m.id)?.missedSubs as string[] | undefined)).map(ruleName);
    return { stops, topics, mocks, studyDays: engineStudyDays(d.st.days).length, repeated };
  },

  async getMistakes() {
    // mistakes are the engine's tracked items: answered wrong at least once, or "Non lo so" in the check
    const st = engState();
    const c = clock();
    const today = dayOf(c.now, c);
    const dkOnly = new Set<string>();
    const answered = new Map<string, EventRow[]>();
    for (const e of events) answered.set(e.qid, [...(answered.get(e.qid) ?? []), e]);
    for (const [qid, evs] of answered) if (evs.every((e) => e.dk)) dkOnly.add(qid);
    const groups = new Map<number, MistakeRow[]>();
    let learned = 0;
    let dueToday = 0;
    for (const [qid, it] of st.items) {
      if (!it.tracked) continue;
      const qi = B.byQid[qid];
      if (qi === undefined) continue;
      if (it.closed) {
        learned++;
        continue;
      }
      const item = stmt(qi);
      // a mistake made today is due tomorrow at the earliest (D-56)
      const memDue = it.mem ? dayOf(it.mem.due, c) : today;
      const due = it.lastWrongDay === today && memDue <= today ? addDay(today, 1) : memDue;
      const row: MistakeRow = { item, lastTs: it.last, due, dueToday: due <= today, isNew: dkOnly.has(item.qid) };
      if (row.dueToday) dueToday++;
      groups.set(item.chapter, [...(groups.get(item.chapter) ?? []), row]);
    }
    const out = [...groups.entries()]
      .map(([chapter, rows]) => ({ chapter, name: topicName(chapter), rows: rows.sort((a, b) => a.due.localeCompare(b.due)) }))
      .sort((a, b) => B.quota[b.chapter] * b.rows.length - B.quota[a.chapter] * a.rows.length);
    return { learned, dueToday, groups: out };
  },

  async getWords() {
    const rows = await need(store).getWords();
    await loadPack(getLang()).catch(() => undefined);
    const traps = pack()?.traps?.words ?? [];
    return rows.map((w) => ({
      word: w.word,
      meaning: glossOf(w.word),
      trap: traps.find((e) => e.w === w.word)?.does ?? null,
      own: typeof w.own === 'string' ? w.own : null,
      qids: w.q,
    }));
  },

  topicName,

  prefs: {
    get: () => ({ ...prefs }),
    async set(patch) {
      const old = prefs;
      // theme and text size show at once, not after the write: a slow disk must not make the click look lost (DEF-23)
      const look = 'theme' in patch || 'textSize' in patch;
      if (look) applyLook({ ...prefs, ...patch, lang: prefs.lang });
      let next: PrefsDoc;
      try {
        next = await need(store).savePrefs(toDoc(patch));
      } catch (e) {
        if (look) applyLook(old);
        throw e;
      }
      prefsDoc = next;
      prefs = readPrefs(next);
      applyLook(prefs);
      // a new language is saved: say so before its help pack loads, so Welcome can open Setup at once (DEF-43, D-73)
      if (patch.lang) {
        bump();
        await loadPack(patch.lang);
      }
      // only a value that really changed rebuilds the day: a restore writes the same check state again (D-40, D-44)
      if (prefs.minutes !== old.minutes || prefs.examDate !== old.examDate || prefs.checkState !== old.checkState) await invalidatePlan();
      bump();
      return { ...prefs };
    },
  },

  backup: {
    async save() {
      const file = await exportBackup(need(store));
      return { fileName: backupFileName(file.exportedAt), text: serializeBackup(file) };
    },
    preview: (text) => previewBackup(need(store), text),
    async restore(text) {
      const s = need(store);
      // the day's plan is kept through a restore (US-03, US-12, D-40): the merged answers shape tomorrow's plan.
      // This device's plan wins only when one of its steps was already started here today; otherwise the plan saved
      // in the copy (same day, same engine) comes back as it was: steps, topics and done state.
      const c0 = clock();
      const day0 = dayOf(c0.now, c0);
      const localPlan = prefsDoc.plan as StoredPlan | undefined;
      const localUsable = !!localPlan && Array.isArray(localPlan.blocks) && localPlan.day === day0;
      const localStarted =
        localUsable &&
        localPlan.blocks.some(
          (b) => sessions.some((x) => x.day === day0 && ownsStep(x, b)) || [...live.values()].some((l) => ownsStep(l.row, b)),
        );
      const filePlan = planInFile(text, day0);
      const keepPlan = localStarted ? localPlan : (filePlan ?? (localUsable ? localPlan : undefined));
      const report = await importBackup(s, text);
      [prefsDoc, events, sessions, tests] = await Promise.all([s.getPrefs(), s.getEventsSince(0), s.getSessions(), s.getTests()]);
      tests = upgradeLegacyRows(tests, sessions, events);
      prefs = readPrefs(prefsDoc);
      // M-11: the copy just restored is a copy the learner has; Today's "Save a copy" reminder starts again from today
      await markBackupSaved().catch(() => undefined);
      // the merged answers give a new verdict now, not tomorrow (U-03 holds the goal within a day of one history)
      goalHoldMem = null;
      prefsDoc = await s.savePrefs({ goalHold: null });
      // V6: a learner who restores a history of CHECK_N answers or more before starting the check does not need the
      // 60-statement check (its slots were reserved in the plan but the step was never shown): the check is done.
      // A copy saved during the check carries 'partial' and keeps it.
      if (prefs.checkState === 'none' && events.length >= CHECK_N) {
        prefsDoc = await s.savePrefs({ checkState: 'done' });
        prefs = readPrefs(prefsDoc);
      }
      live.clear();
      restoreLive(sessions, events);
      const c = clock();
      if (keepPlan && Array.isArray(keepPlan.blocks) && keepPlan.day === dayOf(c.now, c)) await savePlan(keepPlan);
      else await invalidatePlan();
      applyLook(prefs);
      // the copy may bring another language
      if (prefs.lang) await loadPack(prefs.lang);
      bump();
      return report;
    },
  },
};

// ---------- mock screens (added for UI-SPEC 5.7 / 5.8) ----------

/** The open (not finished) session of this kind, or null. Never creates one: the Mock screen uses it to skip the confirm card. */
export function getOpenSession(kind: SessionKind): SessionView | null {
  const l = findOpen((x) => x.row.kind === kind);
  return l ? view(l) : null;
}

/** Every chapter with its name in the active language, in bank order (Practice tab, "Choose a topic"). */
export function chapterList(): { chapter: number; name: string }[] {
  const chs: unknown[] = Array.isArray(B?.chapters) ? B.chapters : [];
  return chs.map((_, chapter) => ({ chapter, name: topicName(chapter) }));
}

export interface MockDebriefItem {
  item: StatementView;
  /** The answer given, or null when left blank (a blank counts as an error). */
  choice: Choice | null;
  answerTrue: boolean;
  /** The explanation in the interface language; null when missing. */
  why: string | null;
  /** The statement's topic in the interface language: the row's fallback when the bank has no rule name (ruling #8). */
  topic: string;
  /** The English meaning: EN users only, as in practice (M-05); else null. */
  meaning: string | null;
}

export interface MockDebriefView {
  id: string;
  day: string;
  answered: number;
  errors: number;
  passed: boolean;
  /** Wrong and blank statements, in exam order. */
  wrong: MockDebriefItem[];
  /** The topic with most errors in this mock: only when it has 2 errors or more and strictly more than any other
   *  topic (U-05); else null. */
  weakest: { chapter: number; name: string; errors: number } | null;
  /** The errors are spread: no single topic stands out (U-05). False with no errors. Always set by the facade. */
  spread?: boolean;
  /** The rules (subtopics) missed in this mock, most errors first, then exam weight; at most 3 (ruling #8). */
  weakRules: (RuleName & { errors: number })[];
  /** Answers changed before hand-in, and how many of them went from right to wrong (D-55); 0 for older mocks. */
  changed: { n: number; rightToWrong: number };
  /** False for a third mock on one day: scored, but not counted toward M4 and M5 (ruling #10). */
  counted: boolean;
  /** Mocks a day that count (MOCKS_PER_DAY). */
  perDay: number;
  /** U-09: "Mock-ready" (M4) is not reached yet, so the debrief reads as practice for the form, not a verdict.
   *  Always set by the facade. */
  early?: boolean;
  /** U-09: wrong statements of this mock now open in Mistakes. Always set by the facade. */
  mistakesSaved?: number;
}

/** U-05: the topic with most errors, only when it has at least WEAKEST_MIN errors and strictly more than every other
 *  topic. Otherwise no topic is named and, when there are errors, they are `spread`. */
export const WEAKEST_MIN = 2;
export function weakestOf(per: Map<number, number>): { weakest: MockDebriefView['weakest']; spread: boolean } {
  const rows = [...per.entries()].filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]);
  const top = rows[0];
  if (!top) return { weakest: null, spread: false };
  // one error is neither a weak topic nor spread: no line, the rule line names its rule (D-78)
  if (rows.length === 1 && top[1] === 1) return { weakest: null, spread: false };
  if (top[1] < WEAKEST_MIN || (rows[1] && rows[1][1] === top[1])) return { weakest: null, spread: true };
  return { weakest: { chapter: top[0], name: topicName(top[0]), errors: top[1] }, spread: false };
}

/**
 * The debrief of a handed-in mock: the given id, or the latest counted mock when omitted.
 * Rebuilt from the stored session (qids and answers), so it survives a reload. Null when there is none.
 */
export async function getMockDebrief(id?: string): Promise<MockDebriefView | null> {
  const rows = sessions.filter((s) => {
    const r = s as Live['row'];
    return r.kind === 'mock' && !!r.end && !r.abandoned && Array.isArray(r.qids) && (id === undefined || r.id === id);
  }) as Live['row'][];
  const r = rows.sort((a, b) => (b.end ?? 0) - (a.end ?? 0))[0];
  if (!r) return null;
  const given = ((r as Record<string, unknown>).mockAns as (Choice | null)[] | undefined) ?? [];
  const help = pack();
  const wrong: MockDebriefItem[] = [];
  let answered = 0;
  r.qids.forEach((qid, i) => {
    const c = given[i] ?? null;
    if (c) answered++;
    if (c && c !== 'N' && ok(qid, c)) return;
    const qi = qiOf(qid);
    wrong.push({ item: stmt(qi), choice: c, answerTrue: B.q[qi][2] === 1, why: help?.why[qid] ?? null, topic: topicName(B.q[qi][0]), meaning: help?.meaning[qid] ?? null });
  });
  const log = Array.isArray((r as Live['row']).mockLog) ? ((r as Live['row']).mockLog as (MockMark | null)[]) : [];
  const changed = { n: 0, rightToWrong: 0 };
  r.qids.forEach((qid, i) => {
    const c = given[i];
    const k = c ? mockChange(qid, log[i], c) : 0;
    if (k) changed.n++;
    if (k === 1) changed.rightToWrong++;
  });
  const per = new Map<number, number>();
  for (const w of wrong) per.set(w.item.chapter, (per.get(w.item.chapter) ?? 0) + 1);
  const { weakest, spread } = weakestOf(per);
  const counted = !tests.some((t) => t.id === r.id) || countedMocks().some((m) => m.id === r.id);
  const bySub = new Map<string, number>();
  for (const w of wrong) {
    const q = B.q[qiOf(w.item.qid)];
    const k = `${q[0]}:${q[4]}`;
    bySub.set(k, (bySub.get(k) ?? 0) + 1);
  }
  const weakRules = [...bySub.entries()]
    .map(([k, errors], n) => ({ ...ruleName(k), errors, n }))
    .sort((a, b) => b.errors - a.errors || (B.quota[b.chapter] ?? 0) - (B.quota[a.chapter] ?? 0) || a.n - b.n)
    .slice(0, 3)
    .map(({ n: _n, ...x }) => x);
  const early = !derived().miles.find((m) => m.id === 'M4')?.done;
  const mistakesSaved = mistakesSavedOf(r.qids, r.qids.map((_, i) => given[i] ?? null));
  return {
    id: r.id, day: r.day, answered, errors: wrong.length, passed: wrong.length <= MOCK_MAX_ERRORS, wrong, weakest, spread, weakRules, changed, counted, perDay: MOCKS_PER_DAY, early, mistakesSaved,
  };
}

/** True when the error review on new statements of the missed rules replaces the re-ask (TUNE.errSiblings, D-57);
 *  after a practice session only when TUNE.errPractice is on too. */
export function errorReviewOn(after: 'mock' | 'practice' = 'mock'): boolean {
  return TUNE.errSiblings && (after === 'mock' || TUNE.errPractice);
}

/**
 * The error review (D-57, ruling #4): after a mock or a practice session with errors, 3 new statements for each missed
 * rule (at most 5 rules, about 12 minutes), each rule's card first. Only with TUNE.errSiblings on; otherwise the mock
 * keeps its re-ask (startMockReview).
 */
export async function startErrorReview(from: { mockId: string } | { sessionId: string }): Promise<SessionView> {
  const e = need(eng);
  let missed: string[];
  if ('mockId' in from) {
    const d = await getMockDebrief(from.mockId);
    missed = d ? d.wrong.map((w) => w.item.qid) : [];
  } else {
    const l = live.get(from.sessionId);
    const evs = l ? l.events : events.filter((x) => x.sid === from.sessionId);
    missed = evs.filter((x) => x.ok === 0).map((x) => x.qid);
  }
  if (!missed.length) throw new Error('nothing to review');
  const past = tests.filter((x) => Array.isArray(x.missedSubs)).sort((a, b) => String(a.date).localeCompare(String(b.date))).slice(-5).map((x) => x.missedSubs as string[]);
  const shown = shownToday();
  const b = errorReview(e.eb, engState(), { missed, pastMissedSubs: past, available: (q) => !shown.has(q), seen: shownAt }, { now: Date.now() }, Math.random);
  if (!b) throw new Error('no new statements for these rules');
  const rules = ruleCards(b.forSub ?? [], missed);
  return view(await openLive('practice', b.items, b.items.map(() => 'w'), { rules }));
}

/** The rule card before the first statement asked for each missed rule (`forSub`, per item): the Why of the missed
 *  statements of that rule (D-57). In Italian the title is the chapter's first Italian rule note, when there is one. */
function ruleCards(forSub: string[], missed: string[]): (RuleCardView | null)[] {
  const eb = need(eng).eb;
  const help = pack();
  const notes = getLang() === 'it' ? help?.notes : null;
  const keyOf = (q: string) => eb.key[eb.idx.get(q) ?? -1];
  const done = new Set<string>();
  return forSub.map((k) => {
    if (done.has(k)) return null;
    done.add(k);
    const c = +k.split(':')[0]!;
    const note = (notes?.rules ?? []).find((r) => r.ch?.includes(c));
    return {
      title: note?.title ?? topicName(c),
      lines: missed.filter((m) => keyOf(m) === k).map((m) => help?.why[m]).filter((x): x is string => !!x).slice(0, 2),
    };
  });
}

/** Open a practice session on the wrong and blank statements of a handed-in mock ("Practise these 6"). */
export async function startMockReview(id: string): Promise<SessionView> {
  const d = await getMockDebrief(id);
  if (!d || d.wrong.length === 0) throw new Error(`nothing to review in ${id}`);
  const qids = d.wrong.map((w) => w.item.qid);
  return view(await openLive('practice', qids, qids.map(() => 'r'), {}));
}

// ---------- Settings, Help and About (added for UI-SPEC 5.12) ----------

// The Windows-facing facts live in src/platform/windows.ts (S0 seam, D-53); re-exported so no import changes.
export { APP_VERSION, INSTALLER_URL, ISSUES_URL, REPO_URL, isWindowsApp, openExternal, windowsInstallerPublished } from '../platform/windows';

/** URL of a third-party licence text under licences/ (public/licences/, precached). */
export function licenceUrl(file: string): string {
  return `${BASE}licences/${file}`;
}

/** URL of a file under content/ (e.g. the QuizPatenteB licence text). */
export function contentUrl(path: string): string {
  return `${BASE}content/${path}`;
}

export interface AboutInfo {
  /** App version (VITE_APP_VERSION) or 'dev'. */
  version: string;
  /** YYYY-MM-DD of the SME's last check of the ministry list (manifest.json listCheckedOn), or null. */
  listCheckedOn: string | null;
}

/** Facts for About. Never throws: a missing manifest gives listCheckedOn null. */
export async function getAboutInfo(): Promise<AboutInfo> {
  const version = APP_VERSION;
  try {
    const m = await getJson<{ listCheckedOn?: unknown }>('content/manifest.json');
    const d = typeof m.listCheckedOn === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(m.listCheckedOn) ? m.listCheckedOn : null;
    return { version, listCheckedOn: d };
  } catch {
    return { version, listCheckedOn: null };
  }
}

export type SavedCopy = { fileName: string; where: 'downloads' | 'chosen' } | { fileName: string; where: 'cancelled' };

/**
 * Build the backup and hand it to the platform: a download on the web (lands in Downloads),
 * a save dialog in the Windows app. 'cancelled' when the learner closes the dialog.
 */
export async function saveBackupFile(): Promise<SavedCopy> {
  const { fileName, text } = await api.backup.save();
  if (isWindowsApp()) {
    const [{ save }, { writeTextFile }] = await Promise.all([import('@tauri-apps/plugin-dialog'), import('@tauri-apps/plugin-fs')]);
    const path = await save({ defaultPath: fileName, filters: [{ name: 'Via Libera', extensions: ['json'] }] });
    if (!path) return { fileName, where: 'cancelled' };
    await writeTextFile(path, text);
    return { fileName: path.split(/[\\/]/).pop() ?? fileName, where: 'chosen' };
  }
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  a.rel = 'noopener';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return { fileName, where: 'downloads' };
}

/** Delete everything on this device (UI-SPEC 5.12 Reset). Afterwards the first-run guards send the learner to Welcome. */
export async function resetAll(): Promise<void> {
  const s = need(store);
  // let pending answer writes land first, so none re-creates a session after the wipe
  for (const l of live.values()) await l.writing.catch(() => undefined);
  await s.resetAll();
  live.clear();
  prefsDoc = { id: 'me' };
  prefs = { ...DEFAULT_PREFS };
  goalHoldMem = null;
  events = [];
  tests = [];
  sessions = [];
  stCache = null;
  derivedCache = null;
  snapDay = '';
  try {
    localStorage.removeItem('vl.theme');
    localStorage.removeItem('vl.size');
  } catch {
    /* ignore */
  }
  applyLook(prefs);
  bump();
}

// Browser install ("Use it like an app", Help > Get the Windows app). The event is kept so Help can offer it later.
type InstallPromptEvent = Event & { prompt(): Promise<void>; userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }> };
let installEvent: InstallPromptEvent | null = null;
let appInstalled = false;
if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    installEvent = e as InstallPromptEvent;
    bump();
  });
  window.addEventListener('appinstalled', () => {
    installEvent = null;
    appInstalled = true;
    bump();
  });
}

/** ready: the browser offers an install; installed: already running as an installed app; manual: use the browser menu. */
export function installState(): 'ready' | 'installed' | 'manual' {
  if (appInstalled || (typeof matchMedia === 'function' && matchMedia('(display-mode: standalone)').matches)) return 'installed';
  return installEvent ? 'ready' : 'manual';
}

/** Show the browser's install prompt. True when the learner accepted. */
export async function promptInstall(): Promise<boolean> {
  const e = installEvent;
  if (!e) return false;
  installEvent = null;
  await e.prompt();
  const { outcome } = await e.userChoice;
  if (outcome === 'accepted') appInstalled = true;
  bump();
  return outcome === 'accepted';
}

// ---------- first run (added for UI-SPEC 5.1–5.4 and the section 8 hints) ----------

export interface CheckResultView {
  /** Answers given in the check (of `total`). */
  answered: number;
  total: number;
  /** The check was ended early ("See my result now"): label the Result "A first guess". */
  early: boolean;
  /** False below 25 answers with the check not finished: no error number may be shown (D-04). */
  ready: boolean;
  /** Expected exam errors: mid and the 10th–90th percentile of the error count (D-04). */
  errors: { mid: number; lo: number; hi: number };
  /** "Likely weak so far": chapters with at least 3 answers and 2 wrong in the check, weakest first, at most 3. */
  weak: { chapter: number; name: string; right: number; total: number }[];
  /** Hours of study to be ready, as a range. */
  hours: { lo: number; hi: number };
  /** Study days so far; before 5 the hours line is "a first guess" (D-05). */
  studyDays: number;
  minutes: number;
  /** U-03: the goal of the first day: label it "first estimate". Always set by the facade. */
  firstEstimate?: boolean;
  /** U-03: false until a mock has passed: the no-date window has no earliest day (`from` equals `to`, "ready by about
   *  {to}"). Always set by the facade. */
  earliest?: boolean;
  /** U-04: the one-line reason (see GoalStatus.reasonKey). Always set by the facade. */
  reasonKey?: GoalReason | null;
  /** Goal sentence: no date → the ready window (YYYY-MM-DD); with a date → on track, tight or not reachable (D-49). */
  goal:
    | { kind: 'noDate'; from: string; to: string }
    | { kind: 'reachable' }
    | { kind: 'tight'; date: string }
    | { kind: 'hard'; date: string }
    | { kind: 'past' };
}

const CHECK_WEAK_MIN = 3;
const CHECK_WEAK_WRONG = 2;
/** U-11 (PO proposal, SME/UX to rule, D-71): a topic counts as weak only when at least this share of its answers is
 *  wrong. */
export const WEAK_SHARE = 1 / 3;

/**
 * U-11: the one ranking of topics, weakest first, for Result ("Likely weak so far") and Progress ("weakest first"): the
 * share answered wrong, highest first; then the engine's chapter rank (its share of expected errors); then the exam
 * weight. Topics with no answers go last.
 */
export function rankTopics<T extends { chapter: number; right: number; total: number }>(rows: T[], ranks: Record<number, number> = {}): T[] {
  const wrongShare = (x: T) => (x.total ? (x.total - x.right) / x.total : -1);
  return rows
    .map((x, k) => ({ x, k }))
    .sort((a, b) => wrongShare(b.x) - wrongShare(a.x) || (ranks[a.x.chapter] ?? 99) - (ranks[b.x.chapter] ?? 99) || (B.quota[b.x.chapter] ?? 0) - (B.quota[a.x.chapter] ?? 0) || a.k - b.k)
    .map(({ x }) => x);
}
/** U-11: weak on the evidence so far: enough answers, at least 2 wrong and at least WEAK_SHARE of them wrong. */
export const isWeak = (c: { right: number; total: number }): boolean =>
  c.total >= CHECK_WEAK_MIN && c.total - c.right >= CHECK_WEAK_WRONG && (c.total - c.right) / c.total >= WEAK_SHARE - 1e-9;

/** The smallest error count whose cumulative probability reaches q. */
function quantile(d: number[], q: number): number {
  let acc = 0;
  for (let k = 0; k < d.length; k++) {
    acc += d[k] as number;
    if (acc >= q - 1e-9) return k;
  }
  return d.length - 1;
}

/** The latest check session row (open or finished), or null. */
function latestCheck(): SessionRow | null {
  const rows = sessions.filter((s) => (s as Live['row']).kind === 'check');
  return rows.sort((a, b) => b.start - a.start)[0] ?? null;
}

/** Answers in the open check, or null when no check is open. Never creates one. */
export function openCheckAnswered(): number | null {
  const l = findOpen((x) => x.row.kind === 'check');
  return l ? l.answers.filter((x) => x !== null).length : null;
}

/**
 * "Likely weak so far": the chapters of the latest check with enough wrong answers, by the engine's chapter ranking, at
 * most 3. Result lists them and the plan of the same day starts with them, in this order (D-41, D-44).
 */
function weakInCheck(): { chapter: number; right: number; total: number }[] {
  const row = latestCheck();
  const per = new Map<number, { right: number; total: number }>();
  for (const e of row ? events.filter((x) => x.sid === row.id) : []) {
    const qi = B.byQid[e.qid];
    if (qi === undefined) continue;
    const ch = B.q[qi][0] as number;
    const c = per.get(ch) ?? { right: 0, total: 0 };
    c.total++;
    if (e.ok === 1 && !e.dk) c.right++;
    per.set(ch, c);
  }
  const { rank: ranks } = chapterRanks(need(eng).eb, engState(), clock());
  return rankTopics(
    [...per.entries()].filter(([, c]) => isWeak(c)).map(([chapter, c]) => ({ chapter, ...c })),
    ranks,
  ).slice(0, 3);
}

/** The first Result (UI-SPEC 5.4), from the latest check and the current model. */
export async function getCheckResult(): Promise<CheckResultView> {
  const row = latestCheck();
  const mine = row ? events.filter((e) => e.sid === row.id) : [];
  const weak = weakInCheck().map((w) => ({ ...w, name: topicName(w.chapter) }));

  // E and the error band from the engine (D-04): mid = E rounded; lo/hi = 10th/90th percentile of the error count
  const d = derived();
  // U-02, U-03: the verdict, E, hours and status are the ones Progress reads (goalVerdict), held for the day
  const v = goalVerdict();
  const { E, hours: h, status } = v;
  const dist = errorDist(E.pw, need(eng).eb.quota);
  const errors = { mid: Math.round(E.mid), lo: quantile(dist, 0.1), hi: quantile(dist, 0.9) };
  errors.lo = Math.min(errors.lo, errors.mid);
  errors.hi = Math.max(errors.hi, errors.mid);

  const hours = { lo: Math.max(1, Math.floor(h.lo)), hi: Math.max(2, Math.ceil(h.hi)) };
  hours.hi = Math.max(hours.hi, hours.lo + 1);
  const goal: CheckResultView['goal'] =
    status.kind === 'noDate'
      ? { kind: 'noDate', from: v.earliest ? status.lo : status.hi, to: status.hi }
      : status.kind === 'past'
        ? { kind: 'past' }
        : status.kind === 'onTrack'
          ? { kind: 'reachable' }
          : // D-49: a tight first-run result gets the tight sentence, never the on-track one
            { kind: status.state === 'tight' ? 'tight' : 'hard', date: status.date };

  const answered = mine.length;
  const done = prefs.checkState === 'done';
  return {
    answered,
    total: CHECK_N,
    early: !done,
    ready: done || answered >= CHECK_MIN_RESULT,
    errors,
    weak,
    hours,
    studyDays: engineStudyDays(d.st.days).length,
    minutes: prefs.minutes,
    goal,
    firstEstimate: v.firstEstimate,
    earliest: v.earliest,
    reasonKey: status.kind === 'noDate' || status.kind === 'unreachable' ? (status.reason ?? null) : null,
  };
}

/**
 * A check figure failed to load: swap statement `index` for another one of the same chapter (no figure when possible).
 * Nothing is recorded for the failed one (D-31). Returns the updated session.
 */
export async function replaceCheckItem(sessionId: string, index: number): Promise<SessionView> {
  const l = live.get(sessionId);
  if (!l) throw new Error(`no open session ${sessionId}`);
  const old = l.row.qids[index];
  if (old === undefined || l.answers[index] !== null) return view(l);
  // verified statements only, from the engine's view of the bank
  const eb = need(eng).eb;
  const ch = B.q[qiOf(old)][0] as number;
  const used = new Set(l.row.qids);
  const pool = (eb.byCh[ch] ?? []).filter((i) => !used.has(eb.qid[i] as string));
  const plain = pool.filter((i) => !eb.fig[i]);
  const from = plain.length ? plain : pool;
  if (!from.length) return view(l);
  const i = from[Math.floor(Math.random() * from.length)] as number;
  l.row.qids = l.row.qids.slice();
  l.row.qids[index] = eb.qid[i] as string;
  syncMemory(l);
  await persist(l);
  bump();
  return view(l);
}

// offline readiness of the web build (D-65): reported, never waited on to start
export { type OfflineStatus, figuresReady, offlineStatus, subscribeOffline, useOfflineStatus } from '../platform/offline';

let persistAsked = false;
/** Ask the browser once per run to keep our storage (requested when the Result is shown, D-25). */
export function requestPersistOnce(): void {
  if (persistAsked) return;
  persistAsked = true;
  void navigator.storage?.persist?.().catch(() => false);
}

// ---------- daily screens (added for UI-SPEC 5.5 / 5.6 / 5.8) ----------

/** The open (not finished) session with this id, or null. The Session screen uses it to resume after a reload. */
export function getSessionView(id: string): SessionView | null {
  const l = live.get(id);
  return l && !l.row.end ? view(l) : null;
}

/** "Hide this explanation for me": true when the learner hid the Why of this statement. */
export function isWhyHidden(qid: string): boolean {
  const h = prefsDoc.hiddenWhy;
  return Array.isArray(h) && h.includes(qid);
}

/** Hide the Why of one statement on this device (nothing leaves the device). */
export async function hideWhy(qid: string): Promise<void> {
  const cur = Array.isArray(prefsDoc.hiddenWhy) ? (prefsDoc.hiddenWhy as string[]) : [];
  if (cur.includes(qid)) return;
  prefsDoc = await need(store).savePrefs({ hiddenWhy: [...cur, qid] });
  bump();
}

// ---------- one goal verdict (U-02, U-03, D-71) ----------

/** The hours and E behind the goal, held for the day (U-03): computed at the first read of a day (and again when the
 *  check state changes), then the same for every read that day, so answering more, or worse, never moves the verdict
 *  within a day. After a failed mock the new day's hours are never below the held ones, so a failed mock never moves a
 *  date earlier. */
interface GoalHold {
  key: string;
  day: string;
  hours: HoursRange;
  /** The whole E of the day, with the pass chance and the per-chapter and pass ranges that Stats reads (D-74). */
  E: ERange;
  /** Stats' rule rows, held with E (D-78): rule key → [p, lo, hi] from subSkill. Older holds lack it. */
  subs?: HeldSubs;
}
type HeldSubs = Record<string, [number, number, number]>;

/** Every rule's chance right and range (subSkill), rounded, as Stats shows them under each topic (D-72, D-78). */
function subsNow(st: EngineState): HeldSubs {
  const eb = need(eng).eb;
  const r4 = (x: number) => Math.round(x * 1e4) / 1e4;
  const out: HeldSubs = {};
  for (const key of eb.bySub.keys()) {
    const k = subSkill(st.a, eb, key, st.opts);
    out[key] = [r4(k.p), r4(k.lo), r4(k.hi)];
  }
  return out;
}

/** A copy of E that shares no arrays with the engine's, so a held value never moves with a later read. */
function copyE(e: ERange): ERange {
  const c: ERange = { ...e, pw: e.pw.slice() };
  if (e.pwLo) c.pwLo = e.pwLo.slice();
  if (e.pwHi) c.pwHi = e.pwHi.slice();
  return c;
}
let goalHoldMem: GoalHold | null = null;

function readHold(): GoalHold | null {
  const h = (goalHoldMem ?? prefsDoc.goalHold) as GoalHold | null | undefined;
  return h && typeof h === 'object' && typeof h.key === 'string' && h.hours && h.E && Array.isArray(h.E.pw) && typeof h.E.pass === 'number' ? h : null;
}

/** A handed-in mock with more than MOCK_MAX_ERRORS errors on or after `day`. */
function failedMockSince(day: string): boolean {
  return handedInMocks().some((m) => m.day >= day && m.errors > MOCK_MAX_ERRORS);
}
/** At least one handed-in mock passed (3 errors or fewer). */
function anyMockPassed(): boolean {
  return handedInMocks().some((m) => m.errors <= MOCK_MAX_ERRORS);
}

export interface GoalVerdict {
  status: GoalStatusEngine;
  hours: HoursRange;
  E: ERange;
  /** The rule values held with E (D-78); null before the check, when Stats reads them live. */
  subs: HeldSubs | null;
  effective: number;
  paceLow: number;
  /** U-03: the first day the learner answers (the day of the check): label the goal "first estimate". */
  firstEstimate: boolean;
  /** U-03: no mock passed yet: the no-date window gives its end only ("ready by about …"), never an earliest day that
   *  could come before a date later shown as tight. */
  earliest: boolean;
}

/**
 * The one goal verdict (U-02): Result, Progress, Today and the goal card all read this, with the same inputs (the held
 * hours and E of the day, the effective minutes and the settings). The check day and mocks count toward study days the
 * same way everywhere (engineStudyDays over the engine's days).
 */
function goalVerdict(): GoalVerdict {
  const d = derived();
  const live = d.goal;
  const c = clock();
  const today = dayOf(c.now, c);
  let hours = live.hours;
  let E = copyE(live.E);
  let subs: HeldSubs | null = null;
  if (prefs.checkState !== 'none') {
    const key = `${today}|${prefs.checkState}`;
    const old = readHold();
    if (old && old.key === key) {
      hours = old.hours;
      E = copyE(old.E);
      // a hold stored before D-78 has no rule values: they are held from this read on
      if (!old.subs || typeof old.subs !== 'object') {
        goalHoldMem = { ...old, subs: subsNow(d.st) };
        if (store) void store.savePrefs({ goalHold: goalHoldMem }).catch(() => undefined);
      } else if (goalHoldMem !== old) goalHoldMem = old;
      subs = (goalHoldMem as GoalHold).subs as HeldSubs;
    } else {
      subs = subsNow(d.st);
      if (old && old.day < today && failedMockSince(old.day)) {
        hours = { lo: Math.max(hours.lo, old.hours.lo), mid: Math.max(hours.mid, old.hours.mid), hi: Math.max(hours.hi, old.hours.hi), firstGuess: hours.firstGuess, early: hours.early };
        if (old.E.mid > E.mid) {
          E = copyE(old.E);
          if (old.subs && typeof old.subs === 'object') subs = old.subs;
        }
      }
      goalHoldMem = { key, day: today, hours, E, subs };
      const row = goalHoldMem;
      // stored so a reload the same day reads the same verdict; a failed write only loses the hold, never the answers
      if (store)
        void store.savePrefs({ goalHold: row }).then(
          () => {
            if (goalHoldMem === row) prefsDoc = { ...prefsDoc, goalHold: row };
          },
          () => undefined,
        );
    }
  }
  // the day's snapshot is the E shown today, held or (before the check) live (D-72, D-78)
  if (prefs.checkState !== 'none') keepSnapshot(today, d.st, E, d.open);
  // a goal held from before the early margin (D-80) has no `early`: the live curve's is used
  if (typeof hours.early !== 'boolean') hours = { ...hours, early: live.hours.early === true };
  const status = planGoal({ today, examDate: prefs.examDate, minutes: prefs.minutes, effective: live.effective, paceLow: live.paceLow, hours });
  const active = Object.keys(d.st.days);
  return {
    status, hours, E, subs, effective: live.effective, paceLow: live.paceLow,
    firstEstimate: active.length > 0 && active.every((x) => x >= today),
    earliest: anyMockPassed(),
  };
}

/** The milestones over the held E of the day (D-78): Progress' stops, their numbers and "Book the exam" read the same
 *  E as Result, Today and Stats, so a bad block never moves them within a day. Before the check: the live ones. */
let heldMilesCache: { key: string; d: Derived; E: ERange; miles: Mile[] } | null = null;
function heldMiles(): Mile[] {
  const d = derived();
  if (prefs.checkState === 'none') return d.miles;
  const v = goalVerdict();
  const key = `${d.key}|${v.E.mid}|${v.E.hi}`;
  if (heldMilesCache && heldMilesCache.key === key && heldMilesCache.d === d) return heldMilesCache.miles;
  heldMilesCache = { key, d, E: v.E, miles: milestones(d.st, v.E, d.open) };
  return heldMilesCache.miles;
}

// ---------- review screens: Mistakes, Words, Progress (added for UI-SPEC 5.9 / 5.10 / 5.11) ----------

/** Goal status for Progress (and the goal warning card). Dates are YYYY-MM-DD. */
export interface GoalStatus {
  /** ready: every stop reached; past: the exam date has passed; noDate: no date yet. With a date: onTrack, tight or
   *  behind (not reachable), the three states of D-49. Tight is never shown or counted as on track. */
  kind: 'ready' | 'past' | 'onTrack' | 'tight' | 'behind' | 'noDate';
  /** Minutes a day in Settings. */
  minutes: number;
  examDate: string | null;
  /** Ready range at the current pace. */
  lo: string | null;
  hi: string | null;
  /** tight / behind: minutes a day that pass the on-track test by the date, rounded up to 5 (the engine's options,
   *  from the top of the hours range with the far-date margin); null when over 120 (D-09, D-49). */
  needMinutes: number | null;
  /** tight / behind: a date to ask the driving school for, at least a week after the exam date. */
  moveTo: string | null;
  /** Before 5 study days the window is a first guess ("could be ready"). */
  firstGuess: boolean;
  /** noDate: the window starts today, so the sentence gives its end only ("ready by about {hi}"). */
  startsToday: boolean;
  /** Measured minutes a day; set only after 5 study days when it is below the plan (D-09). */
  studied: number | null;
  /** tight / behind, and "Keep my plan" chosen under 7 days ago with the gap not grown by 10 minutes a day or more. */
  kept: boolean;
  /** U-03: the goal of the first day (the check day): label it "first estimate". Always set by the facade. */
  firstEstimate?: boolean;
  /** U-03: false until a mock has passed: the window gives its end only (lo is set to hi). Always set by the facade. */
  earliest?: boolean;
  /** U-04: why the date is not on track, or the window ends late, for a one-line reason; null when the hours alone
   *  explain it. Always set by the facade. */
  reasonKey?: GoalReason | null;
}

interface GoalKept {
  day: string;
  gap: number;
}

/** The goal from the engine (TECH-DESIGN-BE 4.6, D-05, D-09), in the screens' terms. */
function reviewGoal(): GoalStatus & { gap: number } {
  const d = derived();
  const g = goalVerdict();
  const c = clock();
  const today = dayOf(c.now, c);
  const base = {
    kind: 'noDate' as GoalStatus['kind'],
    minutes: prefs.minutes,
    examDate: prefs.examDate,
    lo: null as string | null,
    hi: null as string | null,
    needMinutes: null as number | null,
    moveTo: null as string | null,
    studied: null as number | null,
    firstGuess: g.hours.firstGuess,
    startsToday: false,
    kept: false,
    gap: 0,
    firstEstimate: g.firstEstimate,
    earliest: g.earliest,
    reasonKey: null as GoalReason | null,
  };
  // D-09: after 5 study days the effective minutes (lower of the setting and the 14-day mean) drive the goal
  if (engineStudyDays(d.st.days).length >= 5 && g.effective < prefs.minutes) base.studied = Math.max(1, Math.round(g.effective));
  // "Book the exam" reached (D-05)
  if (heldMiles().find((x) => x.id === 'M5')?.done) return { ...base, kind: 'ready' };
  // the ready window at the current pace, as with no date
  const win = planGoal({ today, examDate: null, minutes: prefs.minutes, effective: g.effective, paceLow: g.paceLow, hours: g.hours });
  if (win.kind === 'noDate') {
    // U-03: no earliest day before a mock has passed: the window gives its end only
    base.lo = g.earliest ? win.lo : win.hi;
    base.hi = win.hi;
    base.startsToday = base.lo <= today;
    if (!prefs.examDate) base.reasonKey = win.reason ?? null;
  }
  if (!prefs.examDate) return base;
  const left = daysBetween(today, prefs.examDate);
  if (left <= 0 || g.status.kind === 'past') return { ...base, kind: 'past' };
  const st = g.status;
  if (st.kind !== 'unreachable') return { ...base, kind: 'onTrack' };
  // one calculation for the card and the gap (U-02): the on-track test of planGoal (top of the range, far-date margin,
  // the lower bound of the pace), as goals.minutesToAdd
  const needed = st.effective + (minutesToAdd({ today, examDate: prefs.examDate, minutes: prefs.minutes, effective: g.effective, paceLow: g.paceLow, hours: g.hours }, left) ?? 0);
  const gap = Math.max(0, needed - prefs.minutes);
  const kept = prefsDoc.goalKept as GoalKept | undefined;
  return {
    ...base,
    reasonKey: st.reason ?? null,
    kind: st.state === 'tight' ? 'tight' : 'behind',
    needMinutes: st.addMinutes !== undefined ? st.effective + st.addMinutes : null,
    moveTo: st.moveTo ?? null,
    kept: !!kept && daysBetween(kept.day, today) < 7 && gap - kept.gap < 10,
    gap,
  };
}

/** The goal status, from the same model as the plan. It always tells the truth, also after "Keep my plan" (D-09). */
export async function getGoalStatus(): Promise<GoalStatus> {
  const { gap: _gap, ...status } = reviewGoal();
  return status;
}

/** "Keep my plan": the warning card folds to the one-line status for 7 days, or until the gap grows by 10 minutes a day. */
export async function keepGoalPlan(): Promise<void> {
  const row: GoalKept = { day: dayAt(), gap: reviewGoal().gap };
  prefsDoc = await need(store).savePrefs({ goalKept: row });
  bump();
}

/** One statement by id (Words: the statement a word came from). Null when the id is not in the bank. */
export function statementOf(qid: string): StatementView | null {
  const qi = B?.byQid?.[qid];
  return qi === undefined ? null : stmt(qi);
}

/** Most statements in one review block (Mistakes, Words). */
export const REVIEW_MAX = 20;

/**
 * Start (or resume) a review practice. 'mistakes': the mistakes due today, by due date.
 * 'words': the statements the learner's words came from. It is a normal practice session (getOpenSession('practice')).
 */
export async function startReview(kind: 'mistakes' | 'words'): Promise<SessionView> {
  const stepId = kind === 'mistakes' ? 'review-mistakes' : 'review-words';
  const open = findOpen((l) => l.row.stepId === stepId);
  if (open) return view(open);
  let qids: string[];
  // nothing due today: the open mistakes can still be practised, as plain practice (not counted as a due review)
  let early = false;
  if (kind === 'mistakes') {
    const mv = await api.getMistakes();
    const rows = mv.groups.flatMap((g) => g.rows).sort((a, b) => a.due.localeCompare(b.due));
    const due = rows.filter((r) => r.dueToday);
    early = due.length === 0;
    // the open mistakes as plain practice: today's misses only when nothing else is open (D-56)
    const missed = missedToday();
    const later = rows.filter((r) => !missed.has(r.item.qid));
    qids = (early ? (later.length ? later : rows) : due).map((r) => r.item.qid);
  } else {
    const words = await api.getWords();
    qids = [...new Set(words.flatMap((w) => w.qids))].filter((q) => B.byQid[q] !== undefined);
  }
  qids = qids.slice(0, REVIEW_MAX);
  if (!qids.length) throw new Error('nothing to review: ' + kind);
  const mode = kind === 'mistakes' && !early ? 'r' : 'p';
  return view(await openLive('practice', qids, qids.map(() => mode), { stepId }));
}

// ---------- words of a statement (US-13) ----------

/** A piece of a statement: `key` is the word to look up (null = spaces, punctuation, bare numbers). */
export interface WordUnit {
  t: string;
  key: string | null;
  /** A trap word, marked after the answer. */
  mark: boolean;
}

export interface WordHelp {
  word: string;
  /** EN: the glossary meaning. */
  meaning: string | null;
  /** IT: the trap-word explanation. */
  trap: { does: string; vero: string | null; falso: string | null; rate: string | null; end: string } | null;
  /** Already in "Words I don't know". */
  saved: boolean;
}

/** "L'incrocio" -> "incrocio": lower case, without an article joined by an apostrophe. */
const wordKey = (w: string): string => markKey(w).split(/['\u2019]/).pop() ?? '';

/** The statement cut into words. Joining every `t` gives the text back. */
export function wordUnits(text: string): WordUnit[] {
  const units = markUnits(text);
  return units.map((u, i) => {
    if (u.i === undefined || !/\p{L}/u.test(u.t)) return { t: u.t, key: null, mark: false };
    // the bank writes "E' vietato" for "È vietato": that E is the verb, not "e" (and)
    const isVerb = u.t === 'E' && /^['\u2019]/.test(units[i + 1]?.t ?? '');
    return { t: u.t, key: isVerb ? 'è' : wordKey(u.t), mark: !!u.cls };
  });
}

/** The English meaning of a word (English pack only), or null. */
function glossOf(word: string): string | null {
  const gloss = getLang() === 'en' ? pack()?.gloss : null;
  if (!gloss) return null;
  const k = word.toLowerCase();
  return gloss[k] ?? GLOSS[k] ?? null;
}

export async function getWordHelp(word: string): Promise<WordHelp> {
  const rows = await need(store).getWords();
  const x = pack()?.traps?.words?.find((e) => e.w === word);
  return {
    word,
    meaning: glossOf(word),
    trap: x ? { does: x.does, vero: x.vero?.text ?? null, falso: x.falso?.text ?? null, rate: x.rate ?? null, end: x.end } : null,
    saved: rows.some((r) => r.word === word),
  };
}

/** Keep a word from this statement in "Words I don't know", or take it out. */
export async function setWordSaved(word: string, qid: string, on: boolean): Promise<void> {
  const s = need(store);
  if (on) {
    const old = (await s.getWords()).find((r) => r.word === word);
    await s.saveWord(word, { ...old, n: (old?.n ?? 0) + 1, q: [...new Set([...(old?.q ?? []), qid])], d: dayOf(Date.now(), clock()) });
  } else await s.saveWord(word, null);
  bump();
}

/**
 * Rule notes in the interface language (content/lang/<lang>/notes.json), or null when the manifest lists none for it.
 * English loads notes.en once the SME ships it, rebuilt from notes.it (D-18, DEF-21); never the source app's file.
 */
export async function getNotes(): Promise<Notes | null> {
  await loadPack(getLang());
  return pack()?.notes ?? null;
}

/** Trap-word help in the interface language, or null when there is none (English has no pack yet). */
export async function getTraps(): Promise<Traps | null> {
  await loadPack(getLang());
  return pack()?.traps ?? null;
}

/** Chapters that have rule notes. "Rules for this topic" is never offered for the others (UI-SPEC 5.13). */
export async function chaptersWithRules(): Promise<Set<number>> {
  const notes = await getNotes();
  return new Set((notes?.rules ?? []).flatMap((r) => r.ch ?? []));
}

/** The rule notes of one chapter, in order; empty when there are none. */
export async function getRules(chapter: number): Promise<{ title: string; html: string }[]> {
  const notes = await getNotes();
  return (notes?.rules ?? []).filter((r) => r.ch?.includes(chapter)).map(({ title, html }) => ({ title, html }));
}

/** The most recently started open session of this kind, or null (Session resumes it when no id was handed over). */
export function getLatestOpenSession(kind: SessionKind): SessionView | null {
  let best: Live | null = null;
  for (const l of live.values()) if (!l.row.end && l.row.kind === kind && (!best || l.row.start > best.row.start)) best = l;
  return best ? view(best) : null;
}

// ---------- mock: clock ran out while the app was closed (added for UI-SPEC 5.7) ----------

/**
 * The latest mock whose clock ran out while the app was closed, or null. init() closes such a mock as left (not counted,
 * D-34); a mock left by the user ends before its deadline and a mock handed in on time-up is not abandoned, so
 * "abandoned and ended at or after the deadline" names exactly this case. The Mock screen shows the notice once per id.
 */
export function getTimedOutMock(): { id: string; day: string } | null {
  let best: Live['row'] | null = null;
  for (const s of sessions) {
    const r = s as Live['row'];
    if (r.kind !== 'mock' || !r.abandoned || !r.end || !r.deadline || r.end < r.deadline) continue;
    if (!best || r.end > (best.end ?? 0)) best = r;
  }
  return best ? { id: best.id, day: best.day } : null;
}

/**
 * U-07: the mock that is running now, for the "Mock in progress" card on Today and Esercizi: seconds left on its clock
 * and when it started (ms since epoch). The clock keeps running while the app is closed (the exam rule), so the time
 * left is counted from the deadline, not from the time spent in the app. Null with no open mock, or when its time is
 * up (the Mock screen then hands it in or reports the timeout).
 */
export function mockInProgress(now: number = Date.now()): { id: string; remainingSec: number; startedAt: number } | null {
  const l = findOpen((x) => x.row.kind === 'mock');
  if (!l) return null;
  const deadline = l.row.deadline ?? l.row.start + MOCK_MS;
  const remainingSec = Math.ceil((deadline - now) / 1000);
  if (remainingSec <= 0) return null;
  return { id: l.row.id, remainingSec: Math.min(remainingSec, MOCK_MS / 1000), startedAt: l.row.start };
}

// ---------- the platform seam (S0, D-53): what src/platform/updater.ts needs from the app ----------

/** Resolves once the app has loaded its store. Never rejects; it stays pending if init() fails. */
export function whenReady(): Promise<void> {
  return storeReady;
}

/** A small value kept in the settings document (the updater's `updateCheckedOn` and `updateNotNow`). */
export function kvGet(key: string): unknown {
  return prefsDoc[key];
}

/** Keep a small value in the settings document; null removes it. */
export async function kvSet(key: string, value: unknown): Promise<void> {
  prefsDoc = await need(store).savePrefs({ [key]: value });
  bump();
}

/** U-08: store the first-run hint index after a hint is closed (0 to HINT_STEPS); at HINT_STEPS hintsSeen is set too.
 *  `0` restarts the tour ("Show the hints again"). Returns the stored index. */
export async function saveHintStep(n: number): Promise<number> {
  const k = Number.isFinite(n) ? Math.max(0, Math.min(HINT_STEPS, Math.floor(n))) : 0;
  await api.prefs.set(k >= HINT_STEPS ? { hintStep: k, hintsSeen: true } : k === 0 ? { hintStep: 0, hintsSeen: false } : { hintStep: k });
  return k;
}

/** The local day (YYYY-MM-DD) the app counts in, and whole days from a to b. */
export const localDay = (): string => dayAt();
export const daysApart = (a: string, b: string): number => daysBetween(a, b);

/** True while the learner is in a check, a practice or a mock session: no update check or install runs then (D-54). */
export function inLiveSession(): boolean {
  const r = currentRoute();
  return r === 'check' || r === 'session' || r === 'mock';
}

/**
 * Before an update installs: let every pending answer write land, then close the database so the installer never
 * replaces the app under an open IndexedDB transaction (D-54). The returned function opens it again, for an update
 * that did not finish.
 */
export async function closeForUpdate(): Promise<() => Promise<void>> {
  const s = need(store);
  for (const l of live.values()) await l.writing.catch(() => undefined);
  s.db.close();
  return async () => {
    if (!s.db.isOpen()) await s.db.open();
  };
}

// ---------- Today extras: pace line, welcome back and the notice slot (added for UI-SPEC 5.5) ----------

export type TodayNotice = 'goal' | 'backup' | 'install';

export interface TodayExtras {
  /** Days with study so far. */
  studyDays: number;
  /** 7 or more idle days before today ("Welcome back"); no count of missed days is given. */
  welcomeBack: boolean;
  /** The goal status (same truth as Progress). */
  goal: GoalStatus;
  /** Pace line: shown once, after 5 study days, when the learner studies less than planned. Null otherwise. */
  pace: { planned: number; studied: number; readyAround: string } | null;
  /** The one notice for the slot, by priority (goal → backup → install), or null. Never on day one. */
  notice: TodayNotice | null;
  /** False on day one, when no notice shows at all. The Windows update notice (D-29, D-54) follows it too. */
  noticeDay: boolean;
}

const NOTICE_SNOOZE_DAYS = 7;
const BACKUP_FIRST_DAYS = 3;
const BACKUP_EVERY_DAYS = 30;
const INSTALL_AFTER_DAYS = 3;
const IDLE_WELCOME_DAYS = 7;
const PACE_AFTER_DAYS = 5;

type NoticeDoc = { snoozed?: Partial<Record<TodayNotice, string>>; installNever?: boolean; lastBackup?: string; paceShown?: string };

function noticeDoc(): NoticeDoc {
  const d = prefsDoc.todayNotices;
  return d && typeof d === 'object' ? (d as NoticeDoc) : {};
}

async function saveNoticeDoc(patch: NoticeDoc): Promise<void> {
  prefsDoc = await need(store).savePrefs({ todayNotices: { ...noticeDoc(), ...patch } });
  bump();
}

async function storageMayBeCleared(): Promise<boolean> {
  try {
    const persisted = await navigator.storage?.persisted?.();
    return persisted === false;
  } catch {
    return false;
  }
}

/** The last day before `today` with any answer, or null (U-10). Any answer counts, not only a study day of a minute
 *  or more: a learner who answered quickly is not idle, and one whose earlier days were all short (a fast check, a
 *  few answers) still gets "Welcome back" after a long break. */
function lastActiveBefore(today: string): string | null {
  let last: string | null = null;
  for (const d of Object.keys(engState().days)) if (d < today && (!last || d > last)) last = d;
  return last;
}
/** Days since the last day with answers before `today` (0 when there is none). */
function idleBefore(today: string): number {
  const last = lastActiveBefore(today);
  return last ? daysBetween(last, today) : 0;
}

/** Everything Today shows around the route: the pace line, "Welcome back" and the one notice. */
export async function getTodayExtras(): Promise<TodayExtras> {
  const today = dayAt();
  const days = engineStudyDays(engState().days);
  const studyDays = days.length;
  const before = days.filter((d) => d < today);
  // U-10: idle days are days with no answer at all, the same test as the plan's order after a break
  const welcomeBack = idleBefore(today) >= IDLE_WELCOME_DAYS;
  const goal = await getGoalStatus();
  const doc = noticeDoc();

  let pace: TodayExtras['pace'] = null;
  const ready = goal.hi ?? goal.lo;
  if (studyDays >= PACE_AFTER_DAYS && goal.studied !== null && ready && (!doc.paceShown || doc.paceShown === today)) {
    pace = { planned: goal.minutes, studied: goal.studied, readyAround: ready };
    if (!doc.paceShown) await saveNoticeDoc({ paceShown: today });
  }

  const snoozed = (k: TodayNotice) => {
    const s = doc.snoozed?.[k];
    return !!s && daysBetween(s, today) < NOTICE_SNOOZE_DAYS;
  };
  let notice: TodayNotice | null = null;
  // none on day one (the check counts toward day one)
  const noticeDay = studyDays > 1 || (studyDays === 1 && days[0] !== today);
  if (noticeDay) {
    if ((goal.kind === 'past' || ((goal.kind === 'behind' || goal.kind === 'tight') && !goal.kept)) && !snoozed('goal')) notice = 'goal';
    else if (!snoozed('backup')) {
      const firstAt = (await storageMayBeCleared()) ? 1 : BACKUP_FIRST_DAYS;
      const due = doc.lastBackup ? daysBetween(doc.lastBackup, today) >= BACKUP_EVERY_DAYS : before.length >= firstAt;
      if (due) notice = 'backup';
    }
    if (!notice && !doc.installNever && !isWindowsApp() && studyDays >= INSTALL_AFTER_DAYS && installState() === 'ready')
      notice = 'install';
  }
  return { studyDays, welcomeBack, goal, pace, notice, noticeDay };
}

/** "Not now" on a Today notice: it stays away for at least 7 days. For the install card it is for good. */
export async function dismissTodayNotice(kind: TodayNotice): Promise<void> {
  if (kind === 'install') return saveNoticeDoc({ installNever: true });
  await saveNoticeDoc({ snoozed: { ...noticeDoc().snoozed, [kind]: dayAt() } });
}

/** Record that a copy was saved today (the backup card then comes back monthly). Settings may call it too. */
export async function markBackupSaved(): Promise<void> {
  await saveNoticeDoc({ lastBackup: dayAt() });
}

// ---------- Stats (D-72): what src/app/stats.ts reads; no other screen uses it ----------

/** The facade state behind the Stats page, read-only: the engine state and bank, E of the day, the answer log, the
 *  mocks and the engine's guesses before each answer. E is the held value of the day (D-71), the same one Result,
 *  Progress and Today read, with its pass and per-chapter ranges (D-74). */
export function statsSource() {
  const d = derived();
  const e = need(eng);
  const v = goalVerdict();
  return {
    eb: e.eb,
    st: d.st,
    E: v.E,
    /** The rule values held with E (D-78); null before the check (live). */
    subs: v.subs,
    open: d.open,
    events: events as readonly EventRow[],
    mocks: handedInMocks(),
    counted: countedMocks().map((m) => ({ ...m, missedSubs: (tests.find((t) => t.id === m.id)?.missedSubs as string[] | undefined) ?? [] })),
    snapshots: prefsDoc.statsDaily,
    preds: preds as readonly { p: number; ok: boolean }[],
    predN,
    prefs,
    day: dayAt(),
    dayAt,
    ruleName,
    topicName,
  };
}

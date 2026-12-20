// Learning engine (pure TS, no DOM). v0.1: the coach model ported as-is from patente-web.html.
// Modules: util, marks, bank, log, rates, mistakes, model (buildModel), milestones, time, draw, revision, plan, notes, words, road.
// v0.2 adds: ability, fsrs, expected, select, goals.

/** Real exam rules: 30 true/false statements, 20 minutes, pass with at most 3 errors. */
export const EXAM = { statements: 30, minutes: 20, maxErrors: 3 } as const;

export function isPass(errors: number): boolean {
  return errors <= EXAM.maxErrors;
}

export * from './util';
export * from './marks';
export * from './bank';
export * from './log';
export * from './rates';
export * from './mistakes';
export * from './model';
export * from './milestones';
export * from './time';
export * from './draw';
export * from './revision';
export * from './plan';
export * from './notes';
export * from './words';
export * from './road';

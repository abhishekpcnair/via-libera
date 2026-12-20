import { describe, expect, it } from 'vitest';
import { EXAM, isPass } from '../../src/model';

describe('exam rules', () => {
  it('passes with 3 or fewer errors out of 30', () => {
    expect(EXAM.statements).toBe(30);
    expect(isPass(3)).toBe(true);
    expect(isPass(4)).toBe(false);
  });
});

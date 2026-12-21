// The live region never carries text to another screen: clearAnnouncement() empties it and cancels a pending announce.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { announce, clearAnnouncement, currentAnnouncement } from './LiveRegion';

describe('LiveRegion', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => {
    clearAnnouncement();
    vi.useRealTimers();
  });

  it('announces after a short delay', () => {
    announce('Not right. The answer is VERO.');
    expect(currentAnnouncement()).toBe('');
    vi.advanceTimersByTime(60);
    expect(currentAnnouncement()).toBe('Not right. The answer is VERO.');
  });

  it('clears a shown verdict', () => {
    announce('Not right. The answer is VERO.');
    vi.advanceTimersByTime(60);
    clearAnnouncement();
    expect(currentAnnouncement()).toBe('');
  });

  it('drops a verdict that was still pending when the screen changed', () => {
    announce('Not right. The answer is VERO.');
    clearAnnouncement();
    vi.advanceTimersByTime(200);
    expect(currentAnnouncement()).toBe('');
  });
});

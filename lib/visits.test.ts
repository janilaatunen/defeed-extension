import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fakeBrowser } from 'wxt/testing/fake-browser';
import { isSignInPath } from './pause';
import { isVisiting, markUsed, VISIT_GAP_MS } from './visits';

describe('visits', () => {
  beforeEach(() => {
    fakeBrowser.reset();
    vi.useFakeTimers();
  });
  afterEach(() => vi.useRealTimers());

  it('has no visit before the site is used', async () => {
    expect(await isVisiting('reddit')).toBe(false);
  });

  it('keeps a visit per site until the gap has passed', async () => {
    await markUsed('reddit');
    vi.advanceTimersByTime(VISIT_GAP_MS - 1);
    expect(await isVisiting('reddit')).toBe(true);
    expect(await isVisiting('youtube')).toBe(false);
    vi.advanceTimersByTime(1);
    expect(await isVisiting('reddit')).toBe(false);
  });
});

describe('isSignInPath', () => {
  it.each(['/login', '/login/', '/oauth/v2/authorization', '/checkpoint/challenge', '/uas/login', '/verification/abc'])('matches %s', (path) =>
    expect(isSignInPath(path)).toBe(true),
  );
  it.each(['/', '/feed/', '/watch', '/r/login/', '/loginhelp'])('ignores %s', (path) =>
    expect(isSignInPath(path)).toBe(false),
  );
});

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fakeBrowser } from 'wxt/testing/fake-browser';
import type { Site } from './features';
import { isSignInPath, pauseBeforeOpening } from './pause';
import { answerVisitMessage, isVisiting, markUsed, VISIT_GAP_MS } from './visits';

const setPrivate = (inIncognitoContext: boolean) =>
  Object.assign(fakeBrowser, { extension: { inIncognitoContext } });

describe('visits', () => {
  beforeEach(() => {
    fakeBrowser.reset();
    setPrivate(false);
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

describe('visits in private windows', () => {
  beforeEach(() => {
    fakeBrowser.reset();
    setPrivate(true);
    // Stands in for the background script.
    vi.spyOn(fakeBrowser.runtime, 'sendMessage').mockImplementation(
      (message) => new Promise((respond) => answerVisitMessage(message as never, null, respond)),
    );
  });
  afterEach(() => vi.restoreAllMocks());

  it('remembers the visit without saving it to disk', async () => {
    expect(await isVisiting('reddit')).toBe(false);
    await markUsed('reddit');
    expect(await isVisiting('reddit')).toBe(true);
    expect(await fakeBrowser.storage.local.get()).toEqual({});
  });

  it('does not see or change visits from normal windows', async () => {
    setPrivate(false);
    await markUsed('reddit');
    const saved = await fakeBrowser.storage.local.get();
    setPrivate(true);
    expect(await isVisiting('reddit')).toBe(false);
    await markUsed('reddit');
    expect(await fakeBrowser.storage.local.get()).toEqual(saved);
  });
});

describe('pauseBeforeOpening', () => {
  const site: Site = { id: 'reddit', label: 'Reddit', features: [] };
  const replace = vi.fn();
  const openPage = (hidden: boolean) => {
    vi.stubGlobal('location', { pathname: '/', href: 'https://www.reddit.com/', replace });
    vi.stubGlobal('document', { hidden, addEventListener: () => {} });
  };
  beforeEach(() => {
    fakeBrowser.reset();
    setPrivate(false);
    replace.mockClear();
    vi.useFakeTimers();
    vi.spyOn(fakeBrowser.runtime, 'getURL').mockImplementation((path) => `moz-extension://x${path}`);
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('pauses a page that is being opened', async () => {
    openPage(false);
    await pauseBeforeOpening(site, true);
    expect(replace).toHaveBeenCalledOnce();
  });

  it('never leaves a tab that was open before an install or update', async () => {
    openPage(false);
    await pauseBeforeOpening(site, false);
    expect(replace).not.toHaveBeenCalled();
    expect(await isVisiting('reddit')).toBe(true);
  });

  it('does not count a hidden tab as a visit after an install or update', async () => {
    openPage(true);
    await pauseBeforeOpening(site, false);
    expect(replace).not.toHaveBeenCalled();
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

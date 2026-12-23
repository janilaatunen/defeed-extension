import { beforeEach, describe, expect, it } from 'vitest';
import { fakeBrowser } from 'wxt/testing/fake-browser';
import type { Site } from './features';
import {
  getSettings,
  isFeatureOn,
  resolveSettings,
  setEnabled,
  setFeatures,
  setPause,
  watchSettings,
} from './settings';

const testSites: Site[] = [
  {
    id: 'site',
    label: 'Site',
    features: [
      { id: 'a', label: 'A', default: true },
      { id: 'b', label: 'B', default: false },
    ],
  },
];

describe('resolveSettings', () => {
  it('returns defaults when nothing is stored', () => {
    expect(resolveSettings(null, testSites)).toEqual({
      enabled: true,
      pause: true,
      sites: { site: { a: true, b: false } },
    });
  });

  it('keeps stored values, fills missing features and drops unknown ones', () => {
    const resolved = resolveSettings(
      { enabled: false, sites: { site: { a: false, gone: true } } },
      testSites,
    );
    expect(resolved).toEqual({ enabled: false, pause: true, sites: { site: { a: false, b: false } } });
  });
});

describe('isFeatureOn', () => {
  it('is off when the master switch is off', () => {
    const settings = resolveSettings({ enabled: false }, testSites);
    expect(isFeatureOn(settings, 'site', 'a')).toBe(false);
  });

  it('is off for unknown sites and features', () => {
    const settings = resolveSettings(null, testSites);
    expect(isFeatureOn(settings, 'nope', 'a')).toBe(false);
    expect(isFeatureOn(settings, 'site', 'nope')).toBe(false);
  });
});

describe('settings storage', () => {
  beforeEach(() => fakeBrowser.reset());

  it('defaults every YouTube feature to on', async () => {
    const settings = await getSettings();
    expect(settings.enabled).toBe(true);
    expect(Object.values(settings.sites.youtube ?? {})).not.toContain(false);
  });

  it('round-trips a feature toggle', async () => {
    await setFeatures('youtube', { comments: false });
    const settings = await getSettings();
    expect(settings.sites.youtube?.comments).toBe(false);
    expect(settings.sites.youtube?.shorts).toBe(true);
  });

  it('changes several features at once and leaves the rest', async () => {
    await setFeatures('youtube', { shorts: false, shortsLinks: false });
    const { youtube } = (await getSettings()).sites;
    expect(youtube).toMatchObject({ shorts: false, shortsLinks: false, comments: true });
  });

  it('round-trips the master switch without touching features', async () => {
    await setFeatures('youtube', { sidebar: false });
    await setEnabled(false);
    const settings = await getSettings();
    expect(settings.enabled).toBe(false);
    expect(settings.sites.youtube?.sidebar).toBe(false);
  });

  it('round-trips the pause switch without touching features', async () => {
    const before = await getSettings();
    await setPause(false);
    expect(await getSettings()).toEqual({ ...before, pause: false });
  });

  it('notifies watchers with resolved settings', async () => {
    const seen: boolean[] = [];
    const unwatch = watchSettings((s) => seen.push(s.sites.youtube?.autoplay ?? true));
    await setFeatures('youtube', { autoplay: false });
    unwatch();
    expect(seen).toEqual([false]);
  });
});

import { applyFeatures } from './apply';
import type { Site } from './features';
import { getSettings, isFeatureOn, watchSettings } from './settings';

export type IsOn = (featureId: string) => boolean;

// Keeps a site's feature attributes in sync with the settings, and calls `sweep`
// for the work CSS can't do: once right away, then at most once per frame while the page changes.
export async function runSite(site: Site, sweep: (isOn: IsOn) => void): Promise<IsOn> {
  let settings = await getSettings();
  const isOn: IsOn = (featureId) => isFeatureOn(settings, site.id, featureId);

  const update = (next: typeof settings) => {
    settings = next;
    applyFeatures(document.documentElement, site, settings);
    sweep(isOn);
  };
  update(settings);
  watchSettings(update);

  let scheduled = false;
  new MutationObserver(() => {
    // Hidden tabs get no animation frames, but their title still shows.
    if (document.hidden) return sweep(isOn);
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => {
      scheduled = false;
      sweep(isOn);
    });
  }).observe(document.documentElement, { childList: true, characterData: true, subtree: true });

  return isOn;
}

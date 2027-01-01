import { applyFeatures } from './apply';
import type { Site } from './features';
import { onRouteChange } from './navigation';
import { getSettings, isFeatureOn, watchSettings } from './settings';

export type IsOn = (featureId: string) => boolean;
// `changed` lists the nodes that changed since the last sweep. Without it, check the whole page.
export type Sweep = (isOn: IsOn, changed?: Set<Node>) => void;

// Keeps a site's feature attributes in sync with the settings, and calls `sweep` for the work CSS can't do:
// on the whole page right away and when the address or settings change, then at most once per frame for what changed.
export async function runSite(site: Site, sweep: Sweep): Promise<IsOn> {
  let settings = await getSettings();
  const isOn: IsOn = (featureId) => isFeatureOn(settings, site.id, featureId);

  let changed = new Set<Node>();
  let scheduled = false;
  const sweepChanged = () => {
    scheduled = false;
    const nodes = changed;
    changed = new Set();
    if (settings.enabled) sweep(isOn, nodes);
  };
  const observer = new MutationObserver((records) => {
    for (const { target, addedNodes } of records) {
      // Added nodes say where they are; the target is only needed for changed text and removals.
      if (!addedNodes.length) changed.add(target);
      for (const node of addedNodes) changed.add(node);
    }
    // Hidden tabs get no animation frames, but their title still shows.
    if (document.hidden) return sweepChanged();
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(sweepChanged);
  });

  const update = (next: typeof settings) => {
    settings = next;
    applyFeatures(document.documentElement, site, settings);
    sweep(isOn);
    // Costs the page nothing while Defeed is off.
    if (settings.enabled) observer.observe(document.documentElement, { childList: true, characterData: true, subtree: true });
    else observer.disconnect();
  };
  update(settings);
  watchSettings(update);
  onRouteChange(() => sweep(isOn));

  return isOn;
}

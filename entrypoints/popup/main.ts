import type { Feature } from '@/lib/features';
import { getSettings, setEnabled, setFeatures, setPause, watchSettings, type Settings } from '@/lib/settings';
import { sites } from '@/sites';

const enabled = document.querySelector<HTMLInputElement>('#enabled')!;
const container = document.querySelector<HTMLElement>('#sites')!;
const fieldsets: HTMLFieldSetElement[] = [];
// Each switch adds a function that updates it from the settings.
const renderers: ((settings: Settings) => void)[] = [];

function addFieldset(parent: HTMLElement, label: string): HTMLFieldSetElement {
  const fieldset = document.createElement('fieldset');
  fieldset.setAttribute('aria-label', label);
  parent.append(fieldset);
  return fieldset;
}

function addSwitch(parent: HTMLElement, label: string, onChange: (on: boolean) => void): HTMLInputElement {
  const row = document.createElement('label');
  row.className = 'row';
  const text = document.createElement('span');
  text.textContent = label;
  const input = document.createElement('input');
  input.type = 'checkbox';
  input.className = 'switch';
  input.setAttribute('role', 'switch');
  input.addEventListener('change', () => onChange(input.checked));
  row.append(text, input);
  parent.append(row);
  return input;
}

function addFeature(parent: HTMLElement, siteId: string, feature: Feature) {
  const input = addSwitch(parent, feature.label, (on) => setFeatures(siteId, { [feature.id]: on }));
  renderers.push(({ sites }) => (input.checked = sites[siteId]![feature.id]!));
}

// One switch for all features in a group. In between when only some are on; clicking then turns all on.
function addGroup(parent: HTMLElement, siteId: string, label: string, features: Feature[]) {
  const group = addFieldset(parent, label);
  group.className = 'group';
  const all = addSwitch(group, label, (on) =>
    setFeatures(siteId, Object.fromEntries(features.map((f) => [f.id, on]))),
  );
  // A plain checkbox: the switch role has no in-between state for screen readers.
  all.removeAttribute('role');
  all.setAttribute('aria-label', `${label}: all`);
  renderers.push(({ sites }) => {
    const on = features.filter((f) => sites[siteId]![f.id]).length;
    all.checked = on === features.length;
    all.indeterminate = on > 0 && on < features.length;
  });
  for (const feature of features) addFeature(group, siteId, feature);
}

function addSection(label: string): HTMLFieldSetElement {
  const fieldset = addFieldset(container, label);
  fieldsets.push(fieldset);
  return fieldset;
}

// Remembers which sites are folded, on this device only.
function addFoldable(parent: HTMLElement, id: string, label: string): HTMLDetailsElement {
  const key = `folded:${id}`;
  const details = document.createElement('details');
  details.open = !localStorage.getItem(key);
  details.addEventListener('toggle', () => {
    if (details.open) localStorage.removeItem(key);
    else localStorage.setItem(key, '1');
  });
  const summary = document.createElement('summary');
  summary.className = 'heading';
  summary.textContent = label;
  details.append(summary);
  parent.append(details);
  return details;
}

const everywhere = addSection('All sites');
const heading = document.createElement('div');
heading.className = 'heading';
heading.textContent = 'All sites';
everywhere.append(heading);
const pause = addSwitch(everywhere, 'Pause before opening', setPause);
renderers.push((settings) => (pause.checked = settings.pause));

for (const site of sites) {
  const section = addFoldable(addSection(site.label), site.id, site.label);
  const grouped = new Set<string>();
  for (const feature of site.features) {
    const { group } = feature;
    if (!group) addFeature(section, site.id, feature);
    else if (!grouped.has(group)) {
      grouped.add(group);
      addGroup(section, site.id, group, site.features.filter((f) => f.group === group));
    }
  }
}

enabled.addEventListener('change', () => setEnabled(enabled.checked));

function render(settings: Settings) {
  enabled.checked = settings.enabled;
  for (const fieldset of fieldsets) fieldset.disabled = !settings.enabled;
  for (const update of renderers) update(settings);
}

render(await getSettings());
// Keeps the popup in sync if settings change elsewhere (another window or a synced device).
watchSettings(render);

import { getSettings, setEnabled, setFeature, setPause, watchSettings, type Settings } from '@/lib/settings';
import { sites } from '@/sites';

const enabled = document.querySelector<HTMLInputElement>('#enabled')!;
const container = document.querySelector<HTMLElement>('#sites')!;
const featureInputs = new Map<string, HTMLInputElement>();
const fieldsets: HTMLFieldSetElement[] = [];

function addSection(label: string): HTMLFieldSetElement {
  const fieldset = document.createElement('fieldset');
  const legend = document.createElement('legend');
  legend.textContent = label;
  fieldset.append(legend);
  container.append(fieldset);
  fieldsets.push(fieldset);
  return fieldset;
}

function addSwitch(section: HTMLFieldSetElement, label: string, onChange: (on: boolean) => void): HTMLInputElement {
  const row = document.createElement('label');
  row.className = 'row';
  const text = document.createElement('span');
  text.textContent = label;
  const input = document.createElement('input');
  input.type = 'checkbox';
  input.setAttribute('role', 'switch');
  input.addEventListener('change', () => onChange(input.checked));
  row.append(text, input);
  section.append(row);
  return input;
}

const pause = addSwitch(addSection('All sites'), 'Pause before opening', setPause);

for (const site of sites) {
  const section = addSection(site.label);
  for (const feature of site.features) {
    const input = addSwitch(section, feature.label, (on) => setFeature(site.id, feature.id, on));
    featureInputs.set(`${site.id}.${feature.id}`, input);
  }
}

enabled.addEventListener('change', () => setEnabled(enabled.checked));

function render(settings: Settings) {
  enabled.checked = settings.enabled;
  pause.checked = settings.pause;
  for (const fieldset of fieldsets) fieldset.disabled = !settings.enabled;
  for (const [siteId, features] of Object.entries(settings.sites)) {
    for (const [featureId, on] of Object.entries(features)) {
      const input = featureInputs.get(`${siteId}.${featureId}`);
      if (input) input.checked = on;
    }
  }
}

render(await getSettings());
// Keeps the popup in sync if settings change elsewhere (another window or a synced device).
watchSettings(render);

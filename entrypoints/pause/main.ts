import { markUsed, onUsed } from '@/lib/visits';
import { sites } from '@/sites';

const WAIT_SECONDS = 5;
const LEFT_AT = 'leftAt';
const STILL_LEAVING_MS = 3000;

const params = new URLSearchParams(location.search);
const site = sites.find((s) => s.id === params.get('site'));
const to = params.get('to') ?? '';
const leave = document.querySelector<HTMLButtonElement>('#leave')!;
const proceed = document.querySelector<HTMLButtonElement>('#continue')!;

async function closeTab() {
  // Closing the only tab would close the whole window.
  const [tab, tabs] = await Promise.all([browser.tabs.getCurrent(), browser.tabs.query({ currentWindow: true })]);
  if (tabs.length === 1) await browser.tabs.create({});
  if (tab?.id !== undefined) await browser.tabs.remove(tab.id);
}

function goBack() {
  sessionStorage.setItem(LEFT_AT, String(Date.now()));
  // If there's nothing to go back to, no navigation starts and the tab closes instead.
  const close = setTimeout(closeTab, 300);
  addEventListener('beforeunload', () => clearTimeout(close));
  history.back();
}

leave.addEventListener('click', goBack);
// Going back landed on an older page of the same site, which paused again: keep going back.
if (Date.now() - Number(sessionStorage.getItem(LEFT_AT)) < STILL_LEAVING_MS) goBack();

if (site && /^https?:\/\//.test(to)) {
  const title = `Open ${site.label}?`;
  document.querySelector('#title')!.textContent = title;
  document.title = `${title} · Defeed`;

  // Also runs when you continue in another tab, so restored tabs don't each need a click.
  onUsed(site.id, () => location.replace(to));
  proceed.addEventListener('click', () => markUsed(site.id));

  // Counts down only while you're looking at the page.
  let left = WAIT_SECONDS;
  const showLeft = () => {
    proceed.textContent = left > 0 ? `Continue in ${left}` : 'Continue';
    proceed.style.setProperty('--progress', String(1 - left / WAIT_SECONDS));
  };
  showLeft();
  const timer = setInterval(() => {
    if (document.hidden) return;
    left -= 1;
    showLeft();
    if (left > 0) return;
    clearInterval(timer);
    proceed.disabled = false;
  }, 1000);
}

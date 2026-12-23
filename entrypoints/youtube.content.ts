import '@/sites/youtube/youtube.css';
import { pauseBeforeOpening } from '@/lib/pause';
import { runSite } from '@/lib/run';
import { youtube } from '@/sites/youtube/features';
import { blockedPageUrl, isShortsPath } from '@/sites/youtube/shorts';

const AUTOPLAY_ON =
  '.ytp-autonav-toggle-button[aria-checked="true"], .ytm-autonav-toggle-button-container[aria-pressed="true"]';
const AUTOPLAY_RETRY_MS = 1000;

let autoplayDone = false;
let autoplayTimer: ReturnType<typeof setTimeout> | undefined;

function markShortsChips() {
  // YouTube reuses chips for new labels, so marks are re-checked every time.
  for (const chip of document.querySelectorAll('yt-chip-cloud-chip-renderer, chip-view-model')) {
    chip.toggleAttribute('data-defeed-short-chip', chip.textContent?.trim().toLowerCase() === 'shorts');
  }
}

// The toggle exists before YouTube reacts to clicks on it, so keep trying until it reads as off.
// After that we leave it alone, so turning autoplay back on by hand sticks.
function turnOffAutoplay(isOn: () => boolean) {
  if (autoplayDone || autoplayTimer || !isOn() || location.pathname !== '/watch') return;
  const toggle = document.querySelector<HTMLElement>(AUTOPLAY_ON);
  if (!toggle) return;
  toggle.click();
  autoplayTimer = setTimeout(() => {
    autoplayTimer = undefined;
    autoplayDone = toggle.isConnected && !toggle.matches(AUTOPLAY_ON);
    turnOffAutoplay(isOn);
  }, AUTOPLAY_RETRY_MS);
}

function blockShorts(url: string, replace: boolean) {
  const target = blockedPageUrl(browser.runtime.getURL('/blocked.html'), url);
  if (replace) location.replace(target);
  else location.assign(target);
}

export default defineContentScript({
  matches: ['*://www.youtube.com/*', '*://m.youtube.com/*'],
  runAt: 'document_start',
  async main() {
    const isOn = await runSite(youtube, (isOn) => {
      // Full page load of a Short, or in-app navigation to one (back/forward, swipes).
      if (isOn('shortsLinks') && isShortsPath(location.pathname)) return blockShorts(location.href, true);
      if (isOn('shorts')) markShortsChips();
      turnOffAutoplay(() => isOn('autoplay'));
    });

    // A Short is already on its way to the blocked page.
    if (isOn('shortsLinks') && isShortsPath(location.pathname)) return;
    await pauseBeforeOpening(youtube);

    // Stop Shorts links before YouTube's router handles the click.
    document.addEventListener(
      'click',
      (event) => {
        if (!isOn('shortsLinks') || !(event.target instanceof Element)) return;
        const link = event.target.closest<HTMLAnchorElement>('a[href]');
        if (!link || !isShortsPath(new URL(link.href, location.href).pathname)) return;
        event.preventDefault();
        event.stopImmediatePropagation();
        blockShorts(link.href, false);
      },
      true,
    );
  },
});

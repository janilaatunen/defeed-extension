import type { Site } from './features';
import { getSettings } from './settings';
import { isVisiting, markUsed } from './visits';

const MARK_INTERVAL_MS = 60 * 1000;
// Signing in, here or to another service through this site, and email links that may only work once.
const SIGN_IN_PATH =
  /^\/(?:login|signin|signup|verification|resetpassword|psettings|uas|checkpoint|oauth|authwall|account|api)(?:\/|$)/;

export function isSignInPath(pathname: string): boolean {
  return SIGN_IN_PATH.test(pathname);
}

// Runs once per page load, so a tab that's already open is never interrupted.
export async function pauseBeforeOpening(site: Site): Promise<void> {
  if (isSignInPath(location.pathname)) return;
  const { enabled, pause } = await getSettings();
  if (enabled && pause && !(await isVisiting(site.id))) {
    const params = new URLSearchParams({ site: site.id, to: location.href });
    location.replace(`${browser.runtime.getURL('/pause.html')}?${params}`);
    return;
  }

  // Keep the visit going while the site is on screen.
  const mark = () => void markUsed(site.id);
  mark();
  setInterval(() => {
    if (!document.hidden) mark();
  }, MARK_INTERVAL_MS);
  document.addEventListener('visibilitychange', mark);
}

import '@/sites/reddit/reddit.css';
import { pauseBeforeOpening } from '@/lib/pause';
import { runSite } from '@/lib/run';
import { reddit } from '@/sites/reddit/features';
import { isFeedPath, isPostPath } from '@/sites/reddit/pages';

export default defineContentScript({
  matches: ['*://www.reddit.com/*'],
  runAt: 'document_start',
  async main() {
    const isOn = await runSite(reddit, () => {
      const root = document.documentElement;
      root.toggleAttribute('data-defeed-feed-page', isFeedPath(location.pathname));
      root.toggleAttribute('data-defeed-post-page', isPostPath(location.pathname));
    });
    await pauseBeforeOpening(reddit, isOn);
  },
});

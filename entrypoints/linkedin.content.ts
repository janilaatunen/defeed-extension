import '@/sites/linkedin/linkedin.css';
import { pauseBeforeOpening } from '@/lib/pause';
import { runSite } from '@/lib/run';
import { linkedin } from '@/sites/linkedin/features';
import { isBadgeText, isFeedPath, isPromotedLabel, stripTitleCount } from '@/sites/linkedin/rules';

const NAV_LINKS = ['/notifications', '/mynetwork', '/messaging']
  .map((path) => `:is(header, nav) a[href*="${path}"]`)
  .join(', ');
const POSTS = ':is([role="listitem"][componentkey], .feed-shared-update-v2)';

// The site reuses elements for new content, so marks are re-checked every time.
function markBadges() {
  for (const link of document.querySelectorAll(NAV_LINKS)) {
    for (const span of link.querySelectorAll('span')) {
      span.toggleAttribute('data-defeed-badge', !span.childElementCount && isBadgeText(span.textContent ?? ''));
    }
  }
  const title = stripTitleCount(document.title);
  if (title !== document.title) document.title = title;
}

function markPromotedPosts() {
  for (const post of document.querySelectorAll(POSTS)) {
    const labels = [...post.querySelectorAll('p, span')];
    const promoted = labels.some((el) => !el.childElementCount && isPromotedLabel(el.textContent ?? ''));
    post.toggleAttribute('data-defeed-promoted-post', promoted);
  }
}

export default defineContentScript({
  matches: ['*://www.linkedin.com/*'],
  runAt: 'document_start',
  async main() {
    await runSite(linkedin, (isOn) => {
      const onFeed = isFeedPath(location.pathname);
      document.documentElement.toggleAttribute('data-defeed-feed-page', onFeed);
      if (isOn('badges')) markBadges();
      // Feed only: job listings are labelled "Promoted" too and should stay.
      if (onFeed && isOn('promoted')) markPromotedPosts();
    });
    await pauseBeforeOpening(linkedin);
  },
});

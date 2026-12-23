import '@/sites/linkedin/linkedin.css';
import { pauseBeforeOpening } from '@/lib/pause';
import { runSite } from '@/lib/run';
import { linkedin } from '@/sites/linkedin/features';
import { isBadgeText, isFeedPath, isPromotedLabel, stripTitleCount } from '@/sites/linkedin/rules';

const NAV_LINKS = ['/notifications', '/mynetwork', '/messaging']
  .map((path) => `:is(header, nav) a[href*="${path}"]`)
  .join(', ');
const POSTS = ':is([role="listitem"][componentkey], .feed-shared-update-v2):not([data-defeed-promoted-post])';

function markBadges() {
  for (const link of document.querySelectorAll(NAV_LINKS)) {
    for (const span of link.querySelectorAll('span:not([data-defeed-badge])')) {
      if (!span.childElementCount && isBadgeText(span.textContent ?? '')) span.setAttribute('data-defeed-badge', '');
    }
  }
  const title = stripTitleCount(document.title);
  if (title !== document.title) document.title = title;
}

function markPromotedPosts() {
  for (const post of document.querySelectorAll(POSTS)) {
    const labels = post.querySelectorAll('p, span');
    if ([...labels].some((el) => !el.childElementCount && isPromotedLabel(el.textContent ?? ''))) {
      post.setAttribute('data-defeed-promoted-post', '');
    }
  }
}

export default defineContentScript({
  matches: ['*://www.linkedin.com/*'],
  runAt: 'document_start',
  async main() {
    const isOn = await runSite(linkedin, (isOn) => {
      document.documentElement.toggleAttribute('data-defeed-feed-page', isFeedPath(location.pathname));
      if (isOn('badges')) markBadges();
      if (isOn('promoted')) markPromotedPosts();
    });
    await pauseBeforeOpening(linkedin, isOn);
  },
});

import '@/sites/linkedin/linkedin.css';
import { isPageOpening, pauseBeforeOpening } from '@/lib/pause';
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

// The posts that changed nodes are in, and any posts inside them.
function postsAround(changed: Set<Node>): Set<Element> {
  const posts = new Set<Element>();
  for (const node of changed) {
    const element = node instanceof Element ? node : node.parentElement;
    for (const post of element?.querySelectorAll(POSTS) ?? []) posts.add(post);
    for (let post = element?.closest(POSTS); post; post = post.parentElement?.closest(POSTS)) posts.add(post);
  }
  return posts;
}

// Reading every post is slow on a long feed, so after the first time only changed posts are read.
function markPromotedPosts(changed?: Set<Node>) {
  for (const post of changed ? postsAround(changed) : document.querySelectorAll(POSTS)) {
    const labels = [...post.querySelectorAll('p, span')];
    const promoted = labels.some((el) => !el.childElementCount && isPromotedLabel(el.textContent ?? ''));
    post.toggleAttribute('data-defeed-promoted-post', promoted);
  }
}

export default defineContentScript({
  matches: ['*://www.linkedin.com/*'],
  runAt: 'document_start',
  async main() {
    const opening = isPageOpening();
    await runSite(linkedin, (isOn, changed) => {
      const onFeed = isFeedPath(location.pathname);
      document.documentElement.toggleAttribute('data-defeed-feed-page', onFeed);
      if (isOn('badges')) markBadges();
      // Feed only: job listings are labelled "Promoted" too and should stay.
      if (onFeed && isOn('promoted')) markPromotedPosts(changed);
    });
    await pauseBeforeOpening(linkedin, opening);
  },
});

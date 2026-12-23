const SORT = '(?:best|hot|new|top|rising|controversial)';
// Home, r/popular and r/all with any sort order, plus the /news feed.
const FEED_PATH = new RegExp(`^/(?:(?:r/(?:popular|all)/?)?(?:${SORT}/?)?|news/?)$`, 'i');
const POST_PATH = /^\/(?:r|user)\/[^/]+\/comments\//i;

export function isFeedPath(pathname: string): boolean {
  return FEED_PATH.test(pathname);
}

export function isPostPath(pathname: string): boolean {
  return POST_PATH.test(pathname);
}

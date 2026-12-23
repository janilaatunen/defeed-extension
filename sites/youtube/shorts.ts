// Matches the Shorts player (/shorts, /shorts/<id>) and the Shorts tabs of channels (/@name/shorts),
// hashtags and subscriptions.
const SHORTS_PATH = /^\/(?:(?:@[^/]+|channel\/[^/]+|c\/[^/]+|user\/[^/]+|hashtag\/[^/]+|feed\/subscriptions)\/)?shorts(?:\/|$)/;

export function isShortsPath(pathname: string): boolean {
  return SHORTS_PATH.test(pathname);
}

export function blockedPageUrl(extensionUrl: string, from: string): string {
  return `${extensionUrl}?from=${encodeURIComponent(from)}`;
}

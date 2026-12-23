// Home and its "For you" and "Network" tabs, but not single posts (/feed/update/<id>).
const FEED_PATH = /^\/(?:feed(?:\/(?:foryou|network))?\/?)?$/;

export function isFeedPath(pathname: string): boolean {
  return FEED_PATH.test(pathname);
}

// A bare count such as "3" or "99+".
export function isBadgeText(text: string): boolean {
  return /^\d+\+?$/.test(text.trim());
}

// LinkedIn shows the unread count in the tab title: "(3) Feed | LinkedIn".
export function stripTitleCount(title: string): string {
  return title.replace(/^\(\d+\+?\)\s+/, '');
}

// English and Finnish interface only. The Finnish word comes from other LinkedIn extensions (see README credits),
// none of which list a Finnish "Promoted by" form.
export function isPromotedLabel(text: string): boolean {
  return /^(?:(?:Promoted|Sponsored)(?: by .+)?|Mainostettu)$/.test(text.trim());
}

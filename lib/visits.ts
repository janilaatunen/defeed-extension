import { storage } from 'wxt/utils/storage';

// A visit ends this long after the site was last used. Opening it again then shows the pause page.
export const VISIT_GAP_MS = 15 * 60 * 1000;

// Kept on this device only: a visit on the phone shouldn't skip the pause on the desktop.
const lastUsed = (siteId: string) => storage.defineItem<number>(`local:lastUsed:${siteId}`, { fallback: 0 });

export async function isVisiting(siteId: string): Promise<boolean> {
  return Date.now() - (await lastUsed(siteId).getValue()) < VISIT_GAP_MS;
}

export function markUsed(siteId: string): Promise<void> {
  return lastUsed(siteId).setValue(Date.now());
}

export function onUsed(siteId: string, callback: () => void): void {
  lastUsed(siteId).watch(callback);
}

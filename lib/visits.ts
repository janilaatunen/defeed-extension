import { storage } from 'wxt/utils/storage';

// A visit ends this long after the site was last used. Opening it again then shows the pause page.
export const VISIT_GAP_MS = 15 * 60 * 1000;

// Kept on this device only: a visit on the phone shouldn't skip the pause on the desktop.
const onDisk = (siteId: string) => storage.defineItem<number>(`local:lastUsed:${siteId}`, { fallback: 0 });
// Private windows must leave nothing on disk. Firefox has no session storage in content scripts,
// so they ask the background script to read and write it.
const inMemory = (siteId: string) => storage.defineItem<number>(`session:lastUsed:${siteId}`, { fallback: 0 });

interface VisitMessage {
  type: 'lastUsed' | 'markUsed';
  siteId: string;
}

const isPrivate = () => browser.extension.inIncognitoContext;
const ask = (message: VisitMessage): Promise<number> => browser.runtime.sendMessage(message);

export function answerVisitMessage(
  { type, siteId }: VisitMessage,
  _sender: unknown,
  respond: (lastUsed: number) => void,
): true {
  const item = inMemory(siteId);
  const done = type === 'markUsed' ? item.setValue(Date.now()).then(() => 0) : item.getValue();
  void done.then(respond);
  return true; // The answer comes later.
}

export async function isVisiting(siteId: string): Promise<boolean> {
  const lastUsed = await (isPrivate() ? ask({ type: 'lastUsed', siteId }) : onDisk(siteId).getValue());
  return Date.now() - lastUsed < VISIT_GAP_MS;
}

export async function markUsed(siteId: string): Promise<void> {
  if (isPrivate()) await ask({ type: 'markUsed', siteId });
  else await onDisk(siteId).setValue(Date.now());
}

// For the extension's own pages only, because of the session storage.
export function onUsed(siteId: string, callback: () => void): void {
  (isPrivate() ? inMemory(siteId) : onDisk(siteId)).watch(callback);
}

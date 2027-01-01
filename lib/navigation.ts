// The Navigation API: in-app address changes, seen as they happen. TypeScript 5 has no types for it yet.
interface NavigateEvent extends Event {
  navigationType: 'push' | 'replace' | 'reload' | 'traverse';
  destination: { url: string };
}

declare const navigation: EventTarget;

// Runs right after the address changes without a page load.
export function onRouteChange(callback: () => void): void {
  navigation.addEventListener('currententrychange', callback);
}

// Runs before the page goes to a new address. Return true to stop it.
// Going back or forward is left out: browsers only sometimes let it be stopped.
export function onBeforeNavigate(stop: (url: string, replace: boolean) => boolean): void {
  navigation.addEventListener('navigate', (e) => {
    const event = e as NavigateEvent;
    if (!event.cancelable || event.navigationType === 'traverse') return;
    if (stop(event.destination.url, event.navigationType === 'replace')) event.preventDefault();
  });
}

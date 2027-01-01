import { answerVisitMessage } from '@/lib/visits';

// Only needed for private windows, where visits are kept in memory instead of on disk (lib/visits.ts).
export default defineBackground(() => {
  browser.runtime.onMessage.addListener(answerVisitMessage);
});

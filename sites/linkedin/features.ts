import type { Site } from '@/lib/features';

export const linkedin = {
  id: 'linkedin',
  label: 'LinkedIn',
  features: [
    { id: 'pause', label: 'Pause before opening', default: true },
    { id: 'homeFeed', label: 'Hide home feed', default: true },
    { id: 'suggestions', label: 'Hide news and suggestions', default: true },
    { id: 'badges', label: 'Hide notification badges', default: true },
    { id: 'promoted', label: 'Hide ads and promoted posts', default: true },
  ],
} satisfies Site;

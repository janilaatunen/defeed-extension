import type { Site } from '@/lib/features';

export const linkedin = {
  id: 'linkedin',
  label: 'LinkedIn',
  features: [
    { id: 'homeFeed', label: 'Hide home feed', default: true },
    { id: 'suggestions', label: 'Hide news and suggestions', default: true },
    { id: 'badges', label: 'Hide notification badges', default: true },
    { id: 'promoted', label: 'Hide promoted posts', default: true },
  ],
} satisfies Site;

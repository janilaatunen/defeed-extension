import type { Site } from '@/lib/features';

export const reddit = {
  id: 'reddit',
  label: 'Reddit',
  features: [
    { id: 'pause', label: 'Pause before opening', default: true },
    { id: 'homeFeed', label: 'Hide Home, Popular and All', default: true },
    { id: 'recommendations', label: 'Hide recommendations sidebar', default: true },
    { id: 'morePosts', label: 'Hide more posts under a post', default: true },
    { id: 'promoted', label: 'Hide ads and promoted posts', default: true },
  ],
} satisfies Site;

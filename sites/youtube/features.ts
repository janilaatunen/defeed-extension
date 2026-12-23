import type { Site } from '@/lib/features';

export const youtube = {
  id: 'youtube',
  label: 'YouTube',
  features: [
    { id: 'shorts', label: 'Hide Shorts everywhere', default: true, group: 'Shorts' },
    { id: 'shortsLinks', label: 'Block Shorts links', default: true, group: 'Shorts' },
    { id: 'homeFeed', label: 'Hide the whole feed', default: true, group: 'Home page' },
    { id: 'playables', label: 'Hide Playables (games)', default: true, group: 'Home page' },
    { id: 'homePosts', label: 'Hide posts', default: true, group: 'Home page' },
    { id: 'homeMixes', label: 'Hide mixes and playlists', default: true, group: 'Home page' },
    { id: 'homeShelves', label: 'Hide news and other shelves', default: true, group: 'Home page' },
    { id: 'homeTopics', label: 'Hide topic chips', default: true, group: 'Home page' },
    { id: 'comments', label: 'Hide comments', default: true, group: 'Video page' },
    { id: 'autoplay', label: 'Disable autoplay', default: true, group: 'Video page' },
    { id: 'endScreen', label: 'Hide end screen suggestions', default: true, group: 'Video page' },
    { id: 'sidebar', label: 'Hide related videos', default: true, group: 'Video page' },
    { id: 'ads', label: 'Hide ads on the page', default: true },
  ],
} satisfies Site;

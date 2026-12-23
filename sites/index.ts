import type { Site } from '@/lib/features';
import { linkedin } from './linkedin/features';
import { reddit } from './reddit/features';
import { youtube } from './youtube/features';

export const sites: Site[] = [youtube, reddit, linkedin];

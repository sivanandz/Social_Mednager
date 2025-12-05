
export enum Platform {
  INSTAGRAM = 'Instagram',
  LINKEDIN = 'LinkedIn',
  TWITTER = 'X (Twitter)',
  FACEBOOK = 'Facebook Page',
  THREADS = 'Threads',
  BLUESKY = 'Bluesky',
  MASTODON = 'Mastodon'
}

export type ConnectionStatus = 'disconnected' | 'connecting' | 'connected' | 'error' | 'expired';

export interface SocialAccount {
  id: string;
  platform: Platform;
  handle: string;
  avatar?: string;
  name: string;
  status: ConnectionStatus;
  lastSync?: string;
  followersCount?: number;
  // Platform specific metadata
  metadata?: {
    pageId?: string;
    accountId?: string;
    scopes?: string[];
  };
}

export interface BrandColors {
  primary: string;
  secondary: string;
}

export interface BrandProfile {
  name: string;
  voice: string;
  audience: string;
  keywords: string;
  instructions: string;
  logo?: string; // Base64 data URL
  colors: BrandColors;
}

export interface GeneratedContent {
  text: string;
  hashtags?: string[];
  imageUrl?: string; // Generated via AI or placeholder
}

export interface PostDraft {
  id: string;
  topic: string;
  campaignName?: string;
  content: Partial<Record<Platform, GeneratedContent>>;
  scheduledDate?: Date;
  status: 'draft' | 'scheduled' | 'published';
}

export interface AnalyticsMetric {
  date: string;
  impressions: number;
  engagement: number;
}

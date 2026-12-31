import { Video, Channel } from './types';

export interface FeedScope {
    channelIdFilter?: string;
    categoryIdFilter?: string;
    searchQuery?: string;
    isAbundanceFeed: boolean;
    scopeName: string;
    scopeChannels: Channel[];
}

export interface LoadedFeed {
    videos: Video[];
    title: string;
    feedType: 'home' | 'channel' | 'category';
    channelId?: string;
    categoryId?: string;
    pageToken?: string;
    channelTokens?: Record<string, string | undefined>;
}

export function feedCacheKey(params: { channelId?: string | null; categoryId?: string | null; q?: string | null }) {
    return `${params.channelId || ''}|${params.categoryId || ''}|${params.q || ''}`;
}

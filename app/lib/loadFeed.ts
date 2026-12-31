import { getPersonalizedFeed, getChannelVideos, searchCategoryVideos } from './youtube';
import { UserInterests, Video } from './types';
import { ABUNDANCE_CHANNEL, ABUNDANCE_FEED_ID } from './curatedFeeds';
import { FeedScope, LoadedFeed } from './feedTypes';

export type { FeedScope, LoadedFeed } from './feedTypes';
export { feedCacheKey } from './feedTypes';

export function resolveFeedScope(
    interests: UserInterests,
    searchParams: { [key: string]: string | string[] | undefined }
): FeedScope {
    const channelIdFilter = searchParams.channelId as string | undefined;
    let categoryIdFilter = searchParams.categoryId as string | undefined;
    const searchQuery = searchParams.q as string | undefined;
    const focusCategory = interests.categories?.find(category => category.name.trim().toLowerCase() === 'focus');

    if (!channelIdFilter && !categoryIdFilter && focusCategory) {
        categoryIdFilter = focusCategory.id;
    }

    const isAbundanceFeed = categoryIdFilter === ABUNDANCE_FEED_ID;
    let scopeName = 'Home Feed';
    let scopeChannels = interests.channels;

    if (isAbundanceFeed) {
        scopeName = ABUNDANCE_CHANNEL.title;
        scopeChannels = [ABUNDANCE_CHANNEL];
    } else if (channelIdFilter) {
        const channel = interests.channels.find(item => item.id === channelIdFilter);
        scopeName = channel?.title || 'Channel';
        scopeChannels = channel ? [channel] : [{ id: channelIdFilter, title: 'Channel' }];
    } else if (categoryIdFilter && categoryIdFilter !== 'all') {
        const category = interests.categories?.find(item => item.id === categoryIdFilter);
        scopeName = category?.name || 'Category';
        scopeChannels = category
            ? interests.channels.filter(channel => category.channelIds.includes(channel.id))
            : [];
    } else {
        scopeName = 'Home (All Categories)';
    }

    return {
        channelIdFilter,
        categoryIdFilter,
        searchQuery,
        isAbundanceFeed,
        scopeName,
        scopeChannels,
    };
}

export async function loadFeed(interests: UserInterests, scope: FeedScope): Promise<LoadedFeed> {
    const {
        channelIdFilter,
        categoryIdFilter,
        searchQuery,
        isAbundanceFeed,
        scopeName,
        scopeChannels,
    } = scope;
    const hasInterests = interests.channels.length > 0;
    let videos: Video[] = [];
    let title = 'Your Personalized Feed';
    let feedType: LoadedFeed['feedType'] = 'home';
    let channelId: string | undefined;
    let categoryId: string | undefined;
    let pageToken: string | undefined;
    let channelTokens: Record<string, string | undefined> | undefined;

    if (hasInterests || isAbundanceFeed) {
        if (searchQuery?.trim()) {
            title = `Search results for "${searchQuery}" in ${scopeName}`;
            const searchResult = await searchCategoryVideos(scopeChannels, searchQuery);
            videos = searchResult.videos.slice(0, 32);
        } else if (isAbundanceFeed) {
            title = `Videos from ${ABUNDANCE_CHANNEL.title}`;
            feedType = 'channel';
            channelId = ABUNDANCE_CHANNEL.id;
            const result = await getChannelVideos(ABUNDANCE_CHANNEL.id, 24);
            videos = result.videos;
            pageToken = result.nextPageToken;
        } else if (channelIdFilter) {
            const channel = interests.channels.find(item => item.id === channelIdFilter);
            title = channel ? `Videos from ${channel.title}` : 'Channel Videos';
            feedType = 'channel';
            channelId = channelIdFilter;
            const result = await getChannelVideos(channelIdFilter, 24);
            videos = result.videos;
            pageToken = result.nextPageToken;
        } else if (categoryIdFilter && categoryIdFilter !== 'all') {
            const category = interests.categories?.find(item => item.id === categoryIdFilter);
            title = category ? `Videos from ${category.name}` : 'Category Videos';
            feedType = 'category';
            categoryId = categoryIdFilter;
            if (scopeChannels.length > 0) {
                const result = await getPersonalizedFeed(scopeChannels, 5);
                videos = result.videos;
                channelTokens = result.channelTokens;
                pageToken = result.hasMore ? JSON.stringify(result.channelTokens) : undefined;
            }
        } else {
            const result = await getPersonalizedFeed(interests.channels, 5);
            videos = result.videos;
            channelTokens = result.channelTokens;
            pageToken = result.hasMore ? JSON.stringify(result.channelTokens) : undefined;
        }
    }

    return { videos, title, feedType, channelId, categoryId, pageToken, channelTokens };
}

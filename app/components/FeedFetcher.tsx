import { UserInterests } from '../lib/types';
import { FeedScope, LoadedFeed, loadFeed } from '../lib/loadFeed';
import FeedBoard from './FeedBoard';

export { resolveFeedScope } from '../lib/loadFeed';
export type { FeedScope } from '../lib/feedTypes';

interface FeedFetcherProps {
    interests: UserInterests;
    scope: FeedScope;
}

export default async function FeedFetcher({ interests, scope }: FeedFetcherProps) {
    let loaded: LoadedFeed;
    try {
        loaded = await loadFeed(interests, scope);
    } catch (error) {
        console.error('Failed to load feed:', error);
        loaded = {
            videos: [],
            title: scope.scopeName === 'Home Feed' ? 'Your Personalized Feed' : `Videos from ${scope.scopeName}`,
            feedType: scope.isAbundanceFeed || scope.channelIdFilter
                ? 'channel'
                : scope.categoryIdFilter && scope.categoryIdFilter !== 'all'
                    ? 'category'
                    : 'home',
            channelId: scope.channelIdFilter,
            categoryId: scope.categoryIdFilter && scope.categoryIdFilter !== 'all' ? scope.categoryIdFilter : undefined,
        };
    }

    return (
        <FeedBoard
            interests={interests}
            initialScope={scope}
            initialFeed={loaded}
        />
    );
}

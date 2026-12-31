import { UserInterests } from '../lib/types';
import { FeedScope, loadFeed } from '../lib/loadFeed';
import FeedBoard from './FeedBoard';

export { resolveFeedScope } from '../lib/loadFeed';
export type { FeedScope } from '../lib/feedTypes';

interface FeedFetcherProps {
    interests: UserInterests;
    scope: FeedScope;
}

export default async function FeedFetcher({ interests, scope }: FeedFetcherProps) {
    const loaded = await loadFeed(interests, scope);

    return (
        <FeedBoard
            interests={interests}
            initialScope={scope}
            initialFeed={loaded}
        />
    );
}

import { getWatchlistVideos } from '../../lib/storage';
import WatchlistManager from '../../components/WatchlistManager';

export const dynamic = 'force-dynamic';

export default async function WatchlistPage() {
    const watchlistVideos = await getWatchlistVideos();

    return <WatchlistManager initialWatchlist={watchlistVideos} />;
}

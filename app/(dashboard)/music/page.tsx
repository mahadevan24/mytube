import { getMusicListVideos } from '../../lib/storage';
import MusicManager from '../../components/MusicManager';

export const dynamic = 'force-dynamic';

export default async function MusicPage() {
    const musicListVideos = await getMusicListVideos();

    return <MusicManager initialMusicList={musicListVideos} />;
}

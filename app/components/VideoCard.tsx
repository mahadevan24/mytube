'use client';

import { memo, useState } from 'react';
import { Video } from '../lib/types';
import Link from 'next/link';
import Image from 'next/image';
import { Clock, Bookmark, Check, Loader2, Play, Music } from 'lucide-react';
import { addVideoToWatchlistAction, addVideoToMusicAction } from '../actions';
import { useToast } from './Toast';
import { parseIsoDurationToSeconds, formatSecondsToTimestamp } from '../lib/watchProgress';
import { useWatchProgress } from './WatchProgressProvider';

function formatDuration(duration?: string) {
    if (!duration) return null;
    // Basic parsing for ISO 8601 duration PT#M#S
    const matches = duration.match(/PT(\d+H)?(\d+M)?(\d+S)?/);
    if (!matches) return duration;

    const hours = matches[1] ? matches[1].replace('H', '') : '00';
    const minutes = matches[2] ? matches[2].replace('M', '').padStart(2, '0') : '00';
    const seconds = matches[3] ? matches[3].replace('S', '').padStart(2, '0') : '00';

    if (hours !== '00') {
        return `${hours}:${minutes}:${seconds}`;
    }
    return `${minutes}:${seconds}`;
}

function timeAgo(dateString: string) {
    const date = new Date(dateString);
    const now = new Date();
    const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    let interval = seconds / 31536000;
    if (interval > 1) return Math.floor(interval) + "y ago";

    interval = seconds / 2592000;
    if (interval > 1) return Math.floor(interval) + "mo ago";

    interval = seconds / 86400;
    if (interval > 1) return Math.floor(interval) + "d ago";

    interval = seconds / 3600;
    if (interval > 1) return Math.floor(interval) + "h ago";

    interval = seconds / 60;
    if (interval > 1) return Math.floor(interval) + "m ago";

    return Math.floor(seconds) + "s ago";
}

interface VideoCardProps {
    video: Video;
    onPlay?: (videoId: string) => void;
    eagerImage?: boolean;
}

function VideoCard({ video, onPlay, eagerImage = false }: VideoCardProps) {
    const [isSaved, setIsSaved] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [isSavedMusic, setIsSavedMusic] = useState(false);
    const [isSavingMusic, setIsSavingMusic] = useState(false);
    const progress = useWatchProgress(video.id);
    const { showToast } = useToast();

    const handleClick = (e: React.MouseEvent) => {
        if (onPlay) {
            e.preventDefault();
            onPlay(video.id);
        }
    };

    const handleSaveToWatchlist = async (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (isSaved || isSaving) return;

        setIsSaving(true);
        try {
            const res = await addVideoToWatchlistAction(video);
            if (res.success) {
                setIsSaved(true);
                showToast(`Saved "${video.title}" to Watchlist!`, 'success');
            }
        } catch {
            showToast('Failed to save video to Watchlist.', 'error');
        } finally {
            setIsSaving(false);
        }
    };

    const handleSaveToMusic = async (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (isSavedMusic || isSavingMusic) return;

        setIsSavingMusic(true);
        try {
            const res = await addVideoToMusicAction(video);
            if (res.success) {
                setIsSavedMusic(true);
                showToast(`Saved "${video.title}" to Music List!`, 'success');
            }
        } catch {
            showToast('Failed to save video to Music List.', 'error');
        } finally {
            setIsSavingMusic(false);
        }
    };

    const totalDurationSeconds = video.duration ? parseIsoDurationToSeconds(video.duration) : (progress?.duration || 0);
    const progressPercent = progress && totalDurationSeconds > 0
        ? Math.min(100, Math.max(0, (progress.seconds / totalDurationSeconds) * 100))
        : 0;

    const ytExternalLink = `https://www.youtube.com/watch?v=${video.id}${progress?.seconds ? `&t=${progress.seconds}s` : ''}`;

    return (
        <div
            className="group flex flex-col gap-3"
            style={{ contentVisibility: 'auto', containIntrinsicSize: '0 280px' }}
        >
            <div className="relative aspect-video overflow-hidden rounded-2xl bg-[var(--surface-2)] shadow-sm ring-1 ring-[var(--line)] transition-all duration-200 group-hover:ring-[var(--accent)]">
                <a
                    href={ytExternalLink}
                    target="_blank"
                    onClick={handleClick}
                    className="block w-full h-full cursor-pointer relative"
                    rel="noreferrer"
                >
                    {video.thumbnail ? (
                        <Image
                            src={video.thumbnail}
                            alt={video.title}
                            fill
                            loading={eagerImage ? 'eager' : 'lazy'}
                            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, (max-width: 1280px) 33vw, 25vw"
                            className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                        />
                    ) : (
                        <div className="h-full w-full bg-neutral-200 dark:bg-neutral-900" />
                    )}
                    <div className="absolute inset-0 bg-black/0 transition-colors duration-200 group-hover:bg-black/15" />

                    {/* Resume Timestamp Badge */}
                    {progress && progress.seconds > 0 && (
                        <span className="absolute bottom-2 left-2 z-10 flex items-center gap-1 rounded-md bg-black/85 px-1.5 py-0.5 text-[10px] font-bold text-white shadow-sm">
                            <Play size={10} className="fill-white" />
                            Resume {formatSecondsToTimestamp(progress.seconds)}
                        </span>
                    )}

                    {video.duration && (
                        <span className="absolute right-2 bottom-2 z-10 rounded-md bg-black/80 px-1.5 py-0.5 text-[10px] font-bold tracking-wide text-white/90 shadow-sm">
                            {formatDuration(video.duration)}
                        </span>
                    )}

                    {/* Watch progress bar at bottom of thumbnail */}
                    {progress && progress.seconds > 0 && (
                        <div className="absolute bottom-0 left-0 right-0 h-1 bg-neutral-800/80 z-20 overflow-hidden">
                            <div
                                className="h-full bg-[var(--accent)] transition-all duration-300"
                                style={{ width: `${progressPercent > 0 ? progressPercent : 100}%` }}
                            />
                        </div>
                    )}
                </a>

                {/* Save Quick Action Buttons */}
                <div className="absolute top-2 right-2 flex items-center gap-1.5 z-20">
                    <button
                        onClick={handleSaveToMusic}
                        disabled={isSavingMusic}
                        className={`rounded-full p-1.5 shadow-md transition-all duration-200 ${isSavedMusic ? 'bg-[var(--accent)] text-[var(--accent-fg)] opacity-100' : 'bg-black/70 text-white opacity-0 hover:bg-[var(--accent)] group-hover:opacity-100'}`}
                        title={isSavedMusic ? 'Saved to Music List' : 'Save to Music List'}
                    >
                        {isSavingMusic ? (
                            <Loader2 size={14} className="animate-spin" />
                        ) : isSavedMusic ? (
                            <Check size={14} />
                        ) : (
                            <Music size={14} />
                        )}
                    </button>

                    <button
                        onClick={handleSaveToWatchlist}
                        disabled={isSaving}
                        className={`rounded-full p-1.5 shadow-md transition-all duration-200 ${isSaved ? 'bg-[var(--accent)] text-[var(--accent-fg)] opacity-100' : 'bg-black/70 text-white opacity-0 hover:bg-[var(--accent)] group-hover:opacity-100'}`}
                        title={isSaved ? 'Saved to Watchlist' : 'Save to Watchlist'}
                    >
                        {isSaving ? (
                            <Loader2 size={14} className="animate-spin" />
                        ) : isSaved ? (
                            <Check size={14} />
                        ) : (
                            <Bookmark size={14} />
                        )}
                    </button>
                </div>
            </div>
            <div className="flex flex-col gap-1 px-1">
                <a
                    href={ytExternalLink}
                    target="_blank"
                    onClick={handleClick}
                    className="line-clamp-2 cursor-pointer text-sm font-semibold leading-snug text-[var(--ink)] transition-colors group-hover:text-[var(--accent)]"
                    rel="noreferrer"
                >
                    {video.title}
                </a>
                <div className="flex items-center justify-between mt-1">
                    <Link href={`https://youtube.com/channel/${video.channelId}`} target="_blank" className="max-w-[60%] truncate text-xs text-[var(--muted)] transition-colors hover:text-[var(--ink)]">
                        {video.channelTitle}
                    </Link>
                    <div className="flex items-center gap-1 rounded-full border border-[var(--line)] bg-[var(--surface)] px-1.5 py-0.5 text-[10px] text-[var(--muted)]">
                        <Clock size={10} className="text-[var(--accent)]" />
                        <span suppressHydrationWarning>{timeAgo(video.publishedAt)}</span>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default memo(VideoCard);

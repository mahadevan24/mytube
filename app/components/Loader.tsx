import VideoGridSkeleton from './VideoGridSkeleton';

interface LoaderProps {
    compact?: boolean;
    label?: string;
}

export default function Loader({ compact = false, label = 'Loading videos...' }: LoaderProps) {
    if (compact) {
        return (
            <div className="flex w-full flex-col items-center justify-center py-8" role="status" aria-live="polite">
                <div className="h-8 w-8 animate-spin rounded-full border-2 border-[var(--line)] border-t-[var(--accent)]" />
                <p className="mt-3 text-sm font-medium text-[var(--muted)]">{label}</p>
            </div>
        );
    }

    return (
        <div className="w-full" role="status" aria-live="polite" aria-label={label}>
            <VideoGridSkeleton />
            <span className="sr-only">{label}</span>
        </div>
    );
}

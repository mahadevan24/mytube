import VideoGridSkeleton from './components/VideoGridSkeleton';

export default function Loading() {
    return (
        <div className="min-h-screen bg-[var(--canvas)] p-6 md:p-8">
            <div className="mx-auto max-w-7xl space-y-6">
                <div className="h-10 w-40 animate-pulse rounded-xl bg-[var(--surface-2)]" />
                <VideoGridSkeleton />
            </div>
        </div>
    );
}

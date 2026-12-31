import VideoGridSkeleton from '../components/VideoGridSkeleton';

export default function DashboardLoading() {
    return (
        <div className="space-y-6">
            <div className="flex gap-3 border-b border-[var(--line)] pb-3">
                <div className="h-7 w-16 animate-pulse rounded-full bg-[var(--surface-2)]" />
                <div className="h-7 w-20 animate-pulse rounded-full bg-[var(--surface-2)]" />
                <div className="h-7 w-16 animate-pulse rounded-full bg-[var(--surface-2)]" />
            </div>
            <VideoGridSkeleton />
        </div>
    );
}

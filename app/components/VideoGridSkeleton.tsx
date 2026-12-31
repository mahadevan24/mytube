export default function VideoGridSkeleton({ count = 8 }: { count?: number }) {
    return (
        <div className="grid grid-cols-1 gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" aria-hidden="true">
            {Array.from({ length: count }).map((_, index) => (
                <div key={index} className="flex flex-col gap-3">
                    <div className="aspect-video animate-pulse rounded-2xl bg-[var(--surface-2)]" />
                    <div className="space-y-2 px-0.5">
                        <div className="h-3.5 w-[92%] animate-pulse rounded-full bg-[var(--surface-2)]" />
                        <div className="h-3.5 w-[68%] animate-pulse rounded-full bg-[var(--surface-2)]" />
                        <div className="h-3 w-[40%] animate-pulse rounded-full bg-[var(--surface-2)]" />
                    </div>
                </div>
            ))}
        </div>
    );
}

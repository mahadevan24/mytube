export default function BrandMark({ compact = false }: { compact?: boolean }) {
    return (
        <span className="inline-flex items-center gap-2.5">
            <span className="relative flex h-8 w-8 items-center justify-center rounded-xl bg-[var(--accent)] text-[var(--accent-fg)] shadow-[0_8px_20px_rgba(255,90,54,0.28)]">
                <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
                    <path d="M9 7.5v9l8-4.5-8-4.5z" />
                </svg>
            </span>
            {!compact && (
                <span className="font-display text-lg font-semibold tracking-tight text-[var(--ink)]">
                    MyTube
                </span>
            )}
        </span>
    );
}

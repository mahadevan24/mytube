'use client';

import { useState } from 'react';
import { Search, X } from 'lucide-react';

interface TabVideoSearchProps {
    scopeName: string;
    channelCount: number;
    initialQuery?: string;
    onSearch?: (query: string) => void;
}

export default function TabVideoSearch({
    scopeName,
    channelCount,
    initialQuery = '',
    onSearch,
}: TabVideoSearchProps) {
    const [query, setQuery] = useState(initialQuery);

    const handleSearchSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSearch?.(query.trim());
    };

    const handleClear = () => {
        setQuery('');
        onSearch?.('');
    };

    return (
        <div className="mb-6">
            <form onSubmit={handleSearchSubmit} className="relative flex w-full items-center">
                <div className="pointer-events-none absolute left-3.5 flex items-center text-[var(--muted)]">
                    <Search size={16} />
                </div>

                <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={`Search in ${scopeName} (${channelCount} ${channelCount === 1 ? 'channel' : 'channels'})...`}
                    className="w-full rounded-2xl border border-[var(--line)] bg-[var(--surface)] py-2.5 pl-10 pr-28 text-sm font-medium text-[var(--ink)] placeholder:text-[var(--muted)] shadow-sm outline-none transition focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent-soft)]"
                />

                <div className="absolute right-1.5 flex items-center gap-1">
                    {query && (
                        <button
                            type="button"
                            onClick={handleClear}
                            className="rounded-full p-1 text-[var(--muted)] transition-colors hover:bg-[var(--surface-2)] hover:text-[var(--ink)]"
                            title="Clear search"
                        >
                            <X size={14} />
                        </button>
                    )}

                    <button
                        type="submit"
                        disabled={!query.trim()}
                        className="flex items-center justify-center rounded-xl bg-[var(--accent)] px-3.5 py-1.5 text-xs font-semibold text-[var(--accent-fg)] transition hover:bg-[var(--accent-hover)] disabled:opacity-40"
                        title="Search YouTube"
                    >
                        <span>Search</span>
                    </button>
                </div>
            </form>

            {initialQuery && (
                <div className="mt-2 flex items-center justify-between px-1 text-xs text-[var(--muted)]">
                    <span>
                        Results for <strong className="font-semibold text-[var(--ink)]">&quot;{initialQuery}&quot;</strong> in {scopeName}
                    </span>
                    <button
                        onClick={handleClear}
                        className="text-xs font-medium text-[var(--muted)] hover:text-[var(--ink)] hover:underline"
                    >
                        Clear search
                    </button>
                </div>
            )}
        </div>
    );
}

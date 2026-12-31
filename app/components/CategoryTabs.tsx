'use client';

import { Category } from '../lib/types';
import { ABUNDANCE_FEED_ID } from '../lib/curatedFeeds';

interface CategoryTabsProps {
    categories: Category[];
    activeCategoryId: string | null;
    onSelect?: (categoryId: string) => void;
    onPrefetch?: (categoryId: string) => void;
}

export default function CategoryTabs({ categories, activeCategoryId, onSelect, onPrefetch }: CategoryTabsProps) {
    const focusCategory = categories.find(c => c.name.trim().toLowerCase() === 'focus');
    const resolvedActiveId = activeCategoryId
        ? (activeCategoryId === 'all' ? 'all' : activeCategoryId)
        : (focusCategory ? focusCategory.id : 'all');

    const customCategories = categories.filter(c => c.id !== 'uncategorized');

    const tabClass = (isActive: boolean) =>
        `relative shrink-0 px-3.5 py-2 text-xs font-semibold tracking-wide transition-colors ${
            isActive
                ? 'text-[var(--ink)]'
                : 'text-[var(--muted)] hover:text-[var(--ink)]'
        }`;

    const tabs = [
        { id: 'all', label: 'Home' },
        { id: ABUNDANCE_FEED_ID, label: 'Abundance' },
        ...customCategories.map(category => ({ id: category.id, label: category.name })),
    ];

    return (
        <div className="mb-6 flex items-center gap-1 overflow-x-auto border-b border-[var(--line)] pb-0 scrollbar-none">
            {tabs.map((tab) => {
                const isActive = resolvedActiveId === tab.id;
                return (
                    <button
                        key={tab.id}
                        type="button"
                        onClick={() => onSelect?.(tab.id)}
                        onMouseEnter={() => onPrefetch?.(tab.id)}
                        onFocus={() => onPrefetch?.(tab.id)}
                        className={tabClass(isActive)}
                    >
                        {tab.label}
                        <span
                            className={`absolute inset-x-2 -bottom-px h-0.5 rounded-full transition-opacity ${
                                isActive ? 'bg-[var(--accent)] opacity-100' : 'opacity-0'
                            }`}
                        />
                    </button>
                );
            })}
        </div>
    );
}

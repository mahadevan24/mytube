'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { UserInterests } from '../lib/types';
import { ABUNDANCE_CHANNEL, ABUNDANCE_FEED_ID } from '../lib/curatedFeeds';
import { feedCacheKey, FeedScope, LoadedFeed } from '../lib/feedTypes';
import CategoryTabs from './CategoryTabs';
import TabVideoSearch from './TabVideoSearch';
import InfiniteVideoFeed from './InfiniteVideoFeed';
import VideoGridSkeleton from './VideoGridSkeleton';

const SESSION_KEY = 'mytube-feed-cache-v2';
const SESSION_TTL_MS = 15 * 60 * 1000;

interface FeedBoardProps {
    interests: UserInterests;
    initialScope: FeedScope;
    initialFeed: LoadedFeed;
}

interface CachedFeed extends LoadedFeed {
    savedAt: number;
}

function readSessionCache(): Record<string, CachedFeed> {
    if (typeof window === 'undefined') return {};
    try {
        const raw = sessionStorage.getItem(SESSION_KEY);
        if (!raw) return {};
        return JSON.parse(raw) as Record<string, CachedFeed>;
    } catch {
        return {};
    }
}

function writeSessionCache(cache: Record<string, CachedFeed>) {
    try {
        sessionStorage.setItem(SESSION_KEY, JSON.stringify(cache));
    } catch {
        // Ignore quota errors; in-memory cache still works.
    }
}

function paramsFromScope(scope: FeedScope) {
    return {
        channelId: scope.channelIdFilter || '',
        categoryId: scope.categoryIdFilter || '',
        q: scope.searchQuery || '',
    };
}

async function fetchFeedForParams(
    interests: UserInterests,
    params: { channelId: string; categoryId: string; q: string }
): Promise<LoadedFeed> {
    const category = interests.categories.find(item => item.id === params.categoryId);
    const channel = interests.channels.find(item => item.id === params.channelId);
    const isAbundance = params.categoryId === ABUNDANCE_FEED_ID;
    const scopeName = isAbundance
        ? ABUNDANCE_CHANNEL.title
        : params.channelId
            ? (channel?.title || 'Channel')
            : params.categoryId && params.categoryId !== 'all'
                ? (category?.name || 'Category')
                : 'Home (All Categories)';

    if (params.q.trim()) {
        const search = new URLSearchParams({ q: params.q.trim() });
        if (params.channelId) search.set('channelId', params.channelId);
        if (params.categoryId && params.categoryId !== 'all') search.set('categoryId', params.categoryId);
        const response = await fetch(`/api/videos/search?${search.toString()}`);
        if (!response.ok) throw new Error('Failed to search videos');
        const data = await response.json();
        return {
            videos: (data.videos || []).slice(0, 32),
            title: `Search results for "${params.q.trim()}" in ${scopeName}`,
            feedType: 'home',
        };
    }

    if (isAbundance || params.channelId) {
        const channelId = isAbundance ? ABUNDANCE_CHANNEL.id : params.channelId;
        const response = await fetch(`/api/videos/channel/${channelId}?maxResults=24`);
        if (!response.ok) throw new Error('Failed to fetch channel videos');
        const data = await response.json();
        return {
            videos: data.videos || [],
            title: `Videos from ${isAbundance ? ABUNDANCE_CHANNEL.title : (channel?.title || 'Channel')}`,
            feedType: 'channel',
            channelId,
            pageToken: data.nextPageToken,
        };
    }

    const search = new URLSearchParams({ maxResults: '5' });
    if (params.categoryId && params.categoryId !== 'all') {
        search.set('categoryId', params.categoryId);
    }
    const response = await fetch(`/api/videos/feed?${search.toString()}`);
    if (!response.ok) throw new Error('Failed to fetch videos');
    const data = await response.json();
    return {
        videos: data.videos || [],
        title: params.categoryId && params.categoryId !== 'all'
            ? `Videos from ${category?.name || 'Category'}`
            : 'Your Personalized Feed',
        feedType: params.categoryId && params.categoryId !== 'all' ? 'category' : 'home',
        categoryId: params.categoryId && params.categoryId !== 'all' ? params.categoryId : undefined,
        channelTokens: data.channelTokens,
        pageToken: data.hasMore ? JSON.stringify(data.channelTokens) : undefined,
    };
}

export default function FeedBoard({ interests, initialScope, initialFeed }: FeedBoardProps) {
    const searchParams = useSearchParams();
    const memoryCache = useRef<Record<string, CachedFeed>>({});
    const inflight = useRef<Record<string, Promise<LoadedFeed>>>({});
    const initialKey = feedCacheKey(paramsFromScope(initialScope));

    const [activeParams, setActiveParams] = useState(paramsFromScope(initialScope));
    const [feed, setFeed] = useState<LoadedFeed>(initialFeed);
    const [isLoading, setIsLoading] = useState(false);

    const persist = useCallback((key: string, value: LoadedFeed) => {
        const cached = { ...value, savedAt: Date.now() };
        memoryCache.current[key] = cached;
        const session = readSessionCache();
        session[key] = cached;
        writeSessionCache(session);
    }, []);

    const getCached = useCallback((key: string) => {
        const memoryHit = memoryCache.current[key];
        if (memoryHit && Date.now() - memoryHit.savedAt < SESSION_TTL_MS) return memoryHit;
        const sessionHit = readSessionCache()[key];
        if (sessionHit && Date.now() - sessionHit.savedAt < SESSION_TTL_MS) {
            memoryCache.current[key] = sessionHit;
            return sessionHit;
        }
        return null;
    }, []);

    const loadParams = useCallback(async (params: { channelId: string; categoryId: string; q: string }, showSkeleton: boolean) => {
        const key = feedCacheKey(params);
        const cached = getCached(key);
        if (cached) {
            setFeed(cached);
            setIsLoading(false);
            return;
        }

        if (showSkeleton) setIsLoading(true);
        if (!(key in inflight.current)) {
            inflight.current[key] = fetchFeedForParams(interests, params).finally(() => {
                delete inflight.current[key];
            });
        }

        try {
            const nextFeed = await inflight.current[key];
            persist(key, nextFeed);
            setFeed(nextFeed);
        } catch (error) {
            console.error('Failed to load feed:', error);
        } finally {
            setIsLoading(false);
        }
    }, [getCached, interests, persist]);

    useEffect(() => {
        persist(initialKey, initialFeed);
    }, [initialFeed, initialKey, persist]);

    const lastSearch = useRef(searchParams.toString());

    useEffect(() => {
        const currentSearch = searchParams.toString();
        if (currentSearch === lastSearch.current) return;
        lastSearch.current = currentSearch;
        const nextParams = {
            channelId: searchParams.get('channelId') || '',
            categoryId: searchParams.get('categoryId') || '',
            q: searchParams.get('q') || '',
        };
        setActiveParams(nextParams);
        void loadParams(nextParams, true);
    }, [searchParams, loadParams]);

    const prefetchCategory = useCallback((categoryId: string) => {
        const params = { channelId: '', categoryId, q: '' };
        const key = feedCacheKey(params);
        if (getCached(key) || key in inflight.current) return;
        inflight.current[key] = fetchFeedForParams(interests, params)
            .then((nextFeed) => {
                persist(key, nextFeed);
                return nextFeed;
            })
            .finally(() => {
                delete inflight.current[key];
            });
    }, [getCached, interests, persist]);

    useEffect(() => {
        const categoryIds = [
            'all',
            ABUNDANCE_FEED_ID,
            ...interests.categories.filter(category => category.id !== 'uncategorized').map(category => category.id),
        ];
        let cancelled = false;
        const run = async () => {
            for (const categoryId of categoryIds) {
                if (cancelled) return;
                prefetchCategory(categoryId);
                await new Promise(resolve => setTimeout(resolve, 180));
            }
        };
        const idle = window.requestIdleCallback?.(() => { void run(); }, { timeout: 1500 });
        const timeout = idle ? undefined : window.setTimeout(() => { void run(); }, 400);
        return () => {
            cancelled = true;
            if (idle) window.cancelIdleCallback?.(idle);
            if (timeout) window.clearTimeout(timeout);
        };
    }, [interests.categories, prefetchCategory]);

    const selectCategory = (categoryId: string) => {
        const nextParams = { channelId: '', categoryId, q: '' };
        setActiveParams(nextParams);
        const url = `/feed?categoryId=${encodeURIComponent(categoryId)}`;
        window.history.replaceState(window.history.state, '', url);
        lastSearch.current = `categoryId=${categoryId}`;
        void loadParams(nextParams, true);
    };

    const selectSearch = (query: string) => {
        const nextParams = { ...activeParams, q: query };
        setActiveParams(nextParams);
        const url = new URL(window.location.href);
        if (query.trim()) url.searchParams.set('q', query.trim());
        else url.searchParams.delete('q');
        window.history.replaceState(window.history.state, '', `${url.pathname}?${url.searchParams.toString()}`);
        lastSearch.current = url.searchParams.toString();
        void loadParams(nextParams, true);
    };

    const scopeName = useMemo(() => {
        if (activeParams.categoryId === ABUNDANCE_FEED_ID) return ABUNDANCE_CHANNEL.title;
        if (activeParams.channelId) {
            return interests.channels.find(channel => channel.id === activeParams.channelId)?.title || 'Channel';
        }
        if (activeParams.categoryId && activeParams.categoryId !== 'all') {
            return interests.categories.find(category => category.id === activeParams.categoryId)?.name || 'Category';
        }
        return 'Home (All Categories)';
    }, [activeParams, interests.categories, interests.channels]);

    const channelCount = useMemo(() => {
        if (activeParams.categoryId === ABUNDANCE_FEED_ID) return 1;
        if (activeParams.channelId) return 1;
        if (activeParams.categoryId && activeParams.categoryId !== 'all') {
            const category = interests.categories.find(item => item.id === activeParams.categoryId);
            return category ? interests.channels.filter(channel => category.channelIds.includes(channel.id)).length : 0;
        }
        return interests.channels.length;
    }, [activeParams, interests.categories, interests.channels]);

    const hasInterests = interests.channels.length > 0;
    const showTabs = interests.categories?.length > 0 || activeParams.categoryId === ABUNDANCE_FEED_ID;

    return (
        <div className="relative min-h-[50vh]">
            {showTabs && (
                <CategoryTabs
                    categories={interests.categories}
                    activeCategoryId={activeParams.channelId ? null : (activeParams.categoryId || null)}
                    onSelect={selectCategory}
                    onPrefetch={prefetchCategory}
                />
            )}

            {hasInterests && (
                <TabVideoSearch
                    key={`${activeParams.categoryId}|${activeParams.channelId}`}
                    scopeName={scopeName}
                    channelCount={channelCount}
                    initialQuery={activeParams.q}
                    onSearch={selectSearch}
                />
            )}

            {isLoading ? (
                <VideoGridSkeleton />
            ) : (
                <InfiniteVideoFeed
                    key={feedCacheKey(activeParams)}
                    initialVideos={feed.videos}
                    title={feed.title}
                    feedType={feed.feedType}
                    channelId={feed.channelId}
                    categoryId={feed.categoryId}
                    initialPageToken={feed.pageToken}
                    initialChannelTokens={feed.channelTokens}
                />
            )}
        </div>
    );
}

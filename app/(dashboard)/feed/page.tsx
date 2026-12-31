import { Suspense } from 'react';
import { Layers } from 'lucide-react';
import FeedFetcher, { resolveFeedScope } from '../../components/FeedFetcher';
import Loader from '../../components/Loader';
import CategoryTabs from '../../components/CategoryTabs';
import { getStoredInterests } from '../../lib/storage';
import { ABUNDANCE_FEED_ID } from '../../lib/curatedFeeds';

interface PageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function FeedPage({ searchParams }: PageProps) {
  const [resolvedSearchParams, interests] = await Promise.all([
    searchParams,
    getStoredInterests(),
  ]);
  const hasInterests = interests.channels.length > 0;
  const isAbundanceFeed = resolvedSearchParams.categoryId === ABUNDANCE_FEED_ID;
  const scope = resolveFeedScope(interests, resolvedSearchParams);

  if (!hasInterests && !isAbundanceFeed) {
    return (
      <div className="flex h-[70vh] flex-col items-center justify-center space-y-6 text-center">
        <div className="flex h-24 w-24 items-center justify-center rounded-3xl border border-[var(--line)] bg-[var(--surface)] shadow-[var(--shadow)]">
          <Layers size={48} className="text-[var(--ink)]" />
        </div>
        <div className="max-w-md space-y-2 px-4">
          <h2 className="font-display text-3xl font-semibold text-[var(--ink)]">Your Personal Dashboard</h2>
          <p className="leading-relaxed text-[var(--muted)]">
            Open the sidebar and add your favorite YouTube channels to build your personal feed.
          </p>
        </div>
      </div>
    );
  }

  return (
    <Suspense
      fallback={
        <div className="relative min-h-[50vh]">
          {(interests.categories?.length > 0 || isAbundanceFeed) && (
            <CategoryTabs
              categories={interests.categories}
              activeCategoryId={(resolvedSearchParams.categoryId as string) || null}
              onSelect={() => undefined}
            />
          )}
          <Loader />
        </div>
      }
    >
      <FeedFetcher interests={interests} scope={scope} />
    </Suspense>
  );
}

export const dynamic = 'force-dynamic';

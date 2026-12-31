'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

const ROUTES = ['/feed?categoryId=all', '/watchlist', '/music', '/elon'];

export default function RoutePrefetcher() {
    const router = useRouter();

    useEffect(() => {
        const prefetch = () => {
            ROUTES.forEach((href) => router.prefetch(href));
        };

        prefetch();
        const idle = window.requestIdleCallback?.(prefetch, { timeout: 1200 });
        return () => {
            if (idle) window.cancelIdleCallback?.(idle);
        };
    }, [router]);

    return null;
}

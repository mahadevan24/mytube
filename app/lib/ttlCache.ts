type CacheEntry<T> = {
    value: T;
    expiresAt: number;
};

const store = new Map<string, CacheEntry<unknown>>();

export function getCached<T>(key: string): T | undefined {
    const entry = store.get(key);
    if (!entry) return undefined;
    if (Date.now() > entry.expiresAt) {
        store.delete(key);
        return undefined;
    }
    return entry.value as T;
}

export function setCached<T>(key: string, value: T, ttlMs: number): T {
    store.set(key, { value, expiresAt: Date.now() + ttlMs });
    return value;
}

export async function withCache<T>(key: string, ttlMs: number, loader: () => Promise<T>): Promise<T> {
    const hit = getCached<T>(key);
    if (hit !== undefined) return hit;
    const value = await loader();
    return setCached(key, value, ttlMs);
}

export function invalidateCache(prefix?: string) {
    if (!prefix) {
        store.clear();
        return;
    }
    for (const key of store.keys()) {
        if (key.startsWith(prefix)) store.delete(key);
    }
}

export function fingerprint(value?: string | null): string {
    if (!value) return 'none';
    let hash = 0;
    for (let i = 0; i < value.length; i++) {
        hash = (hash * 31 + value.charCodeAt(i)) | 0;
    }
    return Math.abs(hash).toString(36);
}

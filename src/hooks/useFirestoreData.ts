import { useState, useEffect } from 'react';
import type { QueryConstraint } from 'firebase/firestore';

const STATIC_COLLECTION_ENDPOINTS: Record<string, string> = {
  blog: '/blogs.json',
  services: '/services.json',
  team: '/team.json',
};

function isAdminContext(): boolean {
  if (typeof window === 'undefined') return false;
  const pathname = window.location.pathname || '';
  const search = window.location.search || '';
  return pathname.startsWith('/resen-gate') || search.includes('admin=true');
}

function sortItems<T>(items: T[], orderByField?: string, orderDirection: 'asc' | 'desc' = 'desc'): T[] {
  if (!orderByField) return items;
  return [...items].sort((a: any, b: any) => {
    const aVal = a?.[orderByField];
    const bVal = b?.[orderByField];
    if (aVal === bVal) return 0;
    if (aVal === undefined || aVal === null) return 1;
    if (bVal === undefined || bVal === null) return -1;

    if (typeof aVal === 'number' && typeof bVal === 'number') {
      return orderDirection === 'asc' ? aVal - bVal : bVal - aVal;
    }

    const aStr = String(aVal);
    const bStr = String(bVal);
    return orderDirection === 'asc' ? aStr.localeCompare(bStr) : bStr.localeCompare(aStr);
  });
}

// Module-level cache and deduplication maps for public queries
const collectionCache = new Map<string, any[]>();
const collectionInFlight = new Map<string, Promise<any[]>>();
const staticCacheLoaded = new Set<string>();
const staticJsonRawCache = new Map<string, any[]>();
const staticJsonInFlight = new Map<string, Promise<any[] | null>>();

export function hasStaticCacheLoaded(collectionName: string): boolean {
  return staticCacheLoaded.has(collectionName);
}

async function fetchFromStaticJson<T>(collectionName: string): Promise<T[] | null> {
  const endpoint = STATIC_COLLECTION_ENDPOINTS[collectionName];
  if (!endpoint) return null;

  if (staticJsonRawCache.has(collectionName)) {
    return staticJsonRawCache.get(collectionName) as T[];
  }

  if (staticJsonInFlight.has(collectionName)) {
    return staticJsonInFlight.get(collectionName) as Promise<T[] | null>;
  }

  const req = (async () => {
    try {
      const res = await fetch(endpoint, {
        headers: { Accept: 'application/json' },
      });
      if (!res.ok) return null;

      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json') && !contentType.includes('text/plain')) {
        // Avoid parsing SPA HTML fallback as JSON
        return null;
      }

      const parsed = await res.json();
      // Treat an empty array as unpopulated (e.g., build ran during quota exhaustion)
      // so public pages can gracefully fall back to Firestore once quota resets.
      if (!Array.isArray(parsed) || parsed.length === 0) return null;

      staticCacheLoaded.add(collectionName);
      staticJsonRawCache.set(collectionName, parsed);
      return parsed as T[];
    } catch {
      return null;
    } finally {
      staticJsonInFlight.delete(collectionName);
    }
  })();

  staticJsonInFlight.set(collectionName, req);
  return req;
}

async function fetchFromFirestoreOnce<T>(
  collectionName: string,
  orderByField?: string,
  orderDirection: 'asc' | 'desc' = 'desc'
): Promise<T[]> {
  const [{ collection, getDocs, query, orderBy }, { db }] = await Promise.all([
    import('firebase/firestore'),
    import('../lib/firebase'),
  ]);

  const constraints: QueryConstraint[] = [];
  if (orderByField) {
    constraints.push(orderBy(orderByField, orderDirection));
  }

  const q = query(collection(db, collectionName), ...constraints);
  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  })) as T[];
}

function fetchCollectionOnce<T>(
  collectionName: string,
  orderByField?: string,
  orderDirection: 'asc' | 'desc' = 'desc',
  forceFirestore = false
): Promise<T[]> {
  const key = `${forceFirestore ? 'fs' : 'pub'}:${collectionName}:${orderByField || ''}:${orderDirection}`;

  if (collectionCache.has(key)) {
    return Promise.resolve(collectionCache.get(key) as T[]);
  }

  if (collectionInFlight.has(key)) {
    return collectionInFlight.get(key) as Promise<T[]>;
  }

  const fetchPromise = (async () => {
    try {
      // On public routes, load from static CDN JSON first to avoid Firestore reads & SDK download
      if (!forceFirestore && STATIC_COLLECTION_ENDPOINTS[collectionName]) {
        const staticItems = await fetchFromStaticJson<T>(collectionName);
        if (staticItems !== null) {
          const sorted = sortItems(staticItems, orderByField, orderDirection);
          collectionCache.set(key, sorted);
          collectionInFlight.delete(key);
          return sorted;
        }
      }

      // Fallback to one-time Firestore read only if static JSON failed or on admin routes
      const items = await fetchFromFirestoreOnce<T>(collectionName, orderByField, orderDirection);
      collectionCache.set(key, items);
      collectionInFlight.delete(key);
      return items;
    } catch (err: any) {
      collectionInFlight.delete(key);
      collectionCache.delete(key);
      if (err?.code !== 'permission-denied' && err?.code !== 'resource-exhausted') {
        try {
          const { handleFirestoreError, OperationType } = await import('../lib/firebase');
          handleFirestoreError(err, OperationType.LIST, collectionName);
        } catch {
          // Swallow rethrow so callers always resolve loading cleanly
        }
      }
      throw err;
    }
  })();

  collectionInFlight.set(key, fetchPromise);
  return fetchPromise;
}

export function useFirestoreCollection<T>(
  collectionName: string,
  orderByField?: string,
  orderDirection: 'asc' | 'desc' = 'desc'
) {
  const adminMode = isAdminContext();
  const useStaticPublic = !adminMode && Boolean(STATIC_COLLECTION_ENDPOINTS[collectionName]);
  const cacheKey = `pub:${collectionName}:${orderByField || ''}:${orderDirection}`;
  const initialCached = useStaticPublic ? (collectionCache.get(cacheKey) as T[] | undefined) : undefined;

  const [data, setData] = useState<T[]>(initialCached || []);
  const [loading, setLoading] = useState<boolean>(!initialCached);
  const [error, setError] = useState<string | null>(null);
  const [adminAuthUid, setAdminAuthUid] = useState<string | null>(null);

  // Track auth UID changes ONLY in admin mode so public visitors never load firebase/auth
  useEffect(() => {
    if (!adminMode) return;
    let cancelled = false;
    let unsubscribeAuth: (() => void) | undefined;

    Promise.all([import('firebase/auth'), import('../lib/firebase')])
      .then(([{ onAuthStateChanged }, { auth }]) => {
        if (cancelled) return;
        setAdminAuthUid(auth.currentUser?.uid ?? null);
        unsubscribeAuth = onAuthStateChanged(auth, (u) => {
          if (!cancelled) {
            setAdminAuthUid(u?.uid ?? null);
          }
        });
      })
      .catch(() => {
        // Ignore auth listener initialization error
      });

    return () => {
      cancelled = true;
      if (unsubscribeAuth) unsubscribeAuth();
    };
  }, [adminMode]);

  useEffect(() => {
    let isMounted = true;

    // On public routes, serve from static CDN JSON (with lazy Firestore fallback only if JSON fails)
    if (useStaticPublic) {
      if (collectionCache.has(cacheKey)) {
        setData(collectionCache.get(cacheKey) as T[]);
        setLoading(false);
        setError(null);
        return;
      }

      setLoading(true);
      setError(null);

      fetchCollectionOnce<T>(collectionName, orderByField, orderDirection, false)
        .then((items) => {
          if (isMounted) {
            setData(items);
            setLoading(false);
          }
        })
        .catch((err) => {
          if (isMounted) {
            setError(err?.message || 'Failed to fetch collection');
            setLoading(false);
          }
        });

      return () => {
        isMounted = false;
      };
    }

    // On Admin Portal (/resen-gate/) or admin preview sessions, lazily attach live Firestore listener
    setLoading(true);
    setError(null);

    let unsubscribeSnapshot: (() => void) | undefined;

    Promise.all([import('firebase/firestore'), import('../lib/firebase')])
      .then(([{ collection, onSnapshot, query, orderBy }, { db, handleFirestoreError, OperationType }]) => {
        if (!isMounted) return;

        const constraints: QueryConstraint[] = [];
        if (orderByField) {
          constraints.push(orderBy(orderByField, orderDirection));
        }

        const q = query(collection(db, collectionName), ...constraints);

        unsubscribeSnapshot = onSnapshot(
          q,
          (snapshot) => {
            if (!isMounted) return;
            const items = snapshot.docs.map((doc) => ({
              id: doc.id,
              ...doc.data(),
            })) as T[];
            setData(items);
            setLoading(false);
          },
          (err) => {
            if (!isMounted) return;
            if (err.code !== 'permission-denied' && err.code !== 'resource-exhausted') {
              try {
                handleFirestoreError(err, OperationType.LIST, collectionName);
              } catch {
                // Avoid unhandled exception inside onSnapshot callback
              }
            }
            setError(err.message);
            setLoading(false);
          }
        );
      })
      .catch((err) => {
        if (isMounted) {
          setError(err?.message || 'Failed to load Firestore module');
          setLoading(false);
        }
      });

    return () => {
      isMounted = false;
      if (unsubscribeSnapshot) unsubscribeSnapshot();
    };
  }, [collectionName, orderByField, orderDirection, useStaticPublic, cacheKey, adminMode ? adminAuthUid : null]);

  return { data, loading, error };
}

export function useFirestoreCollectionOnce<T>(
  collectionName: string,
  orderByField?: string,
  orderDirection: 'asc' | 'desc' = 'desc'
) {
  const adminMode = isAdminContext();
  const key = `${adminMode ? 'fs' : 'pub'}:${collectionName}:${orderByField || ''}:${orderDirection}`;
  const cachedData = collectionCache.get(key) as T[] | undefined;

  const [data, setData] = useState<T[]>(cachedData || []);
  const [loading, setLoading] = useState<boolean>(!cachedData);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    if (collectionCache.has(key)) {
      setData(collectionCache.get(key) as T[]);
      setLoading(false);
      setError(null);
      return;
    }

    setLoading(true);
    setError(null);

    fetchCollectionOnce<T>(collectionName, orderByField, orderDirection, adminMode)
      .then((items) => {
        if (isMounted) {
          setData(items);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (isMounted) {
          setError(err?.message || 'Failed to fetch collection');
          setLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [collectionName, orderByField, orderDirection, adminMode, key]);

  return { data, loading, error };
}

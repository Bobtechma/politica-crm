interface CacheEntry<T> {
  data: T;
  expiresAt: number;
  staleAt: number;
}

class CacheService {
  private store = new Map<string, CacheEntry<any>>();
  private defaultTTL = 6 * 60 * 60 * 1000; // 6 horas
  private staleTTL = 1 * 60 * 60 * 1000; // 1 hora stale-while-revalidate

  get<T>(key: string): T | null {
    const entry = this.store.get(key) as CacheEntry<T> | undefined;

    if (!entry) return null;

    const now = Date.now();

    if (now > entry.expiresAt) {
      this.store.delete(key);
      return null;
    }

    if (now > entry.staleAt) {
      // stale-while-revalidate: retorna dado antigo e dispara refresh em background
      this.refreshInBackground(key, entry);
    }

    return entry.data;
  }

  set<T>(key: string, data: T, ttl?: number): void {
    const now = Date.now();
    const effectiveTTL = ttl || this.defaultTTL;

    this.store.set(key, {
      data,
      expiresAt: now + effectiveTTL,
      staleAt: now + effectiveTTL - this.staleTTL
    });
  }

  invalidate(key: string): void {
    this.store.delete(key);
  }

  invalidatePrefix(prefix: string): void {
    for (const key of this.store.keys()) {
      if (key.startsWith(prefix)) {
        this.store.delete(key);
      }
    }
  }

  private async refreshInBackground<T>(key: string, entry: CacheEntry<T>): Promise<void> {
    // O refresh real deve ser feito pelo chamador via endpoint específico
    // Este método apenas marca que o dado está stale
  }

  getStats(): { size: number; keys: string[] } {
    const now = Date.now();
    const validKeys: string[] = [];

    for (const [key, entry] of this.store.entries()) {
      if (now <= entry.expiresAt) {
        validKeys.push(key);
      } else {
        this.store.delete(key);
      }
    }

    return {
      size: validKeys.length,
      keys: validKeys
    };
  }
}

export const cacheService = new CacheService();

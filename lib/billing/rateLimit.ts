type Bucket = { count: number; resetAt: number };

const globalForRateLimit = globalThis as unknown as {
  __rateLimit?: Map<string, Bucket>;
};

const store = (globalForRateLimit.__rateLimit ??= new Map());

export function rateLimitOrThrow(key: string, opts?: { limit?: number; windowMs?: number }) {
  const limit = opts?.limit ?? 10;
  const windowMs = opts?.windowMs ?? 60_000;

  const now = Date.now();
  const existing = store.get(key);

  if (!existing || existing.resetAt <= now) {
    store.set(key, { count: 1, resetAt: now + windowMs });
    return;
  }

  if (existing.count >= limit) {
    throw new Error("Rate limit exceeded");
  }

  existing.count += 1;
  store.set(key, existing);
}

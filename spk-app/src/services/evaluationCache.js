// src/services/evaluationCache.js — Cache Hasil Evaluasi dengan Invalidasi
// src/services/evaluationCache.js
const cacheStore = new Map();

export function getCachedEvaluation(cacheKey) {
  const entry = cacheStore.get(cacheKey);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    cacheStore.delete(cacheKey);
    return null;
  }
  return entry.payload;
}

export function setCachedEvaluation(cacheKey, payload, ttlMs = 60_000) {
  cacheStore.set(cacheKey, {
    payload,
    expiresAt: Date.now() + ttlMs,
  });
}

export function invalidateCaseCache(caseId) {
  for (const key of cacheStore.keys()) {
    if (key.startsWith(`${caseId}:`)) {
      cacheStore.delete(key);
    }
  }
}

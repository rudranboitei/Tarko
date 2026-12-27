const store = new Map<string, { at: number; value: Promise<unknown> }>();

/** Shares one result for `ms` in this server's memory, including between requests that arrive together. */
export function memo<T>(key: string, ms: number, load: () => Promise<T>): Promise<T> {
  const hit = store.get(key);
  if (hit && Date.now() - hit.at < ms) return hit.value as Promise<T>;
  if (store.size > 5000) store.clear();
  const value = load();
  store.set(key, { at: Date.now(), value });
  value.catch(() => store.delete(key));
  return value;
}

export const forget = () => store.clear();

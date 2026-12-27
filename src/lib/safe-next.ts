/** Only same-site paths, so sign-in cannot be used to redirect people elsewhere. */
export function safeNext(value: string | null | undefined, fallback = "/"): string {
  return value && /^\/(?![/\\])[\w\-./?=&%]*$/.test(value) ? value : fallback;
}

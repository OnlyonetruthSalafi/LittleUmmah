// Temporary game QA profile. Switching profiles reloads the document so open rounds,
// queued rewards and store caches never move between the test save and the child's save.
const prefix = 'lu-dev-games:';
const marker = prefix + 'enabled';
let enabled: boolean | undefined;

export function gameTestEnabled() {
  if (process.env.NODE_ENV !== 'development' || typeof window === 'undefined') return false;
  try { return enabled ??= window.sessionStorage.getItem(marker) === '1'; }
  catch { return false; }
}

export function isGamePage(path: string) {
  return /^\/(?:en\/|th\/)?(?:learn\/)?games(?:\/|$)/.test(path);
}

export function testingGamePage() {
  return gameTestEnabled() && isGamePage(window.location.pathname);
}

const profile = {
  getItem: (key: string) => window.sessionStorage.getItem(prefix + key),
  setItem: (key: string, value: string) => window.sessionStorage.setItem(prefix + key, value),
};

export function gameStorage() {
  return gameTestEnabled() ? profile : window.localStorage;
}

export function switchGameProfile(seeds: Record<string, string>) {
  if (process.env.NODE_ENV !== 'development') return;
  const storage = window.sessionStorage;
  const wasEnabled = gameTestEnabled();
  for (const key of Object.keys(storage)) if (key.startsWith(prefix)) storage.removeItem(key);
  if (!wasEnabled) {
    for (const [key, value] of Object.entries(seeds)) profile.setItem(key, value);
    storage.setItem(marker, '1');
  }
  window.location.reload();
}

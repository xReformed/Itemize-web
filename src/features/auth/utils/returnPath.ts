/**
 * Where to go after signing in. The page you were sent away from rides along
 * as /login?next=/receipts, so a reload of the login page doesn't lose it.
 */

export function loginPath(from: string) {
  return from === '/' ? '/login' : `/login?next=${encodeURIComponent(from)}`
}

/**
 * Only pages inside this app. Anything that resolves to another site
 * ("//evil.com", "https://...", "/\evil.com") falls back to the dashboard,
 * so a crafted login link can't send people elsewhere after they sign in.
 */
export function safeReturnPath(next: string | null) {
  if (!next?.startsWith('/')) return '/'
  const target = new URL(next, window.location.origin)
  return target.origin === window.location.origin
    ? target.pathname + target.search + target.hash
    : '/'
}

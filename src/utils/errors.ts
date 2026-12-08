import { ApiError } from '@/lib/apiClient'

/** A failed request, in words for the person using the app. */
export function describeError(error: Error) {
  // fetch() throws a TypeError when the request never reached a server.
  if (error instanceof TypeError) {
    return 'Can’t reach Itemize. Check your connection, then try again.'
  }
  if (error instanceof ApiError && error.status === 401) {
    return 'You’ve been signed out. Sign in again to carry on.'
  }
  if (error instanceof ApiError && error.status >= 500) {
    return 'Itemize isn’t responding right now. Try again in a moment.'
  }
  return error.message
}

/**
 * The backend's validation message for one field of a 400, e.g. "displayName".
 * ASP.NET may send the key as DisplayName, so case is ignored.
 */
export function fieldError(error: Error, field: string) {
  if (!(error instanceof ApiError)) return undefined
  const key = Object.keys(error.errors).find(
    (k) => k.toLowerCase() === field.toLowerCase(),
  )
  return key ? error.errors[key]?.[0] : undefined
}

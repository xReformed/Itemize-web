import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query'
import { ApiError } from './apiClient'
import { authKeys } from './queryKeys'

/** Any request answered 401 means the session has ended: mark the user signed out, and the app sends them to the login page. */
function signOutOnUnauthorized(error: Error) {
  if (error instanceof ApiError && error.status === 401) {
    queryClient.setQueryData(authKeys.me, null)
  }
}

export const queryClient = new QueryClient({
  queryCache: new QueryCache({ onError: signOutOnUnauthorized }),
  mutationCache: new MutationCache({ onError: signOutOnUnauthorized }),
  defaultOptions: {
    queries: {
      // Spending figures don't change second to second; reuse them for 30s
      // before refetching when a page mounts or the window regains focus.
      staleTime: 30_000,
      // Retry network blips and server errors, but not 4xx: asking again won't fix a bad request.
      retry: (failureCount, error) =>
        failureCount < 2 && !(error instanceof ApiError && error.status < 500),
    },
  },
})

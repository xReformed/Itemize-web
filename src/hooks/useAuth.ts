import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router'
import { api, ApiError } from '@/lib/apiClient'
import { authKeys } from '@/lib/queryKeys'
import type { LoginInput, User } from '@/types/auth'

/**
 * Signing in and out. The web app uses the backend's cookie login (ASP.NET
 * Identity, under /api/auth): the browser keeps an HttpOnly session cookie and
 * sends it with every request, so no token is ever stored in JavaScript.
 */

// Requests

/** GET /api/auth/manage/info → the signed-in user, or null when the session is missing or expired (401). */
export async function getCurrentUser(signal?: AbortSignal) {
  try {
    return await api.get<User>('/auth/manage/info', { signal })
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) return null
    throw error
  }
}

/**
 * POST /api/auth/login?useCookies=true → sets the session cookie; empty 200.
 * Without "remember", useSessionCookies makes the cookie end when the browser closes.
 * A wrong password is a 401 whose message is "Failed" (or "LockedOut", "NotAllowed", ...).
 */
export const login = ({ email, password, remember }: LoginInput) =>
  api.post<void>(
    '/auth/login',
    { email, password },
    {
      params: remember ? { useCookies: true } : { useSessionCookies: true },
    },
  )

/** Where the last sign-in's "Keep me signed in" choice is kept, so signing in again later (after a password change) can match it. */
const KEEP_SIGNED_IN_KEY = 'itemize.keepSignedIn'

/** Whether the last sign-in chose "Keep me signed in". Yes if unknown, as that's the login form's default. */
export const keepsSignedIn = () =>
  localStorage.getItem(KEEP_SIGNED_IN_KEY) !== 'false'

/** POST /api/auth/logout → clears the session cookie. */
export const logout = () => api.post<void>('/auth/logout')

// Hooks

/** The signed-in user: undefined while checking, null when signed out. */
export function useCurrentUser() {
  return useQuery({
    queryKey: authKeys.me,
    queryFn: ({ signal }) => getCurrentUser(signal),
    // Check again at most every 5 minutes (on page load or window focus), so an ended session is noticed.
    staleTime: 5 * 60_000,
  })
}

export function useLogin() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (input: LoginInput) => {
      await login(input)
      const user = await getCurrentUser()
      if (!user) {
        throw new Error(
          'You signed in, but the browser didn’t keep the session. Check that cookies are allowed for this site.',
        )
      }
      return user
    },
    onSuccess: (user, input) => {
      localStorage.setItem(KEEP_SIGNED_IN_KEY, String(input.remember))
      // Drop anything cached from a previous account, then let the app in.
      queryClient.removeQueries({ predicate: (q) => !isAuthQuery(q.queryKey) })
      queryClient.setQueryData(authKeys.me, user)
    },
  })
}

export function useLogout() {
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  return useMutation({
    mutationFn: logout,
    // Sign out here even if the request fails, so a lost connection can't leave someone stuck signed in.
    onSettled: () => {
      queryClient.setQueryData(authKeys.me, null)
      queryClient.removeQueries({ predicate: (q) => !isAuthQuery(q.queryKey) })
      // A plain /login: signing out on purpose shouldn't send the next person back to this page.
      navigate('/login', { replace: true })
    },
  })
}

const isAuthQuery = (queryKey: readonly unknown[]) =>
  queryKey[0] === authKeys.all[0]

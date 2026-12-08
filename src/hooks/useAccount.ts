import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/apiClient'
import { accountKeys, analyticsKeys, authKeys } from '@/lib/queryKeys'
import type {
  ChangePasswordInput,
  Profile,
  ProfileUpdate,
} from '@/types/account'
import type { User } from '@/types/auth'
import { keepsSignedIn, login } from './useAuth'

/**
 * The account behind the settings page: the profile and preferences
 * (/api/users/me) and the password (ASP.NET Identity's /api/auth/manage/info).
 */

// Requests

/** GET /api/users/me → display name, monthly budget, ... */
export const getProfile = (signal?: AbortSignal) =>
  api.get<Profile>('/users/me', { signal })

/** PUT /api/users/me → the saved profile. */
export const updateProfile = (update: ProfileUpdate) =>
  api.put<Profile>('/users/me', update)

/**
 * POST /api/auth/manage/info with the current and new password → the account info.
 * A wrong current password is a 400 whose errors include PasswordMismatch; a weak
 * new one lists the rules it breaks (PasswordTooShort, PasswordRequiresDigit, ...).
 */
export const changePassword = (input: ChangePasswordInput) =>
  api.post<User>('/auth/manage/info', input)

// Hooks

export function useProfile() {
  return useQuery({
    queryKey: accountKeys.profile,
    queryFn: ({ signal }) => getProfile(signal),
    // Only this user changes it, and saving updates the cache.
    staleTime: 5 * 60_000,
  })
}

/**
 * Saves part of the profile, e.g. { monthlyBudget: 2_000_000 }. The endpoint
 * replaces every field, so the rest is filled in from the loaded profile.
 */
export function useUpdateProfile() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (changes: Partial<ProfileUpdate>) => {
      const current = queryClient.getQueryData<Profile>(accountKeys.profile)
      // Without it, the fields not being changed would be wiped.
      if (!current) throw new Error('Your profile hasn’t loaded yet.')
      return updateProfile({
        displayName: current.displayName ?? null,
        monthlyBudget: current.monthlyBudget ?? null,
        ...changes,
      })
    },
    onSuccess: (profile) => {
      queryClient.setQueryData(accountKeys.profile, profile)
      // The dashboard's Budget Left card counts down from the budget.
      void queryClient.invalidateQueries({
        queryKey: [...analyticsKeys.all, 'budget'],
      })
    },
  })
}

export function useChangePassword() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (input: ChangePasswordInput) => {
      const user = await changePassword(input)
      // A new password ends every session, this one too, the next time the
      // backend re-checks it (within 30 minutes). Signing in again with the new
      // password gives this browser a fresh session, so you aren't signed out
      // part way through something. If that fails, the current session still
      // works until then, and the password change itself has succeeded.
      await login({
        email: user.email,
        password: input.newPassword,
        remember: keepsSignedIn(),
      }).catch(() => undefined)
      return user
    },
    onSuccess: (user) => queryClient.setQueryData(authKeys.me, user),
  })
}

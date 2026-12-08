import type { Cents } from './money'

/**
 * The signed-in user's profile and preferences, from GET /api/users/me.
 * Like other responses, fields with no value are left out rather than sent as
 * null. The email comes from the session (/api/auth/manage/info) instead.
 */
export interface Profile {
  /** Shown instead of the email in the header; absent until the user sets one. */
  displayName?: string
  /** ISO 4217 code for new receipts, e.g. "PHP". */
  defaultCurrency: string
  /** What the dashboard's Budget Left card counts down from; absent until the user sets one. */
  monthlyBudget?: Cents
  /** ISO timestamp the account was created. */
  createdAt: string
}

/** PUT /api/users/me body. Every field is sent each time; null clears it. */
export interface ProfileUpdate {
  displayName: string | null
  monthlyBudget: Cents | null
}

/** POST /api/auth/manage/info body for a password change. */
export interface ChangePasswordInput {
  oldPassword: string
  newPassword: string
}

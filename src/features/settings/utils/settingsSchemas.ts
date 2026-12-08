import { z } from 'zod'
import { amountField } from '@/utils/formSchemas'

export const DISPLAY_NAME_MAX = 50

export const profileSchema = z.object({
  /** Blank clears the name, so the email shows instead. */
  displayName: z
    .string()
    .trim()
    .max(DISPLAY_NAME_MAX, `Keep it under ${DISPLAY_NAME_MAX} characters`)
    .transform((value) => value || null),
})

export type ProfileForm = z.input<typeof profileSchema>
export type ProfileValues = z.output<typeof profileSchema>

export const budgetSchema = z.object({
  /** Typed text in, centavos out; blank means no budget. */
  monthlyBudget: z
    .string()
    .trim()
    .transform((value, ctx) => {
      if (!value) return null
      const amount = amountField.safeParse(value)
      if (amount.success) return amount.data
      for (const issue of amount.error.issues) {
        ctx.addIssue({ code: 'custom', message: issue.message })
      }
      return z.NEVER
    }),
})

export type BudgetForm = z.input<typeof budgetSchema>
export type BudgetValues = z.output<typeof budgetSchema>

/**
 * The backend's password rules: ASP.NET Identity's defaults. Identity only
 * counts A–Z, a–z and 0–9 as letters and digits, so anything else is a symbol.
 * The server checks them again, and its answer is what counts.
 */
export const PASSWORD_RULES = [
  { label: 'At least 6 characters', test: (p: string) => p.length >= 6 },
  {
    label: 'Upper and lower case letters',
    test: (p: string) => /[A-Z]/.test(p) && /[a-z]/.test(p),
  },
  { label: 'A number', test: (p: string) => /[0-9]/.test(p) },
  {
    label: 'A symbol, like ! or #',
    test: (p: string) => /[^A-Za-z0-9]/.test(p),
  },
]

export const passwordSchema = z
  .object({
    oldPassword: z.string().min(1, 'Enter your current password'),
    newPassword: z
      .string()
      .min(1, 'Enter a new password')
      .refine((p) => PASSWORD_RULES.every((rule) => rule.test(p)), {
        message: 'Your new password needs everything in the list below',
      }),
    confirmPassword: z.string().min(1, 'Type the new password again'),
  })
  .refine((v) => v.newPassword !== v.oldPassword, {
    path: ['newPassword'],
    message: 'Choose a password that’s different from your current one',
  })
  .refine((v) => v.confirmPassword === v.newPassword, {
    path: ['confirmPassword'],
    message: 'This doesn’t match your new password',
  })
  .transform(({ oldPassword, newPassword }) => ({ oldPassword, newPassword }))

export type PasswordForm = z.input<typeof passwordSchema>
export type PasswordValues = z.output<typeof passwordSchema>

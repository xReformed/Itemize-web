import { z } from 'zod'

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, 'Enter your email')
    .pipe(z.email('Enter an email like name@example.com')),
  // No strength rules here: that's for sign-up. Anything typed gets checked by the server.
  password: z.string().min(1, 'Enter your password'),
  remember: z.boolean(),
})

export type LoginForm = z.input<typeof loginSchema>

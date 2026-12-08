/** The signed-in account, from GET /api/auth/manage/info. */
export interface User {
  email: string
  isEmailConfirmed: boolean
}

export interface LoginInput {
  email: string
  password: string
  /** Stay signed in after the browser closes. */
  remember: boolean
}

import { bypass, delay, http, HttpResponse } from 'msw'
import { API_BASE_URL } from '@/lib/apiClient'
import type { Profile, ProfileUpdate } from '@/types/account'
import type { Page } from '@/types/api'
import type { Receipt } from '@/types/receipt'
import {
  budgetSummary,
  reviewProgress,
  spendingHistory,
  spendingYear,
  spendSummary,
  topItems,
} from './data/dashboard'
import { DEMO_ACCOUNT } from './data/demoAccount'
import { receipts } from './data/receipts'

/**
 * Dev-only stand-ins for backend endpoints that don't exist yet. Each returns
 * the mock data after a realistic delay, so loading states show. When
 * Itemize-core serves an endpoint, delete its handler here; anything not
 * handled goes straight to the real backend.
 */

const url = (path: string) => `${API_BASE_URL}${path}`

/*
 * Sign-in. The backend already has these (except logout), so each request goes
 * there first. Only when the backend isn't running does the mock answer,
 * accepting the backend's demo account. The mock session lives in web storage,
 * standing in for the real cookie.
 */

const SESSION_KEY = 'itemize.mockSession'
let warned = false
/** The demo account's password; a mock password change lasts until the page reloads. */
let mockPassword = DEMO_ACCOUNT.password

/** The real backend's answer, or null if it isn't running (Vite's proxy then answers 502–504). */
async function fromBackend(request: Request) {
  try {
    const response = await fetch(bypass(request.clone()))
    if (response.status < 502 || response.status > 504) return response
  } catch {
    // Network error: treat it like a stopped backend.
  }
  if (!warned) {
    warned = true
    console.info(
      `[mock api] Backend not running, so sign-in uses the demo account: ${DEMO_ACCOUNT.email} / ${DEMO_ACCOUNT.password}`,
    )
  }
  return null
}

const mockSession = () =>
  localStorage.getItem(SESSION_KEY) ?? sessionStorage.getItem(SESSION_KEY)

function endMockSession() {
  localStorage.removeItem(SESSION_KEY)
  sessionStorage.removeItem(SESSION_KEY)
}

const authHandlers = [
  http.post(url('/auth/login'), async ({ request }) => {
    const { email, password } = (await request.clone().json()) as {
      email: string
      password: string
    }
    const real = await fromBackend(request)
    if (real) return real

    await delay()
    if (email !== DEMO_ACCOUNT.email || password !== mockPassword) {
      // Same shape as ASP.NET Identity's refusal.
      return HttpResponse.json(
        { title: 'Unauthorized', status: 401, detail: 'Failed' },
        { status: 401 },
      )
    }
    // useCookies keeps you signed in after the browser closes; useSessionCookies doesn't.
    const remember =
      new URL(request.url).searchParams.get('useCookies') === 'true'
    endMockSession()
    ;(remember ? localStorage : sessionStorage).setItem(SESSION_KEY, email)
    return new HttpResponse(null, { status: 200 })
  }),

  http.get(url('/auth/manage/info'), async ({ request }) => {
    const real = await fromBackend(request)
    if (real) return real

    await delay()
    const email = mockSession()
    return email
      ? HttpResponse.json({ email, isEmailConfirmed: true })
      : new HttpResponse(null, { status: 401 })
  }),

  // Changing the password. Identity's endpoint also changes the email, which the app doesn't use.
  http.post(url('/auth/manage/info'), async ({ request }) => {
    const { oldPassword, newPassword } = (await request.clone().json()) as {
      oldPassword?: string
      newPassword?: string
    }
    const real = await fromBackend(request)
    if (real) return real

    await delay()
    const email = mockSession()
    if (!email) return new HttpResponse(null, { status: 401 })
    if (newPassword) {
      if (oldPassword !== mockPassword) {
        // Same shape as Identity's ValidationProblem.
        return HttpResponse.json(
          {
            title: 'One or more validation errors occurred.',
            status: 400,
            errors: { PasswordMismatch: ['Incorrect password.'] },
          },
          { status: 400 },
        )
      }
      mockPassword = newPassword
    }
    return HttpResponse.json({ email, isEmailConfirmed: true })
  }),

  http.post(url('/auth/logout'), async ({ request }) => {
    endMockSession()
    const real = await fromBackend(request)
    if (real) return real

    await delay()
    return new HttpResponse(null, { status: 204 })
  }),
]

/*
 * Settings: GET/PUT /users/me isn't in the backend yet. The mock profile is
 * kept in localStorage so a saved name or budget survives a reload.
 */

const PROFILE_KEY = 'itemize.mockProfile'

function mockProfile(): Profile {
  const saved = localStorage.getItem(PROFILE_KEY)
  if (saved) return JSON.parse(saved) as Profile
  return {
    defaultCurrency: 'PHP',
    monthlyBudget: budgetSummary.budget,
    createdAt: '2026-03-14T09:30:00+08:00',
  }
}

const profileHandlers = [
  http.get(url('/users/me'), async () => {
    await delay()
    return HttpResponse.json(mockProfile())
  }),

  http.put(url('/users/me'), async ({ request }) => {
    const { displayName, monthlyBudget } =
      (await request.json()) as ProfileUpdate
    await delay()
    if (displayName && displayName.length > 50) {
      return HttpResponse.json(
        {
          title: 'One or more validation errors occurred.',
          status: 400,
          errors: { displayName: ['Keep it under 50 characters.'] },
        },
        { status: 400 },
      )
    }
    // Like the backend, leave out what isn't set.
    const profile: Profile = {
      ...mockProfile(),
      displayName: displayName ?? undefined,
      monthlyBudget: monthlyBudget ?? undefined,
    }
    localStorage.setItem(PROFILE_KEY, JSON.stringify(profile))
    return HttpResponse.json(profile)
  }),
]

export const handlers = [
  ...authHandlers,
  ...profileHandlers,

  http.get(url('/analytics/summary'), async () => {
    await delay()
    return HttpResponse.json(spendSummary)
  }),

  http.get(url('/analytics/spending-history'), async ({ request }) => {
    const year = Number(new URL(request.url).searchParams.get('year'))
    await delay()
    return HttpResponse.json(year === spendingYear ? spendingHistory : [])
  }),

  http.get(url('/analytics/budget'), async () => {
    await delay()
    // The budget set in Settings.
    return HttpResponse.json({
      ...budgetSummary,
      budget: mockProfile().monthlyBudget,
    })
  }),

  http.get(url('/analytics/top-items'), async ({ request }) => {
    const limit = Number(new URL(request.url).searchParams.get('limit') ?? 5)
    await delay()
    return HttpResponse.json(topItems.slice(0, limit))
  }),

  // Before /receipts so "review-queue" isn't read as a receipt id later.
  http.get(url('/receipts/review-queue'), async ({ request }) => {
    const limit = Number(new URL(request.url).searchParams.get('limit') ?? 5)
    await delay()
    return HttpResponse.json({
      receipts: receipts
        .filter((r) => r.status === 'needs_review')
        .slice(0, limit),
      progress: reviewProgress,
    })
  }),

  http.get(url('/receipts'), async ({ request }) => {
    const params = new URL(request.url).searchParams
    const page = Number(params.get('page') ?? 1)
    const pageSize = Number(params.get('pageSize') ?? 10)
    const status = params.get('status')
    // The mock list is already newest first, which is the only sort used so far.
    const matching = status
      ? receipts.filter((r) => r.status === status)
      : receipts
    await delay()
    return HttpResponse.json<Page<Receipt>>({
      items: matching.slice((page - 1) * pageSize, page * pageSize),
      total: matching.length,
      page,
      pageSize,
    })
  }),
]

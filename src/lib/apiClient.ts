/**
 * The one place the app talks HTTP to the backend (Itemize-core). Feature
 * hooks call api.get/post/... with a path like "/receipts"; this adds the
 * base URL, query string, JSON and cookies, and turns failures into ApiError.
 */

export const API_BASE_URL = import.meta.env.VITE_API_URL ?? '/api'

/** A non-2xx response. `message` is the backend's ProblemDetails text when it sends one. */
export class ApiError extends Error {
  readonly status: number
  /**
   * A 400's validation errors, keyed by field or error code, e.g.
   * { PasswordMismatch: ['Incorrect password.'] }. Empty for other errors.
   */
  readonly errors: Record<string, string[]>

  constructor(
    status: number,
    message: string,
    errors: Record<string, string[]> = {},
  ) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.errors = errors
  }
}

type QueryParams = Record<string, string | number | boolean | undefined>

type RequestOptions = {
  /** Added to the URL as ?key=value; undefined values are left out. */
  params?: QueryParams
  /** Sent as JSON. */
  body?: unknown
  /** From TanStack Query, so leaving a page cancels its requests. */
  signal?: AbortSignal
}

async function request<T>(
  method: string,
  path: string,
  { params, body, signal }: RequestOptions = {},
): Promise<T> {
  const url = new URL(`${API_BASE_URL}${path}`, window.location.origin)
  for (const [key, value] of Object.entries(params ?? {})) {
    if (value !== undefined) url.searchParams.set(key, String(value))
  }

  const response = await fetch(url, {
    method,
    signal,
    // Send the login cookie, even if the API ends up on another origin.
    credentials: 'include',
    headers: {
      Accept: 'application/json',
      ...(body !== undefined && { 'Content-Type': 'application/json' }),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  })

  if (!response.ok) {
    const { message, errors } = await readProblem(response)
    throw new ApiError(response.status, message, errors)
  }
  // Some endpoints, like login and logout, answer with an empty body.
  const text = await response.text()
  return (text ? JSON.parse(text) : undefined) as T
}

/** ASP.NET sends errors as ProblemDetails: { title, detail, status }, plus `errors` on a validation failure. */
async function readProblem(response: Response) {
  try {
    const problem = (await response.json()) as {
      title?: string
      detail?: string
      errors?: Record<string, string[]>
    }
    return {
      message: problem.detail ?? problem.title ?? response.statusText,
      errors: problem.errors,
    }
  } catch {
    return {
      message: response.statusText || `Request failed (${response.status})`,
    }
  }
}

type ReadOptions = Omit<RequestOptions, 'body'>

export const api = {
  get: <T>(path: string, options?: ReadOptions) =>
    request<T>('GET', path, options),
  post: <T>(path: string, body?: unknown, options?: ReadOptions) =>
    request<T>('POST', path, { ...options, body }),
  put: <T>(path: string, body?: unknown, options?: ReadOptions) =>
    request<T>('PUT', path, { ...options, body }),
  patch: <T>(path: string, body?: unknown, options?: ReadOptions) =>
    request<T>('PATCH', path, { ...options, body }),
  delete: <T = void>(path: string, options?: ReadOptions) =>
    request<T>('DELETE', path, options),
}

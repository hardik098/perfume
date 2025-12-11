export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'

export interface HttpRequestOptions<TBody> {
  method?: HttpMethod
  path: string
  query?: Record<string, string | number | boolean | undefined | null>
  body?: TBody
  signal?: AbortSignal
  headers?: Record<string, string>
  credentials?: RequestCredentials
}

export interface HttpErrorPayload {
  message?: string
  status?: number
  errors?: unknown
}

export class HttpError extends Error {
  public readonly status: number
  public readonly payload?: HttpErrorPayload

  constructor(message: string, status: number, payload?: HttpErrorPayload) {
    super(message)
    this.name = 'HttpError'
    this.status = status
    this.payload = payload
  }
}

const buildUrl = (path: string, query?: HttpRequestOptions<unknown>['query']): string => {
  const base = process.env.NEXT_PUBLIC_SERVER_URL?.replace(/\/$/, '') || ''
  const url = new URL(`${base}${path}`)
  if (query) {
    Object.entries(query).forEach(([key, value]) => {
      if (value === undefined || value === null) return
      url.searchParams.set(key, String(value))
    })
  }
  return url.toString()
}

export async function httpRequest<TResponse, TBody = unknown>(options: HttpRequestOptions<TBody>): Promise<TResponse> {
  const { method = 'GET', path, query, body, signal, headers, credentials } = options
  const url = buildUrl(path, query)

  const res = await fetch(url, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(headers || {}),
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
    signal,
    // Include credentials for auth-protected endpoints if caller asks, otherwise omit
    credentials: credentials ?? 'same-origin',
    cache: 'no-store',
  })

  let json: unknown = null
  const text = await res.text()
  try {
    json = text ? JSON.parse(text) : null
  } catch {
    // Ignore JSON parse error; will throw below if not ok
  }

  if (!res.ok) {
    const payload: HttpErrorPayload = (json as HttpErrorPayload) || { message: res.statusText }
    const message = payload.message || `Request failed with status ${res.status}`
    throw new HttpError(message, res.status, payload)
  }

  return json as TResponse
}

/**
 * Orval mutator wrapper
 * Adapts Orval's fetch-style config to our httpRequest signature
 * Supports both single config object and (url, options) signatures
 */
export const customInstance = async <T = unknown>(
  urlOrConfig: string | { url: string; method?: string; data?: unknown; params?: unknown; headers?: Record<string, string>; signal?: AbortSignal },
  options?: RequestInit,
): Promise<T> => {
  // Handle both signatures: (url, options) or ({ url, ... })
  let url: string
  let method: HttpMethod = 'GET'
  let body: unknown
  let headers: Record<string, string> | undefined
  let signal: AbortSignal | undefined

  if (typeof urlOrConfig === 'string') {
    // Called as (url, options)
    url = urlOrConfig
    if (options) {
      method = (options.method?.toUpperCase() as HttpMethod) || 'GET'
      signal = options.signal as AbortSignal | undefined
      
      // Parse body from options
      if (options.body) {
        if (typeof options.body === 'string') {
          try {
            body = JSON.parse(options.body)
          } catch {
            body = options.body
          }
        } else {
          body = options.body
        }
      }

      // Convert Headers to plain object
      if (options.headers) {
        headers = {}
        if (options.headers instanceof Headers) {
          options.headers.forEach((value, key) => {
            headers![key] = value
          })
        } else {
          Object.entries(options.headers).forEach(([key, value]) => {
            headers![key] = String(value)
          })
        }
      }
    }
  } else {
    // Called as ({ url, ... })
    url = urlOrConfig.url
    method = (urlOrConfig.method?.toUpperCase() as HttpMethod) || 'GET'
    body = urlOrConfig.data
    headers = urlOrConfig.headers
    signal = urlOrConfig.signal
  }

  // Handle relative URLs (common in Next.js)
  let urlObj: URL
  try {
    urlObj = new URL(url)
  } catch {
    // If URL parsing fails, it's likely a relative URL
    // Use the base API URL
    const base = process.env.NEXT_PUBLIC_SERVER_URL?.replace(/\/$/, '') || ''
    urlObj = new URL(url, base)
  }

  // Extract path and query from URL
  const path = urlObj.pathname
  const queryParams = new URLSearchParams(urlObj.search)

  // Convert URLSearchParams to query object
  const query: Record<string, string> = {}
  queryParams.forEach((value, key) => {
    query[key] = value
  })

  // Merge any additional params if config object was used
  if (typeof urlOrConfig === 'object' && 'params' in urlOrConfig && urlOrConfig.params) {
    Object.entries(urlOrConfig.params as Record<string, unknown>).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        query[key] = String(value)
      }
    })
  }

  return httpRequest<T>({
    method,
    path,
    query: Object.keys(query).length > 0 ? query : undefined,
    body,
    signal,
    headers,
  })
}



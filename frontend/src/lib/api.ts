export type ImportRowError = {
  row?: number
  message?: string
  error?: string
  [key: string]: unknown
}

export class ApiError extends Error {
  status: number
  code?: string
  fields?: Record<string, string[]>
  errors?: ImportRowError[]
  payload?: Record<string, unknown>

  constructor(
    status: number,
    message: string,
    code?: string,
    fields?: Record<string, string[]>,
    errors?: ImportRowError[],
    payload?: Record<string, unknown>,
  ) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.fields = fields
    this.errors = errors
    this.payload = payload
  }
}

let csrfToken = ''
let unauthorizedHandler: (() => void) | null = null

export function setCsrfToken(token: string) {
  csrfToken = token
}

export function setUnauthorizedHandler(handler: (() => void) | null) {
  unauthorizedHandler = handler
}

function parseError(status: number, data: unknown): ApiError {
  if (!data || typeof data !== 'object') {
    return new ApiError(status, 'No pudimos completar la solicitud. Inténtalo de nuevo.')
  }
  const body = data as Record<string, unknown>
  const fields: Record<string, string[]> = {}
  for (const [key, value] of Object.entries(body)) {
    if (key === 'detail' || key === 'code' || key === 'errors') continue
    if (Array.isArray(value) && value.every(item => typeof item === 'string')) {
      fields[key] = value as string[]
    }
  }
  const detail = typeof body.detail === 'string' ? body.detail : null
  const firstField = Object.values(fields)[0]?.[0]
  const rowErrors: ImportRowError[] | undefined = Array.isArray(body.errors)
    ? (body.errors as unknown[]).map((item, index) => {
        if (item && typeof item === 'object') {
          const entry = item as Record<string, unknown>
          const message = typeof entry.error === 'string'
            ? entry.error
            : typeof entry.message === 'string'
              ? entry.message
              : 'Fila inválida.'
          return {
            row: typeof entry.row === 'number' ? entry.row : index + 1,
            message,
          }
        }
        return { row: index + 1, message: 'Fila inválida.' }
      })
    : undefined
  const message = detail ?? firstField ?? 'Revisa los datos marcados e inténtalo de nuevo.'
  return new ApiError(
    status,
    message,
    typeof body.code === 'string' ? body.code : undefined,
    Object.keys(fields).length ? fields : undefined,
    rowErrors,
    body,
  )
}

async function requestResponse(path: string, init: RequestInit = {}): Promise<Response> {
  const method = (init.method ?? 'GET').toUpperCase()
  const headers = new Headers(init.headers)
  if (!headers.has('Accept')) headers.set('Accept', 'application/json')
  if (init.body && typeof init.body === 'string' && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }
  if (!['GET', 'HEAD', 'OPTIONS'].includes(method) && csrfToken) {
    headers.set('X-CSRFToken', csrfToken)
  }

  try {
    return await fetch(`/api/${path}`, {
      ...init,
      method,
      headers,
      credentials: 'same-origin',
    })
  } catch {
    throw new ApiError(
      0,
      'No pudimos conectar con el servicio. Revisa la conexión e inténtalo de nuevo.',
    )
  }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const response = await requestResponse(path, init)
  const data: unknown = response.status === 204 ? null : await response.json().catch(() => null)
  if (!response.ok) {
    if (response.status === 401 && path !== 'auth/login/') unauthorizedHandler?.()
    throw parseError(response.status, data)
  }
  return data as T
}

async function exportCsv(path: string, method: 'GET' | 'POST' = 'POST'): Promise<string> {
  const response = await requestResponse(path, { method, headers: { Accept: 'text/csv' } })
  if (!response.ok) {
    const data: unknown = await response.json().catch(() => null)
    if (response.status === 401) unauthorizedHandler?.()
    throw parseError(response.status, data)
  }
  return response.text()
}

async function download(path: string, filename: string): Promise<void> {
  const response = await requestResponse(path, { headers: { Accept: '*/*' } })
  if (!response.ok) {
    const data: unknown = await response.json().catch(() => null)
    if (response.status === 401) unauthorizedHandler?.()
    throw parseError(response.status, data)
  }
  const disposition = response.headers.get('Content-Disposition') ?? ''
  const utf8Name = /filename\*=UTF-8''([^;]+)/i.exec(disposition)
  const plainName = /filename="?([^";]+)"?/i.exec(disposition)
  const resolved = utf8Name
    ? decodeURIComponent(utf8Name[1])
    : plainName
      ? plainName[1]
      : filename
  const blob = await response.blob()
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = resolved
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  URL.revokeObjectURL(url)
}

export const api = {
  get: <T>(path: string) => request<T>(path),
  post: <T>(path: string, body: unknown) =>
    request<T>(path, { method: 'POST', body: JSON.stringify(body) }),
  patch: <T>(path: string, body: unknown) =>
    request<T>(path, { method: 'PATCH', body: JSON.stringify(body) }),
  delete: <T = null>(path: string, body?: unknown) =>
    request<T>(path, { method: 'DELETE', ...(body === undefined ? {} : { body: JSON.stringify(body) }) }),
  put: <T>(path: string, body: unknown) =>
    request<T>(path, { method: 'PUT', body: JSON.stringify(body) }),
  upload: <T>(path: string, body: FormData) => request<T>(path, { method: 'POST', body }),
  uploadPatch: <T>(path: string, body: FormData) => request<T>(path, { method: 'PATCH', body }),
  exportCsv,
  download,
}

export function listPath(path: string) {
  return path.includes('?') ? `${path}&page_size=100` : `${path}?page_size=100`
}

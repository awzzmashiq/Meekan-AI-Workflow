export class NextResponse<T = any> {
  constructor(public body?: T, public init: ResponseInit = {}) {}

  static json<T = any>(data: T, init: ResponseInit = {}): NextResponse<T> {
    return new NextResponse(data, { status: 200, ...init, headers: init.headers })
  }

  static redirect(url: string, init?: number | ResponseInit): NextResponse<void> {
    const responseInit: ResponseInit =
      typeof init === 'number' ? { status: init } : init ?? { status: 302 }
    return new NextResponse(undefined, responseInit)
  }
}

export interface NextRequest {
  method: string
  url: string
  nextUrl: URL
  headers: Headers
  json(): Promise<any>
  text(): Promise<string>
}

export type NextFetchEvent = {
  waitUntil: (promise: Promise<unknown>) => void
}

export const userAgent = () => ({
  browser: { name: 'desktop', version: '0.0.0' },
  os: { name: 'desktop', version: '0.0.0' },
  device: { model: 'desktop', vendor: 'desktop', type: 'desktop' },
})





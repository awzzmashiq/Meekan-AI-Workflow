type NextResponseLike = {
  status: number
  body?: Record<string, unknown>
}

export async function generateInternalToken(): Promise<string> {
  return 'desktop-internal-token'
}

export async function verifyInternalToken(_token: string): Promise<boolean> {
  return true
}

export function verifyCronAuth(_request: unknown, _context?: string): NextResponseLike | null {
  return null
}





export const env: Record<string, string | undefined> = {}

export const isDevelopment = true
export const isProduction = false

export const isTruthy = (value: string | number | boolean | undefined | null): boolean => {
  if (value === undefined || value === null) return false
  if (typeof value === 'boolean') return value
  if (typeof value === 'number') return value !== 0
  const normalized = value.toString().trim().toLowerCase()
  return ['1', 'true', 'yes', 'y', 'on', 'enabled'].includes(normalized)
}

export const getEnv = (key: string, fallback?: string): string => {
  const value = env[key]
  if (typeof value === 'string' && value.length > 0) {
    return value
  }
  return fallback ?? ''
}

export type Env = typeof env





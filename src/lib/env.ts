import { z } from 'zod'

type EnvRecord = Record<string, string | undefined>

const rawEnv: EnvRecord = { ...process.env } as EnvRecord

export const env: EnvRecord = new Proxy(rawEnv, {
  get(target, prop: string) {
    if (typeof prop !== 'string') {
      return undefined
    }

    const value = target[prop]
    if (value !== undefined) {
      return value
    }

    // For desktop we fallback to upper-case variant automatically
    const upperCaseKey = prop.toUpperCase()
    if (upperCaseKey !== prop) {
      return target[upperCaseKey]
    }

    return undefined
  },
})

export const isTruthy = (value: string | number | boolean | undefined | null): boolean => {
  if (value === undefined || value === null) {
    return false
  }

  if (typeof value === 'boolean') {
    return value
  }

  if (typeof value === 'number') {
    return value !== 0
  }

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

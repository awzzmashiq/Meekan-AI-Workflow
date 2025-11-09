import { env, getEnv, isTruthy } from '../env'

export const isProd = env.NODE_ENV === 'production'
export const isDev = env.NODE_ENV === 'development'
export const isTest = env.NODE_ENV === 'test'
export const isHosted = false
export const isBillingEnabled = isTruthy(env.BILLING_ENABLED)
export const isEmailVerificationEnabled = isTruthy(env.EMAIL_VERIFICATION_ENABLED)

export function getCostMultiplier(): number {
  if (!isProd) return 1
  const multiplier = env.COST_MULTIPLIER
  const parsed = Number(multiplier)
  return Number.isFinite(parsed) ? parsed : 1
}





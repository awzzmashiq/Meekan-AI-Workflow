import {
  DEFAULT_ENTERPRISE_TIER_COST_LIMIT,
  DEFAULT_FREE_CREDITS,
  DEFAULT_PRO_TIER_COST_LIMIT,
  DEFAULT_TEAM_TIER_COST_LIMIT,
} from '@/lib/billing/constants'

export function getFreeTierLimit(): number {
  return DEFAULT_FREE_CREDITS
}

export function getProTierLimit(): number {
  return DEFAULT_PRO_TIER_COST_LIMIT
}

export function getTeamTierLimitPerSeat(): number {
  return DEFAULT_TEAM_TIER_COST_LIMIT
}

export function getEnterpriseTierLimitPerSeat(): number {
  return DEFAULT_ENTERPRISE_TIER_COST_LIMIT
}

export function checkEnterprisePlan(_subscription: unknown): boolean {
  return false
}

export function checkProPlan(_subscription: unknown): boolean {
  return false
}

export function checkTeamPlan(_subscription: unknown): boolean {
  return false
}

export function getPerUserMinimumLimit(): number {
  return DEFAULT_FREE_CREDITS
}

export function canEditUsageLimit(_subscription: unknown): boolean {
  return false
}

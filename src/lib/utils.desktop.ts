import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export async function encryptSecret(secret: string): Promise<{ encrypted: string; iv: string }> {
  // Desktop renderer does not handle encryption; delegate to backend via IPC in execution steps.
  throw new Error('encryptSecret is not available in the renderer. Use desktop services via IPC.')
}

export async function decryptSecret(_encryptedValue: string): Promise<{ decrypted: string }> {
  throw new Error('decryptSecret is not available in the renderer. Use desktop services via IPC.')
}

export function convertScheduleOptionsToCron(): string {
  return '* * * * *'
}

export function getTimezoneAbbreviation(): string {
  return 'UTC'
}

export function formatDateTime(date: Date | string): string {
  const value = typeof date === 'string' ? new Date(date) : date
  return value.toISOString()
}

export function generateRequestId(): string {
  return `req_${Date.now()}`
}

export function encodeSSE<T>(input: T): T {
  return input
}

export function redactApiKeys<T>(value: T): T {
  return value
}


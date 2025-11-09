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

export { convertScheduleOptionsToCron, getTimezoneAbbreviation, formatDateTime } from './utils'


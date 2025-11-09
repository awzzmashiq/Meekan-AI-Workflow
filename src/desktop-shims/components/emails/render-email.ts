export async function renderOTPEmail(): Promise<string> {
  return 'OTP Email'
}

export async function renderPasswordResetEmail(): Promise<string> {
  return 'Password Reset Email'
}

export async function renderInvitationEmail(): Promise<string> {
  return 'Invitation Email'
}

export async function renderBatchInvitationEmail(): Promise<string> {
  return 'Batch Invitation Email'
}

export async function renderHelpConfirmationEmail(): Promise<string> {
  return 'Help Confirmation Email'
}

export async function renderEnterpriseSubscriptionEmail(): Promise<string> {
  return 'Enterprise Subscription Email'
}

export async function renderUsageThresholdEmail(): Promise<string> {
  return 'Usage Threshold Email'
}

export function getEmailSubject(_type: string): string {
  return 'Notification'
}

export async function renderPlanWelcomeEmail(): Promise<string> {
  return 'Plan Welcome Email'
}





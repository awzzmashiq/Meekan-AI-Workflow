type AuthApiResponse<T = unknown> = {
  data?: T
  error?: string
  success?: boolean
}

const createNoop = <T = unknown>(result?: T): AuthApiResponse<T> => ({
  data: result,
  success: true,
})

export const auth = {
  options: {},
  api: {
    async getSession(): Promise<AuthApiResponse<{ user?: Record<string, unknown> }>> {
      return createNoop({ user: undefined })
    },
    async signInEmail(): Promise<AuthApiResponse> {
      return createNoop()
    },
    async signUpEmail(): Promise<AuthApiResponse> {
      return createNoop()
    },
  },
}

export async function getSession(): Promise<AuthApiResponse<{ user?: Record<string, unknown> }>> {
  return auth.api.getSession()
}

export const signIn = auth.api.signInEmail
export const signUp = auth.api.signUpEmail





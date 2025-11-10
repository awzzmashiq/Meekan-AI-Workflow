export async function getSession() {
  return null
}

export async function refreshSession() {
  return null
}

export async function signOut() {
  return { success: true }
}

export function useSession() {
  return {
    data: null as any,
    status: 'unauthenticated' as const,
    update: async () => ({ data: null, status: 'unauthenticated' as const }),
  }
}

export const client: any = {
  async fetch(_input: RequestInfo | URL, _init?: RequestInit) {
    throw new Error('auth-client fetch is not available in desktop shims')
  },
  organization: {
    async get() {
      return null
    },
    async update() {
      return null
    },
    async list() {
      return { data: [] as any[], error: null } as any
    },
    async getFullOrganization() {
      return { data: null, error: null } as any
    },
    async create() {
      return { data: null, error: null } as any
    },
    async setActive() {
      return { data: null, error: null } as any
    },
    async inviteMember() {
      return { data: null, error: null } as any
    },
  },
  subscription: {
    async get() {
      return { data: null, error: null } as any
    },
    async update() {
      return { data: null, error: null } as any
    },
    async list(_params?: unknown) {
      return { data: [] as any[], error: null } as any
    },
    async upgrade() {
      return { data: null, error: null } as any
    },
  },
}


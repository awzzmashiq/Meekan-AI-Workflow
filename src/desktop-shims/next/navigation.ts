export const useRouter = () => ({
  push: (_url: string) => {},
  replace: (_url: string) => {},
  refresh: () => {},
  back: () => {},
  forward: () => {},
})

export const useParams = <T extends Record<string, string | string[]>>() => ({} as T)

export const usePathname = () => '/'

export const useSearchParams = () => ({
  get: (_key: string) => null,
  getAll: (_key: string) => [],
  entries: () => [].values(),
  toString: () => '',
})

export const redirect = (url: string) => {
  console.warn(`redirect(${url}) called from desktop shim; no action taken.`)
  throw new Error('redirect not supported in desktop mode')
}

export const notFound = () => {
  throw new Error('notFound called in desktop mode')
}





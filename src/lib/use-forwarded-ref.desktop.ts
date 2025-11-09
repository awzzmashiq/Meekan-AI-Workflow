import { type MutableRefObject, useEffect, useRef } from 'react'

export function useForwardedRef<T>(forwardedRef: React.ForwardedRef<T>): MutableRefObject<T | null> {
  const innerRef = useRef<T | null>(null)

  useEffect(() => {
    if (!forwardedRef) return

    if (typeof forwardedRef === 'function') {
      forwardedRef(innerRef.current)
    } else {
      forwardedRef.current = innerRef.current
    }
  }, [forwardedRef])

  return innerRef
}


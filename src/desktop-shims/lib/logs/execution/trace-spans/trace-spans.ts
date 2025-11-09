import type { ExecutionResult } from '@/executor/types'
import type { TraceSpan } from '@/lib/logs/types'

export function buildTraceSpans(_result: ExecutionResult): {
  traceSpans: TraceSpan[]
  totalDuration: number
} {
  return { traceSpans: [], totalDuration: 0 }
}

export function stripCustomToolPrefix(name: string): string {
  return name
}





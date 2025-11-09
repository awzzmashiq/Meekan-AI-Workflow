/**
 * Execution Status Component
 * Shows current execution progress and state
 */

import type { FC } from 'react'

interface ExecutionStatusProps {
  status: 'idle' | 'running' | 'success' | 'error'
  message?: string
}

const getStatusColor = (status: ExecutionStatusProps['status']): string => {
  switch (status) {
    case 'running':
      return '#38bdf8'
    case 'success':
      return '#22c55e'
    case 'error':
      return '#ef4444'
    default:
      return 'rgba(255,255,255,0.5)'
  }
}

export const ExecutionStatus: FC<ExecutionStatusProps> = ({ status, message }) => (
  <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
    <span
      style={{
        width: 8,
        height: 8,
        borderRadius: '50%',
        backgroundColor: getStatusColor(status),
        display: 'inline-block',
      }}
    />
    <span style={{ fontSize: 12, opacity: 0.8 }}>{message ?? `Status: ${status}`}</span>
  </div>
)

export default ExecutionStatus










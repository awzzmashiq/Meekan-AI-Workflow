import type { FC } from 'react'

interface ControlBarProps {
  workflowName?: string
  onRun?: () => void
  onSave?: () => void
  isRunning?: boolean
}

export const ControlBar: FC<ControlBarProps> = ({
  workflowName,
  onRun,
  onSave,
  isRunning = false,
}) => {
  return (
    <header
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '16px 24px',
        borderBottom: '1px solid rgba(148,163,184,0.12)',
        background: 'linear-gradient(180deg, rgba(15,23,42,0.92), rgba(15,23,42,0.85))',
      }}
    >
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        <span style={{ fontSize: 13, opacity: 0.6 }}>Workflow</span>
        <h1 style={{ margin: 0, fontSize: 22, letterSpacing: 0.4 }}>{workflowName || 'Untitled Workflow'}</h1>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <button
          type="button"
          onClick={onSave}
          style={{
            padding: '8px 14px',
            fontSize: 13,
            fontWeight: 600,
            color: '#e2e8f0',
            background: 'rgba(51,65,85,0.65)',
            border: '1px solid rgba(148,163,184,0.24)',
            borderRadius: 8,
            cursor: 'pointer',
          }}
        >
          Save
        </button>
        <button
          type="button"
          onClick={onRun}
          disabled={isRunning}
          style={{
            padding: '8px 18px',
            fontSize: 13,
            fontWeight: 600,
            color: isRunning ? 'rgba(226,232,240,0.6)' : '#0f172a',
            background: isRunning
              ? 'rgba(99,102,241,0.4)'
              : 'linear-gradient(90deg, rgba(129,140,248,1), rgba(96,165,250,1))',
            border: 'none',
            borderRadius: 10,
            cursor: isRunning ? 'default' : 'pointer',
            boxShadow: isRunning ? 'none' : '0 10px 32px rgba(99,102,241,0.3)',
            transition: 'transform 120ms ease, box-shadow 120ms ease',
          }}
        >
          {isRunning ? 'Running...' : 'Run Workflow'}
        </button>
      </div>
    </header>
  )
}

export default ControlBar




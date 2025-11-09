/**
 * Console Component
 * Displays execution logs and block execution results
 * Adapted from Sim AI's Console component
 */

import React, { useMemo, useEffect, useRef } from 'react'
import { useConsoleStore } from '@/stores/panel/console/store'
import { createLogger } from '@/utils/logger'
import type { ConsoleEntry } from '@/stores/panel/console/types'

const logger = createLogger('Console')

interface ConsoleProps {
  workflowId?: string | null
  panelWidth?: number
}

export function Console({ workflowId, panelWidth = 400 }: ConsoleProps) {
  const entries = useConsoleStore((state) => state.entries)
  const clearConsole = useConsoleStore((state) => state.clearConsole)
  const exportConsoleCSV = useConsoleStore((state) => state.exportConsoleCSV)
  const scrollRef = useRef<HTMLDivElement>(null)

  const filteredEntries = useMemo(() => {
    if (!workflowId) {
      return []
    }
    return entries.filter((entry) => entry.workflowId === workflowId)
  }, [entries, workflowId])

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [filteredEntries])

  if (!workflowId) {
    return (
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          height: '100%',
          color: '#6b7280',
          fontSize: '14px',
        }}
      >
        No workflow selected
      </div>
    )
  }

  return (
    <div
      style={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        width: panelWidth,
      }}
    >
      <div
        style={{
          padding: '12px 16px',
          borderBottom: '1px solid #e5e7eb',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          backgroundColor: '#f9fafb',
        }}
      >
        <h3 style={{ margin: 0, fontSize: '14px', fontWeight: '600' }}>Execution Console</h3>
        <div style={{ display: 'flex', gap: 8 }}>
          <button
            onClick={() => exportConsoleCSV(workflowId)}
            style={{
              padding: '4px 8px',
              fontSize: '12px',
              color: '#6b7280',
              backgroundColor: 'transparent',
              border: '1px solid #e5e7eb',
              borderRadius: '4px',
              cursor: 'pointer',
            }}
          >
            Export CSV
          </button>
          <button
            onClick={() => {
              clearConsole(workflowId)
              logger.info('Console cleared', { workflowId })
            }}
            style={{
              padding: '4px 8px',
              fontSize: '12px',
              color: '#6b7280',
              backgroundColor: 'transparent',
              border: '1px solid #e5e7eb',
              borderRadius: '4px',
              cursor: 'pointer',
            }}
          >
            Clear
          </button>
        </div>
      </div>

      <div
        ref={scrollRef}
        style={{
          flex: 1,
          overflowY: 'auto',
          padding: '12px',
        }}
      >
        {filteredEntries.length === 0 ? (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              height: '100%',
              color: '#9ca3af',
              fontSize: '13px',
            }}
          >
            No execution logs yet. Run a workflow to see logs here.
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {filteredEntries.map((entry) => (
              <ConsoleEntryCard key={entry.id} entry={entry} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

interface ConsoleEntryProps {
  entry: ConsoleEntry
}

function ConsoleEntryCard({ entry }: ConsoleEntryProps) {
  const [expanded, setExpanded] = React.useState(false)

  const statusColor = entry.success ? '#10b981' : '#ef4444'
  const statusIcon = entry.success ? '✓' : '✗'

  return (
    <div
      style={{
        border: '1px solid #e5e7eb',
        borderRadius: '6px',
        backgroundColor: '#ffffff',
        overflow: 'hidden',
      }}
    >
      <div
        onClick={() => setExpanded((current) => !current)}
        style={{
          padding: '10px 12px',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          backgroundColor: expanded ? '#f9fafb' : 'transparent',
        }}
      >
        <span style={{ color: statusColor, fontWeight: 600 }}>{statusIcon}</span>
        <div style={{ flex: 1, display: 'grid', gap: 2 }}>
          <strong style={{ fontSize: 13 }}>{entry.blockName ?? entry.blockId}</strong>
          <span style={{ fontSize: 11, color: '#6b7280' }}>{entry.timestamp}</span>
        </div>
        <span style={{ fontSize: 11, color: '#6b7280' }}>{expanded ? 'Hide' : 'Show'}</span>
      </div>

      {expanded && (
        <div style={{ padding: '12px', backgroundColor: '#f9fafb', display: 'grid', gap: 8 }}>
          {entry.error && (
            <div style={{ color: '#ef4444', fontSize: 12 }}>Error: {entry.error}</div>
          )}
          {entry.warning && (
            <div style={{ color: '#f59e0b', fontSize: 12 }}>Warning: {entry.warning}</div>
          )}
          {entry.output && (
            <pre
              style={{
                backgroundColor: '#1f2937',
                color: '#f9fafb',
                padding: '10px',
                borderRadius: '4px',
                fontSize: '12px',
                margin: 0,
                overflowX: 'auto',
              }}
            >
              {JSON.stringify(entry.output, null, 2)}
            </pre>
          )}
          {entry.input && (
            <div style={{ fontSize: 12, color: '#374151' }}>
              <strong>Input:</strong>
              <pre
                style={{
                  backgroundColor: '#111827',
                  color: '#f9fafb',
                  padding: '10px',
                  borderRadius: '4px',
                  fontSize: '12px',
                  margin: '8px 0 0 0',
                  overflowX: 'auto',
                }}
              >
                {JSON.stringify(entry.input, null, 2)}
              </pre>
            </div>
          )}
        </div>
      )}
    </div>
  )
}







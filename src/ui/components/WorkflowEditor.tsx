import { memo, useMemo } from 'react'
import type { ReactNode } from 'react'

import type { SerializedBlock, SerializedWorkflow } from '@/serializer/types'

interface WorkflowEditorProps {
  workflow: SerializedWorkflow | null
  selectedBlockId?: string | null
  onSave?: (workflow: SerializedWorkflow) => void
}

const Section = ({ title, children }: { title: string; children: ReactNode }) => (
  <div
    style={{
      borderRadius: 14,
      border: '1px solid rgba(148,163,184,0.12)',
      backgroundColor: 'rgba(15,23,42,0.55)',
      padding: '16px 18px',
      display: 'grid',
      gap: 10,
    }}
  >
    <h3 style={{ margin: 0, fontSize: 14, fontWeight: 600, letterSpacing: 0.3 }}>{title}</h3>
    {children}
  </div>
)

const KeyValue = ({ label, value }: { label: string; value: React.ReactNode }) => (
  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
    <span style={{ opacity: 0.65 }}>{label}</span>
    <span style={{ fontWeight: 600, textAlign: 'right', maxWidth: '65%' }}>{value}</span>
  </div>
)

export const WorkflowEditor = memo<WorkflowEditorProps>(({ workflow, selectedBlockId, onSave }) => {
  const selectedBlock = useMemo<SerializedBlock | null>(() => {
    if (!workflow) return null
    if (selectedBlockId) {
      return workflow.blocks.find((block) => block.id === selectedBlockId) ?? null
    }
    return workflow.blocks[0] ?? null
  }, [workflow, selectedBlockId])

  if (!workflow) {
    return (
      <div
        style={{
          borderRadius: 16,
          border: '1px dashed rgba(148,163,184,0.24)',
          padding: 24,
          textAlign: 'center',
          color: 'rgba(148,163,184,0.75)',
          fontSize: 13,
        }}
      >
        Select a workflow to inspect its configuration.
      </div>
    )
  }

  return (
    <div
      style={{
        display: 'grid',
        gap: 16,
        fontFamily: 'Inter, system-ui, sans-serif',
        color: 'rgba(226,232,240,0.95)',
      }}
    >
      <Section title="Workflow Overview">
        <KeyValue label="Workflow Name" value={selectedBlock?.metadata?.name ?? 'Untitled'} />
        <KeyValue label="Workflow ID" value={workflow.id ?? '--'} />
        <KeyValue label="Blocks" value={workflow.blocks.length} />
        <KeyValue label="Connections" value={workflow.connections.length} />
      </Section>

      {selectedBlock && (
        <Section title="Selected Block">
          <KeyValue label="Block Name" value={selectedBlock.metadata?.name ?? selectedBlock.id} />
          <KeyValue label="Type" value={selectedBlock.metadata?.id ?? '--'} />
          <KeyValue label="Tool" value={selectedBlock.config.tool || '--'} />
          <KeyValue
            label="Enabled"
            value={selectedBlock.enabled ? 'Yes' : 'No'}
          />
          <div style={{ fontSize: 12, lineHeight: 1.6, opacity: 0.85 }}>
            {selectedBlock.metadata?.description ?? 'No description provided.'}
          </div>
        </Section>
      )}

      {selectedBlock && (
        <Section title="Parameters">
          {Object.entries(selectedBlock.config.params ?? {}).length === 0 && (
            <div style={{ fontSize: 12, opacity: 0.6 }}>No parameters configured yet.</div>
          )}
          {Object.entries(selectedBlock.config.params ?? {}).map(([key, value]) => (
            <KeyValue key={key} label={key} value={JSON.stringify(value)} />
          ))}
        </Section>
      )}

      {selectedBlock && (
        <Section title="Inputs & Outputs">
          <div style={{ display: 'grid', gap: 10 }}>
            <div>
              <div style={{ fontSize: 11, textTransform: 'uppercase', opacity: 0.6, letterSpacing: 1 }}>
                Inputs
              </div>
              <div style={{ marginTop: 6, display: 'grid', gap: 6 }}>
                {Object.entries(selectedBlock.inputs ?? {}).map(([inputKey, inputValue]) => (
                  <KeyValue key={inputKey} label={inputKey} value={String(inputValue)} />
                ))}
                {Object.keys(selectedBlock.inputs ?? {}).length === 0 && (
                  <div style={{ fontSize: 12, opacity: 0.55 }}>No inputs defined.</div>
                )}
              </div>
            </div>

            <div>
              <div style={{ fontSize: 11, textTransform: 'uppercase', opacity: 0.6, letterSpacing: 1 }}>
                Outputs
              </div>
              <div style={{ marginTop: 6, display: 'grid', gap: 6 }}>
                {Object.entries(selectedBlock.outputs ?? {}).map(([outputKey, outputValue]) => (
                  <KeyValue
                    key={outputKey}
                    label={outputKey}
                    value={
                      typeof outputValue === 'string'
                        ? outputValue
                        : JSON.stringify(outputValue)
                    }
                  />
                ))}
                {Object.keys(selectedBlock.outputs ?? {}).length === 0 && (
                  <div style={{ fontSize: 12, opacity: 0.55 }}>No outputs defined.</div>
                )}
              </div>
            </div>
          </div>
        </Section>
      )}

      {onSave && (
        <button
          type="button"
          onClick={() => onSave(workflow)}
          style={{
            marginTop: 4,
            alignSelf: 'flex-start',
            padding: '10px 18px',
            borderRadius: 10,
            border: 'none',
            cursor: 'pointer',
            background: 'linear-gradient(135deg, rgba(124,58,237,0.95), rgba(59,130,246,0.9))',
            color: 'white',
            fontWeight: 600,
            letterSpacing: 0.3,
            boxShadow: '0 12px 28px rgba(59,130,246,0.35)',
          }}
        >
          Save Workflow
        </button>
      )}
    </div>
  )
})

WorkflowEditor.displayName = 'WorkflowEditor'

export default WorkflowEditor















import type { FC } from 'react'
import type { NodeProps } from 'reactflow'
import { Handle, Position } from 'reactflow'

import type { SerializedBlock } from '@/serializer/types'
import type { NodeStatus } from '@/ui/desktop/types'

export interface WorkflowBlockNodeData {
  block: SerializedBlock
  status?: NodeStatus
  isSelected?: boolean
}

const STATUS_COLORS: Record<NodeStatus, string> = {
  idle: 'rgba(148, 163, 184, 0.12)',
  running: 'rgba(59, 130, 246, 0.65)',
  success: 'rgba(16, 185, 129, 0.65)',
  error: 'rgba(239, 68, 68, 0.8)',
}

export const WorkflowBlockNode: FC<NodeProps<WorkflowBlockNodeData>> = ({ data, selected }) => {
  const block = data.block
  const status = data.status ?? 'idle'

  return (
    <div
      style={{
        minWidth: 220,
        maxWidth: 280,
        borderRadius: 14,
        border:
          selected || status !== 'idle'
            ? `1.5px solid ${STATUS_COLORS[status]}`
            : '1px solid rgba(255,255,255,0.08)',
        background:
          block.metadata?.color ??
          'linear-gradient(160deg, rgba(17,28,52,0.95) 0%, rgba(17,24,39,0.9) 100%)',
        padding: '14px 16px',
        boxShadow: selected
          ? '0 12px 36px rgba(148, 163, 184, 0.25)'
          : status !== 'idle'
            ? `0 10px 28px ${STATUS_COLORS[status].replace('0.65', '0.25')}`
          : '0 10px 30px rgba(15, 23, 42, 0.4)',
        transition: 'border 120ms ease, box-shadow 120ms ease, transform 120ms ease',
        color: 'white',
        fontFamily: 'Inter, system-ui, sans-serif',
      }}
    >
      <Handle
        type="target"
        position={Position.Left}
        style={{ width: 10, height: 10, background: '#38bdf8', border: 'none' }}
      />
      <Handle
        type="source"
        position={Position.Right}
        style={{ width: 10, height: 10, background: '#a855f7', border: 'none' }}
      />

      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
        <div
          aria-hidden
          style={{
            width: 36,
            height: 36,
            borderRadius: '50%',
            background:
              block.metadata?.color ??
              'linear-gradient(145deg, rgba(59,130,246,0.4), rgba(129,140,248,0.4))',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'rgba(255,255,255,0.9)',
            fontWeight: 600,
            textTransform: 'uppercase',
            fontSize: 13,
          }}
        >
          {(block.metadata?.icon ??
            block.metadata?.name ??
            block.id ??
            '?')
            .toString()
            .replace(/\s+/g, '')
            .slice(0, 2)}
        </div>
        <div>
          <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 2 }}>
            {block.metadata?.name ?? 'Untitled block'}
          </div>
          <div style={{ fontSize: 12, opacity: 0.7 }}>
            {block.metadata?.description ?? block.metadata?.category ?? block.metadata?.id ?? ''}
          </div>
        </div>
        {status !== 'idle' && (
          <span
            style={{
              marginLeft: 'auto',
              fontSize: 11,
              fontWeight: 600,
              textTransform: 'uppercase',
              color: '#e2e8f0',
              letterSpacing: 0.8,
            }}
          >
            {status}
          </span>
        )}
      </div>

      <div
        style={{
          fontSize: 12,
          opacity: 0.8,
          borderRadius: 10,
          backgroundColor: 'rgba(15,23,42,0.5)',
          padding: '10px 12px',
          lineHeight: 1.45,
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
          <span style={{ opacity: 0.7 }}>Tool</span>
          <span style={{ fontWeight: 600 }}>{block.config.tool || '--'}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span style={{ opacity: 0.7 }}>Outputs</span>
          <span style={{ fontWeight: 500 }}>{Object.keys(block.outputs ?? {}).length}</span>
        </div>
      </div>
    </div>
  )
}

export default WorkflowBlockNode

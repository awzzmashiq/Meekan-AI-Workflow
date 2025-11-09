/**
 * Context Attachments Component
 * Allows users to attach workflows, blocks, logs, etc. to messages
 * Adapted from Sim AI's context attachment UI
 */

import type { FC } from 'react'

export interface ContextAttachment {
  id: string
  label: string
  kind: string
}

interface ContextAttachmentsProps {
  items?: ContextAttachment[]
}

export const ContextAttachments: FC<ContextAttachmentsProps> = ({ items = [] }) => (
  <div style={{ display: 'grid', gap: 8 }}>
    {items.length === 0 && <p style={{ margin: 0, fontSize: 12, opacity: 0.6 }}>No attachments.</p>}
    {items.map((item) => (
      <div
        key={item.id}
        style={{
          padding: 8,
          borderRadius: 8,
          backgroundColor: '#172033',
          border: '1px solid rgba(255,255,255,0.08)',
        }}
      >
        <strong style={{ display: 'block', fontSize: 12 }}>{item.label}</strong>
        <span style={{ fontSize: 10, opacity: 0.6 }}>{item.kind}</span>
      </div>
    ))}
  </div>
)

export default ContextAttachments










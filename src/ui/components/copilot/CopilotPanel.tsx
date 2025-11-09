/**
 * Copilot Panel Component
 * Main container for the copilot chat interface
 * Adapted from Sim AI's copilot component
 */

import type { FC } from 'react'
import { useState } from 'react'

interface CopilotPanelProps {
  onSendMessage?: (message: string) => Promise<void> | void
}

export const CopilotPanel: FC<CopilotPanelProps> = ({ onSendMessage }) => {
  const [message, setMessage] = useState('')
  const [isSending, setIsSending] = useState(false)

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!message.trim() || isSending) return

    try {
      setIsSending(true)
      await onSendMessage?.(message.trim())
      setMessage('')
    } finally {
      setIsSending(false)
    }
  }

  return (
    <div
      style={{
        display: 'grid',
        gap: 16,
        padding: 16,
        borderRadius: 12,
        border: '1px solid rgba(255,255,255,0.08)',
        backgroundColor: '#111c34',
      }}
    >
      <header>
        <h3 style={{ margin: 0, fontSize: 16 }}>Copilot</h3>
        <p style={{ margin: '4px 0 0', fontSize: 12, opacity: 0.6 }}>
          Ask questions about your workflow or request actions.
        </p>
      </header>

      <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 12 }}>
        <textarea
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          rows={4}
          placeholder="Type a message..."
          style={{
            resize: 'vertical',
            borderRadius: 8,
            padding: 12,
            border: '1px solid rgba(255,255,255,0.08)',
          }}
        />

        <button
          type="submit"
          disabled={isSending}
          style={{
            padding: '10px 16px',
            borderRadius: 8,
            border: 'none',
            backgroundColor: '#701ffc',
            color: 'white',
            cursor: isSending ? 'not-allowed' : 'pointer',
            opacity: isSending ? 0.6 : 1,
          }}
        >
          {isSending ? 'Sending...' : 'Send'}
        </button>
      </form>
    </div>
  )
}

export default CopilotPanel







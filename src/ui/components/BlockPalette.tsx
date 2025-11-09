import type { FC } from 'react'

const paletteSections: Array<{
  title: string
  description: string
  items: Array<{ name: string; accent: string }>
}> = [
  {
    title: 'Triggers',
    description: 'Kick off a workflow from an external event or schedule.',
    items: [
      { name: 'Chat Trigger', accent: 'rgba(96, 165, 250, 0.35)' },
      { name: 'Webhook Trigger', accent: 'rgba(56, 189, 248, 0.35)' },
      { name: 'Schedule', accent: 'rgba(167, 139, 250, 0.35)' },
    ],
  },
  {
    title: 'Automation',
    description: 'Core automation blocks that call APIs and services.',
    items: [
      { name: 'Google Docs', accent: 'rgba(251, 191, 36, 0.35)' },
      { name: 'Slack', accent: 'rgba(34, 211, 238, 0.35)' },
      { name: 'Jira', accent: 'rgba(244, 114, 182, 0.35)' },
    ],
  },
  {
    title: 'Logic',
    description: 'Branch, loop, and orchestrate complex workflows.',
    items: [
      { name: 'If / Else', accent: 'rgba(129, 140, 248, 0.35)' },
      { name: 'Router', accent: 'rgba(248, 113, 113, 0.35)' },
      { name: 'Parallel', accent: 'rgba(134, 239, 172, 0.35)' },
    ],
  },
]

export const BlockPalette: FC = () => (
  <div
    style={{
      display: 'grid',
      gap: 18,
      padding: 20,
      fontFamily: 'Inter, system-ui, sans-serif',
      color: 'rgba(226,232,240,0.92)',
    }}
  >
    <header>
      <h3 style={{ margin: 0, fontSize: 16, fontWeight: 600, letterSpacing: 0.3 }}>Block Palette</h3>
      <p style={{ marginTop: 6, fontSize: 12, opacity: 0.65 }}>
        Drag blocks into the canvas to extend your workflow. Each block configures tools, data, and logic
        exactly like Sim AI.
      </p>
    </header>

    {paletteSections.map((section) => (
      <section
        key={section.title}
        style={{
          padding: '14px 16px',
          borderRadius: 14,
          border: '1px solid rgba(148,163,184,0.12)',
          backgroundColor: 'rgba(15,23,42,0.55)',
          display: 'grid',
          gap: 12,
        }}
      >
        <div>
          <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 4 }}>{section.title}</div>
          <div style={{ fontSize: 11, opacity: 0.6 }}>{section.description}</div>
        </div>

        <div style={{ display: 'grid', gap: 8 }}>
          {section.items.map((item) => (
            <button
              key={item.name}
              type="button"
              style={{
                textAlign: 'left',
                padding: '9px 10px',
                borderRadius: 10,
                border: '1px solid rgba(148,163,184,0.08)',
                background:
                  'linear-gradient(135deg, rgba(15,23,42,0.85), rgba(15,23,42,0.6))',
                color: 'inherit',
                fontSize: 12,
                fontWeight: 500,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 10,
                cursor: 'pointer',
                transition: 'transform 120ms ease, border 120ms ease',
              }}
              onClick={() => {
                // Placeholder: future drag interaction
              }}
            >
              <span>{item.name}</span>
              <span
                aria-hidden
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  backgroundColor: item.accent,
                  boxShadow: `0 0 8px ${item.accent}`,
                }}
              />
            </button>
          ))}
        </div>
      </section>
    ))}
  </div>
)

export default BlockPalette





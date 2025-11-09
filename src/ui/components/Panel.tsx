import type { FC, ReactNode } from 'react'

interface PanelProps {
  title: string
  children?: ReactNode
}

export const Panel: FC<PanelProps> = ({ title, children }) => (
  <div
    style={{
      borderRadius: 12,
      border: '1px solid rgba(255,255,255,0.08)',
      backgroundColor: '#111c34',
      padding: 16,
    }}
  >
    <h3 style={{ margin: 0, fontSize: 14, fontWeight: 600 }}>{title}</h3>
    <div style={{ marginTop: 12 }}>{children}</div>
  </div>
)

export default Panel










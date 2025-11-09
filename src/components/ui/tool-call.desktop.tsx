type ToolStatus = 'pending' | 'running' | 'completed' | 'failed'

interface ToolCallProps {
  name?: string
  status?: ToolStatus
  summary?: string
}

function ToolCallCard({ name = 'Tool', status = 'pending', summary }: ToolCallProps) {
  const statusLabel =
    status === 'completed' ? 'Completed' : status === 'failed' ? 'Failed' : status === 'running' ? 'Running' : 'Pending'

  return (
    <div className='space-y-1 rounded border border-border bg-muted/40 px-3 py-2 text-xs text-muted-foreground'>
      <div className='font-medium text-foreground'>{name}</div>
      <div>Status: {statusLabel}</div>
      {summary ? <p className='text-muted-foreground/80'>{summary}</p> : null}
    </div>
  )
}

export function ToolCall(props: ToolCallProps) {
  return <ToolCallCard {...props} />
}

export function ToolCallExecution(props: ToolCallProps) {
  return <ToolCallCard {...props} />
}

export function ToolCallCompletion(props: ToolCallProps) {
  return <ToolCallCard {...props} status={props.status ?? 'completed'} />
}

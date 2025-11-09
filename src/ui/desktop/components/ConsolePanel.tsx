interface ConsolePanelProps {
  logs: string[]
  isRunning: boolean
  onSelect: () => void
  active: boolean
}

export function ConsolePanel({ logs, isRunning, onSelect, active }: ConsolePanelProps) {
  return (
    <div className='border-t border-slate-800 bg-slate-950/80'>
      <div className='flex items-center justify-between px-4 py-2'>
        <button
          type='button'
          onClick={onSelect}
          className={`text-sm font-medium ${active ? 'text-slate-100' : 'text-slate-500'}`}
        >
          Console
        </button>
        {isRunning ? (
          <span className='flex items-center gap-2 text-xs text-blue-400'>
            <span className='h-2 w-2 animate-ping rounded-full bg-blue-400' /> Running
          </span>
        ) : (
          <span className='text-xs text-slate-500'>Idle</span>
        )}
      </div>

      <div className='max-h-40 min-h-[120px] overflow-y-auto border-t border-slate-800 bg-slate-950/70 px-4 py-3 text-xs text-slate-300'>
        {logs.length === 0 ? (
          <p className='text-slate-500'>No execution output yet. Run the workflow to see activity.</p>
        ) : (
          <ul className='space-y-1'>
            {logs.map((line, index) => (
              <li key={`${line}-${index}`} className='font-mono text-[11px] leading-relaxed text-slate-300'>
                {line}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}





import { Play, RotateCcw, Wand2 } from 'lucide-react'

interface ControlBarProps {
  isRunning: boolean
  onRun: () => void
  onReset: () => void
  blockCount: number
}

export function ControlBar({ isRunning, onRun, onReset, blockCount }: ControlBarProps) {
  return (
    <div className='flex items-center justify-between border-b border-slate-800 bg-slate-950/80 px-4 py-3 backdrop-blur'>
      <div>
        <h1 className='flex items-center gap-2 text-lg font-semibold text-slate-100'>
          <Wand2 className='h-5 w-5 text-blue-400' />
          Meekan Desktop Workflow
        </h1>
        <p className='text-xs text-slate-500'>Blocks in canvas: {blockCount}</p>
      </div>

      <div className='flex items-center gap-2'>
        <button
          type='button'
          onClick={onRun}
          disabled={isRunning}
          className='flex items-center gap-2 rounded-full bg-blue-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-400 disabled:cursor-not-allowed disabled:bg-blue-500/60'
        >
          <Play className='h-4 w-4' /> Run
        </button>
        <button
          type='button'
          onClick={onReset}
          className='flex items-center gap-2 rounded-full border border-slate-700 px-4 py-2 text-sm text-slate-200 transition hover:border-slate-600 hover:bg-slate-900'
        >
          <RotateCcw className='h-4 w-4' /> Reset
        </button>
      </div>
    </div>
  )
}





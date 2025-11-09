interface TagDropdownProps {
  visible: boolean
  onSelect: (newValue: string) => void
  className?: string
  inputValue: string
  onClose?: () => void
}

export const checkTagTrigger = (text: string, cursorPosition: number): { show: boolean } => {
  return { show: cursorPosition > 0 && text.slice(0, cursorPosition).includes('<') }
}

export function TagDropdown({ visible, onSelect, className, inputValue, onClose }: TagDropdownProps) {
  if (!visible) return null

  return (
    <div
      className={className}
      role='listbox'
      aria-label='Tag suggestions'
      onMouseDown={(event) => {
        event.preventDefault()
        onSelect(inputValue)
        onClose?.()
      }}
    >
      <div className='cursor-pointer px-3 py-2 text-sm text-muted-foreground'>
        Insert reference
      </div>
    </div>
  )
}





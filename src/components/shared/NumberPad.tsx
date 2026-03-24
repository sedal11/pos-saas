import { cn } from '@/lib/utils'
import { Delete } from 'lucide-react'

interface NumberPadProps {
  readonly value: string
  readonly onChange: (value: string) => void
  readonly onConfirm?: () => void
  readonly maxLength?: number
  readonly className?: string
}

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '00', '0', 'DEL']

export function NumberPad({ value, onChange, onConfirm, maxLength = 11, className }: NumberPadProps) {
  function handleKey(key: string) {
    if (key === 'DEL') {
      onChange(value.slice(0, -1))
    } else {
      const next = value + key
      if (next.length <= maxLength) {
        onChange(next)
      }
    }
  }

  return (
    <div className={cn('grid grid-cols-3 gap-2', className)}>
      {KEYS.map((key) => (
        <button
          key={key}
          type="button"
          onClick={() => handleKey(key)}
          className={cn(
            'flex h-14 items-center justify-center rounded-xl text-xl font-semibold transition-colors active:scale-95',
            key === 'DEL'
              ? 'bg-slate-200 text-slate-600 active:bg-slate-300'
              : 'bg-white text-slate-900 shadow-sm border border-slate-200 active:bg-slate-100',
          )}
        >
          {key === 'DEL' ? <Delete className="h-6 w-6" /> : key}
        </button>
      ))}
      {onConfirm && (
        <button
          type="button"
          onClick={onConfirm}
          className="col-span-3 flex h-14 items-center justify-center rounded-xl bg-primary text-lg font-bold text-primary-foreground transition-colors active:bg-primary/90"
        >
          확인
        </button>
      )}
    </div>
  )
}

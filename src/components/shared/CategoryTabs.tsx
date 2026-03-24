import type { SVGProps, ReactElement } from 'react'
import { cn } from '@/lib/utils'

type IconComponent = (props: SVGProps<SVGSVGElement>) => ReactElement

interface CategoryTabsProps {
  readonly groups: readonly string[]
  readonly activeGroup: string
  readonly onSelect: (group: string) => void
  readonly getIcon?: (group: string) => IconComponent | null
  readonly className?: string
}

export function CategoryTabs({ groups, activeGroup, onSelect, getIcon, className }: CategoryTabsProps) {
  return (
    <div className={cn('flex gap-2 overflow-x-auto pb-2 scrollbar-hide', className)}>
      {groups.map((group) => {
        const Icon = getIcon?.(group) ?? null
        const isActive = activeGroup === group
        return (
          <button
            key={group}
            type="button"
            onClick={() => onSelect(group)}
            className={cn(
              'flex shrink-0 items-center gap-1.5 rounded-full px-5 py-2.5 text-sm font-semibold transition-colors active:scale-95',
              isActive
                ? 'bg-primary text-primary-foreground shadow'
                : 'bg-white text-slate-600 border border-slate-200 active:bg-slate-100',
            )}
          >
            {Icon ? (
              <Icon width={16} height={16} className={isActive ? 'text-primary-foreground' : 'text-slate-400'} />
            ) : null}
            {group}
          </button>
        )
      })}
    </div>
  )
}

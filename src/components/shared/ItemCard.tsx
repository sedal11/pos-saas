import type { SVGProps, ReactElement } from 'react'
import { cn, formatPriceShort } from '@/lib/utils'

type IconComponent = (props: SVGProps<SVGSVGElement>) => ReactElement

interface ItemCardProps {
  readonly name: string
  readonly price: number
  readonly onTap: () => void
  readonly icon?: IconComponent | null
  readonly className?: string
}

export function ItemCard({ name, price, onTap, icon: Icon, className }: ItemCardProps) {
  return (
    <button
      type="button"
      onClick={onTap}
      className={cn(
        'flex min-h-[80px] flex-col items-center justify-center rounded-2xl border-2 border-slate-200 bg-white p-3 text-center shadow-sm transition-all',
        'hover:border-primary-500 hover:shadow-md active:scale-95 active:bg-primary-50',
        className,
      )}
    >
      {Icon ? (
        <Icon className="mb-1 text-primary" width={28} height={28} />
      ) : null}
      <span className="text-base font-bold text-slate-800">{name}</span>
      <span className="mt-1 text-sm text-slate-500">{formatPriceShort(price)}</span>
    </button>
  )
}

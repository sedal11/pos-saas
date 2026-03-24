import { Minus, Plus, Trash2 } from 'lucide-react'
import { useCart } from '@/contexts/CartContext'
import { formatPriceShort } from '@/lib/utils'
import { Button } from '@/components/ui'

interface OrderSummaryPanelProps {
  readonly onSubmit: () => void
  readonly isSubmitting?: boolean
}

export function OrderSummaryPanel({ onSubmit, isSubmitting }: OrderSummaryPanelProps) {
  const { state, totalPrice, finalPrice, itemCount, updateQuantity, removeItem } = useCart()

  return (
    <div className="flex h-full flex-col bg-white">
      {/* Header */}
      <div className="border-b border-slate-200 px-4 py-3">
        <h2 className="text-lg font-bold text-slate-900">
          주문 내역 <span className="text-primary">({itemCount})</span>
        </h2>
        {state.customer && (
          <p className="mt-1 text-sm text-slate-500">
            {state.customer.name} · {state.customer.phone}
          </p>
        )}
      </div>

      {/* Item list */}
      <div className="flex-1 overflow-y-auto px-4 py-2">
        {state.items.length === 0 ? (
          <div className="flex h-full items-center justify-center">
            <p className="text-sm text-slate-400">품목을 선택해주세요</p>
          </div>
        ) : (
          <div className="space-y-2">
            {state.items.map((item) => (
              <div
                key={item.id}
                className="flex items-center gap-3 rounded-xl bg-slate-50 p-3"
              >
                <div className="flex-1 min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-900">
                    {item.itemName}
                  </p>
                  <p className="text-sm text-slate-500">
                    {formatPriceShort(item.unitPrice)}
                  </p>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => updateQuantity(item.id, item.quantity - 1)}
                    className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-200 active:bg-slate-300"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="w-8 text-center text-sm font-bold">{item.quantity}</span>
                  <button
                    type="button"
                    onClick={() => updateQuantity(item.id, item.quantity + 1)}
                    className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-200 active:bg-slate-300"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
                <p className="w-20 text-right text-sm font-bold text-slate-900">
                  {formatPriceShort(item.quantity * item.unitPrice)}
                </p>
                <button
                  type="button"
                  onClick={() => removeItem(item.id)}
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:text-destructive active:bg-red-50"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="border-t border-slate-200 px-4 py-4">
        {state.discount > 0 && (
          <div className="mb-2 flex items-center justify-between text-sm">
            <span className="text-slate-500">할인</span>
            <span className="text-destructive font-semibold">
              -{formatPriceShort(state.discount)}
            </span>
          </div>
        )}
        <div className="mb-4 flex items-center justify-between">
          <span className="text-lg font-bold text-slate-900">합계</span>
          <span className="text-2xl font-black text-primary">
            {formatPriceShort(finalPrice)}
          </span>
        </div>
        <Button
          onClick={onSubmit}
          disabled={state.items.length === 0 || !state.customer || isSubmitting}
          loading={isSubmitting}
          className="h-14 w-full rounded-2xl text-lg font-bold"
        >
          접수 완료
        </Button>
      </div>
    </div>
  )
}

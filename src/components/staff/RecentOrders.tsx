import { useState, useEffect, useCallback } from 'react'
import { RotateCcw } from 'lucide-react'
import { get } from '@/lib/api'
import { useCart } from '@/contexts/CartContext'
import { formatPriceShort } from '@/lib/utils'

interface OrderHistory {
  readonly id: string
  readonly orderNumber: string
  readonly receivedAt: string
  readonly finalPrice: number
  readonly itemsSummary: string | null
}

interface ReorderItem {
  readonly itemName: string
  readonly quantity: number
  readonly unitPrice: number
}

interface ReorderData {
  readonly items: readonly ReorderItem[]
}

export function RecentOrders() {
  const { state, addItem } = useCart()
  const [orders, setOrders] = useState<readonly OrderHistory[]>([])
  const [loading, setLoading] = useState(false)

  const customerId = state.customer?.id

  useEffect(() => {
    if (!customerId) {
      setOrders([])
      return
    }
    setLoading(true)
    get<readonly OrderHistory[]>(`/orders/customer-history/${customerId}`)
      .then((res) => setOrders(Array.isArray(res) ? res : []))
      .catch(() => setOrders([]))
      .finally(() => setLoading(false))
  }, [customerId])

  const handleReorder = useCallback(async (orderId: string) => {
    try {
      const data = await get<ReorderData>(`/orders/${orderId}/reorder-data`)
      const items = data?.items ?? []
      for (const item of items) {
        for (let i = 0; i < item.quantity; i++) {
          addItem(item.itemName, item.unitPrice)
        }
      }
    } catch {
      // Reorder data not available - silently ignore
    }
  }, [addItem])

  if (!customerId || loading || orders.length === 0) return null

  return (
    <div className="rounded-xl border border-blue-200 bg-blue-50 p-3">
      <p className="mb-2 text-xs font-semibold text-blue-700">최근 주문</p>
      <div className="space-y-1.5">
        {orders.slice(0, 3).map((order) => {
          const date = new Date(order.receivedAt)
          const dateStr = `${date.getMonth() + 1}/${date.getDate()}`

          return (
            <button
              key={order.id}
              type="button"
              onClick={() => handleReorder(order.id)}
              className="flex w-full items-center gap-2 rounded-lg bg-white p-2 text-left shadow-sm active:bg-blue-100"
            >
              <RotateCcw className="h-4 w-4 shrink-0 text-blue-500" />
              <div className="flex-1 min-w-0">
                <p className="truncate text-xs font-medium text-slate-800">
                  {order.itemsSummary ?? order.orderNumber}
                </p>
                <p className="text-[10px] text-slate-400">
                  {dateStr} · {formatPriceShort(order.finalPrice)}
                </p>
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}

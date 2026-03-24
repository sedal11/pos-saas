import { useState, useCallback, useMemo } from 'react'
import { LogOut, CheckCircle, Search, X } from 'lucide-react'
import { useQueryClient } from '@tanstack/react-query'
import { useShopAuth } from '@/lib/auth-context'
import { useCart } from '@/contexts/CartContext'
import { useItemPresets } from '@/hooks/useReferences'
import { useDailyStats } from '@/hooks/useDailyStats'
import { useItemFrequency } from '@/hooks/useItemFrequency'
import { post } from '@/lib/api'
import { CategoryTabs } from '@/components/shared/CategoryTabs'
import { ItemCard } from '@/components/shared/ItemCard'
import { OrderSummaryPanel } from '@/components/shared/OrderSummaryPanel'
import { CustomerPhoneSearch } from './CustomerPhoneSearch'
import { RecentOrders } from './RecentOrders'
import { OrderReceipt } from './OrderReceipt'
import { formatPriceShort } from '@/lib/utils'
import { getItemIcon, getCategoryIcon } from '@/lib/item-icons'

const GROUP_ALL = '전체'
const GROUP_FREQUENT = '자주 찾는'

interface OrderResult {
  readonly id: string
  readonly orderNumber: string
}

export function StaffPosMain() {
  const queryClient = useQueryClient()
  const { user, logout } = useShopAuth()
  const { state, addItem, reset } = useCart()
  const { data: presets, isLoading: presetsLoading } = useItemPresets()
  const { data: stats } = useDailyStats()
  const { frequency, recordTap, getFrequency } = useItemFrequency()
  const [activeGroup, setActiveGroup] = useState(GROUP_ALL)
  const [searchQuery, setSearchQuery] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [orderResult, setOrderResult] = useState<OrderResult | null>(null)

  const activePresets = useMemo(
    () => (presets ?? []).filter((p) => p.isActive),
    [presets],
  )

  const frequentPresets = useMemo(() => {
    const hasFrequency = activePresets.filter((p) => getFrequency(p.name) > 0)
    return [...hasFrequency].sort((a, b) => getFrequency(b.name) - getFrequency(a.name)).slice(0, 12)
  }, [activePresets, getFrequency])

  const groups = useMemo(() => {
    const base = Array.from(new Set(activePresets.map((p) => p.groupName).filter(Boolean) as string[]))
    return [
      GROUP_ALL,
      ...(frequentPresets.length > 0 ? [GROUP_FREQUENT] : []),
      ...base,
    ]
  }, [activePresets, frequentPresets.length])

  const filteredPresets = useMemo(() => {
    let items =
      activeGroup === GROUP_ALL
        ? activePresets
        : activeGroup === GROUP_FREQUENT
          ? frequentPresets
          : activePresets.filter((p) => p.groupName === activeGroup)

    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase()
      items = items.filter((p) => p.name.toLowerCase().includes(q))
    }

    return items
  }, [activeGroup, activePresets, frequentPresets, searchQuery])

  const handleItemTap = useCallback(
    (name: string, price: number, presetId: string) => {
      recordTap(name)
      addItem(name, price, presetId)
    },
    [recordTap, addItem],
  )

  const handleSubmit = useCallback(async () => {
    if (!state.customer || state.items.length === 0) return
    setIsSubmitting(true)
    try {
      const payload = {
        customerId: state.customer.id,
        customerRequest: state.customerRequest || undefined,
        discount: state.discount,
        items: state.items.map((item) => ({
          itemName: item.itemName,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
        })),
      }
      const result = await post<OrderResult>('/orders', payload)
      setOrderResult(result)
      queryClient.invalidateQueries({ queryKey: ['dashboard', 'stats'] })
    } catch (err) {
      console.error('Order submission failed:', err)
    } finally {
      setIsSubmitting(false)
    }
  }, [state, queryClient])

  const handleNewOrder = useCallback(() => {
    reset()
    setOrderResult(null)
  }, [reset])

  // Confirmation screen with receipt
  if (orderResult) {
    return (
      <div className="flex h-full flex-col items-center justify-center bg-green-50 p-8 print:bg-white">
        <div className="print:hidden">
          <div className="flex flex-col items-center">
            <CheckCircle className="h-24 w-24 text-green-500" />
            <h1 className="mt-6 text-3xl font-black text-slate-900">접수 완료</h1>
            <p className="mt-3 text-2xl font-bold text-primary">{orderResult.orderNumber}</p>
            <p className="mt-2 text-lg text-slate-600">
              {state.customer?.name}님 주문이 접수되었습니다
            </p>
            <div className="mt-6 flex items-center gap-4">
              <OrderReceipt orderNumber={orderResult.orderNumber} />
              <button
                type="button"
                onClick={handleNewOrder}
                className="h-14 rounded-2xl bg-primary px-12 text-lg font-bold text-white shadow-lg active:bg-primary/90"
              >
                새 주문
              </button>
            </div>
          </div>
        </div>
        <OrderReceipt orderNumber={orderResult.orderNumber} />
      </div>
    )
  }

  return (
    <div className="flex h-full">
      {/* Left: Order builder */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Header with daily stats */}
        <div className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3">
          <div className="flex items-center gap-4">
            <h1 className="text-lg font-bold text-slate-900">주문 접수</h1>
            {stats && (
              <div className="flex items-center gap-3 text-sm">
                <span className="rounded-full bg-blue-50 px-3 py-1 text-blue-700">
                  오늘 <strong>{stats.todayReceived}</strong>건
                </span>
                <span className="rounded-full bg-green-50 px-3 py-1 text-green-700">
                  매출 <strong>{formatPriceShort(stats.todayRevenue)}</strong>
                </span>
              </div>
            )}
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm text-slate-500">{user?.name}</span>
            <button
              type="button"
              onClick={logout}
              className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100"
            >
              <LogOut className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {/* Customer search */}
          <CustomerPhoneSearch />

          {/* Recent orders for selected customer */}
          <RecentOrders />

          {/* Item search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="품목 검색..."
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-9 text-sm outline-none focus:border-primary"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-600"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Category tabs + Item grid */}
          <div>
            <CategoryTabs
              groups={groups}
              activeGroup={activeGroup}
              onSelect={setActiveGroup}
              getIcon={getCategoryIcon}
              className="mb-3"
            />

            {presetsLoading ? (
              <p className="text-center text-sm text-slate-400 py-8">품목 불러오는 중...</p>
            ) : filteredPresets.length === 0 ? (
              <p className="text-center text-sm text-slate-400 py-8">
                {searchQuery ? `"${searchQuery}" 검색 결과 없음` : '품목이 없습니다'}
              </p>
            ) : (
              <div className="grid grid-cols-3 gap-2">
                {filteredPresets.map((preset) => (
                  <ItemCard
                    key={preset.id}
                    name={preset.name}
                    price={preset.defaultPrice}
                    icon={getItemIcon(preset.name)}
                    onTap={() => handleItemTap(preset.name, preset.defaultPrice, preset.id)}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Right: Order summary */}
      <div className="w-80 border-l border-slate-200 shrink-0">
        <OrderSummaryPanel onSubmit={handleSubmit} isSubmitting={isSubmitting} />
      </div>
    </div>
  )
}

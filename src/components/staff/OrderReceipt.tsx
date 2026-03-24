import { useCallback } from 'react'
import { Printer } from 'lucide-react'
import { useCart } from '@/contexts/CartContext'

interface OrderReceiptProps {
  readonly orderNumber: string
}

export function OrderReceipt({ orderNumber }: OrderReceiptProps) {
  const { state, totalPrice, finalPrice } = useCart()

  const handlePrint = useCallback(() => {
    window.print()
  }, [])

  const now = new Date()
  const dateStr = `${now.getFullYear()}.${String(now.getMonth() + 1).padStart(2, '0')}.${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`

  return (
    <>
      <button
        type="button"
        onClick={handlePrint}
        className="mt-4 flex h-14 items-center justify-center gap-2 rounded-2xl border-2 border-slate-300 px-8 text-lg font-bold text-slate-700 active:bg-slate-100"
      >
        <Printer className="h-5 w-5" />
        영수증 인쇄
      </button>

      {/* Print-only receipt */}
      <div className="hidden print:block print:fixed print:inset-0 print:bg-white print:p-6 print:text-black">
        <div className="mx-auto max-w-[300px] text-center">
          <h1 className="text-xl font-black">세탁의달인</h1>
          <p className="text-xs text-gray-500">PREMIUM LAUNDRY CARE</p>
          <p className="mt-1 text-xs">{dateStr}</p>
          <div className="my-3 border-t border-dashed border-gray-400" />

          <p className="text-sm font-bold">{orderNumber}</p>
          {state.customer && (
            <p className="text-xs text-gray-600">{state.customer.name} · {state.customer.phone}</p>
          )}

          <div className="my-3 border-t border-dashed border-gray-400" />

          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-gray-300">
                <th className="py-1">품목</th>
                <th className="py-1 text-center">수량</th>
                <th className="py-1 text-right">금액</th>
              </tr>
            </thead>
            <tbody>
              {state.items.map((item) => (
                <tr key={item.id} className="border-b border-gray-100">
                  <td className="py-1">{item.itemName}</td>
                  <td className="py-1 text-center">{item.quantity}</td>
                  <td className="py-1 text-right">
                    {(item.quantity * item.unitPrice).toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="my-3 border-t border-dashed border-gray-400" />

          {state.discount > 0 && (
            <div className="flex justify-between text-xs">
              <span>할인</span>
              <span>-{state.discount.toLocaleString()}</span>
            </div>
          )}
          <div className="flex justify-between text-sm font-bold">
            <span>합계</span>
            <span>{finalPrice.toLocaleString()}원</span>
          </div>

          <div className="my-3 border-t border-dashed border-gray-400" />

          <p className="text-[10px] text-gray-400">대구시 수성구 수성로 185</p>
          <p className="text-[10px] text-gray-400">골드클래스상가 202동 108호</p>
          <p className="text-[10px] text-gray-400">010-7280-3245</p>
          <p className="mt-2 text-xs font-semibold">감사합니다</p>
        </div>
      </div>
    </>
  )
}

import { useNavigate } from 'react-router-dom'
import { UserCog, Users, Settings } from 'lucide-react'
import { useShopAuth } from '@/lib/auth-context'

export function ModeSelectPage() {
  const navigate = useNavigate()
  const { shop } = useShopAuth()

  return (
    <div className="flex h-full flex-col items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 p-8">
      <h1 className="mb-2 text-4xl font-black text-slate-900">세탁의달인</h1>
      <p className="mb-2 text-lg text-slate-500">주문 접수 시스템</p>
      {shop && (
        <p className="mb-10 text-sm text-[#C5A55A] font-semibold">{shop.name}</p>
      )}

      <div className="flex gap-6">
        <button
          type="button"
          onClick={() => navigate('/staff')}
          className="group flex h-64 w-56 flex-col items-center justify-center rounded-3xl border-2 border-slate-200 bg-white shadow-lg transition-all hover:border-primary hover:shadow-xl active:scale-95"
        >
          <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-2xl bg-primary-50 text-primary group-hover:bg-primary group-hover:text-white transition-colors">
            <UserCog className="h-10 w-10" />
          </div>
          <span className="text-xl font-bold text-slate-900">직원 모드</span>
          <span className="mt-1 text-sm text-slate-500">카운터 접수</span>
        </button>

        <button
          type="button"
          onClick={() => navigate('/kiosk')}
          className="group flex h-64 w-56 flex-col items-center justify-center rounded-3xl border-2 border-slate-200 bg-white shadow-lg transition-all hover:border-primary hover:shadow-xl active:scale-95"
        >
          <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-2xl bg-primary-50 text-primary group-hover:bg-primary group-hover:text-white transition-colors">
            <Users className="h-10 w-10" />
          </div>
          <span className="text-xl font-bold text-slate-900">고객 모드</span>
          <span className="mt-1 text-sm text-slate-500">셀프 접수</span>
        </button>
      </div>

      <button
        type="button"
        onClick={() => navigate('/setup')}
        className="mt-8 flex items-center gap-2 rounded-lg px-4 py-2 text-sm text-slate-400 hover:text-slate-600 hover:bg-white/50 transition-colors"
      >
        <Settings className="h-4 w-4" />
        매장 설정
      </button>
    </div>
  )
}

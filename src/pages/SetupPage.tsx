import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useShopAuth } from '@/lib/auth-context'

export function SetupPage() {
  const navigate = useNavigate()
  const { setupShop, isShopConfigured, resetShop } = useShopAuth()
  const [shopCode, setShopCode] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  async function handleSubmit() {
    const code = shopCode.trim()
    if (!code) return

    setIsLoading(true)
    setError('')

    try {
      await setupShop(code)
      setSuccess(true)
      setTimeout(() => {
        navigate('/', { replace: true })
      }, 1500)
    } catch {
      setError('매장 코드를 찾을 수 없습니다. 다시 확인해주세요.')
    } finally {
      setIsLoading(false)
    }
  }

  if (success) {
    return (
      <div className="flex h-full flex-col items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 p-8">
        <div className="flex h-24 w-24 items-center justify-center rounded-full bg-green-100">
          <svg className="h-12 w-12 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h1 className="mt-6 text-3xl font-black text-slate-900">설정 완료!</h1>
        <p className="mt-2 text-lg text-slate-500">잠시 후 이동합니다...</p>
      </div>
    )
  }

  return (
    <div className="flex h-full flex-col items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 p-8">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center">
          <h1 className="text-4xl font-black text-slate-900">세탁의달인</h1>
          <p className="mt-1 text-sm tracking-widest text-[#C5A55A]">PREMIUM LAUNDRY CARE</p>
          <p className="mt-6 text-lg text-slate-600">매장 초기 설정</p>
        </div>

        <div className="rounded-2xl bg-white p-8 shadow-lg space-y-6">
          <div>
            <label className="mb-2 block text-sm font-bold text-slate-700">
              세탁소 코드를 입력하세요
            </label>
            <input
              type="text"
              value={shopCode}
              onChange={(e) => setShopCode(e.target.value.toUpperCase())}
              onKeyDown={(e) => { if (e.key === 'Enter') handleSubmit() }}
              placeholder="예: SHOP-001"
              className="w-full rounded-xl border-2 border-slate-200 bg-slate-50 px-5 py-4 text-xl font-mono tracking-wider text-slate-900 placeholder:text-slate-400 focus:border-[#C5A55A] focus:outline-none"
              autoFocus
            />
            <p className="mt-2 text-xs text-slate-400">
              매장 등록 시 발급받은 코드를 입력해주세요
            </p>
          </div>

          {error && (
            <div className="rounded-xl bg-red-50 border border-red-200 p-4">
              <p className="text-sm text-red-600">{error}</p>
            </div>
          )}

          <button
            type="button"
            onClick={handleSubmit}
            disabled={isLoading || !shopCode.trim()}
            className="h-14 w-full rounded-2xl bg-[#C5A55A] text-lg font-bold text-[#0F1D36] shadow-lg disabled:opacity-40 active:bg-[#A68B3C] transition-colors"
          >
            {isLoading ? '확인 중...' : '매장 설정'}
          </button>
        </div>

        {isShopConfigured && (
          <div className="text-center space-y-2">
            <p className="text-sm text-slate-500">이미 매장이 설정되어 있습니다.</p>
            <div className="flex justify-center gap-3">
              <button
                type="button"
                onClick={() => navigate('/', { replace: true })}
                className="rounded-lg bg-white px-6 py-2 text-sm font-semibold text-slate-700 shadow-sm border border-slate-200"
              >
                돌아가기
              </button>
              <button
                type="button"
                onClick={resetShop}
                className="rounded-lg bg-red-50 px-6 py-2 text-sm font-semibold text-red-600 border border-red-200"
              >
                매장 초기화
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

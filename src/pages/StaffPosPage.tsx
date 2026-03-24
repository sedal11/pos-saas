import { useState } from 'react'
import { useShopAuth } from '@/lib/auth-context'
import { CartProvider } from '@/contexts/CartContext'
import { StaffPosMain } from '@/components/staff/StaffPosMain'
import { NumberPad } from '@/components/shared/NumberPad'
import { LoadingSpinner } from '@/components/ui'

export function StaffPosPage() {
  const { isAuthenticated, isLoading, login, shop } = useShopAuth()
  const [pin, setPin] = useState('')
  const [loginError, setLoginError] = useState('')
  const [isLoggingIn, setIsLoggingIn] = useState(false)

  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  if (isAuthenticated) {
    return (
      <CartProvider>
        <StaffPosMain />
      </CartProvider>
    )
  }

  async function handleLogin() {
    if (!pin || pin.length < 4) return
    setIsLoggingIn(true)
    setLoginError('')
    try {
      await login(pin)
    } catch {
      setLoginError('PIN이 올바르지 않습니다. 다시 입력해주세요.')
      setPin('')
    } finally {
      setIsLoggingIn(false)
    }
  }

  return (
    <div className="flex h-full flex-col items-center justify-center bg-white p-8">
      <h1 className="mb-2 text-2xl font-black text-slate-900">직원 로그인</h1>
      {shop && (
        <p className="mb-6 text-sm text-[#C5A55A] font-semibold">{shop.name}</p>
      )}

      <div className="w-full max-w-xs space-y-4">
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-600">PIN 코드</label>
          <input
            type="password"
            value={pin}
            readOnly
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-2xl text-center tracking-[0.5em]"
            placeholder="****"
          />
        </div>

        <NumberPad
          value={pin}
          onChange={setPin}
          maxLength={6}
          onConfirm={handleLogin}
        />

        {loginError && (
          <p className="text-sm text-destructive text-center">{loginError}</p>
        )}

        {isLoggingIn && (
          <div className="flex justify-center">
            <LoadingSpinner size="sm" />
          </div>
        )}
      </div>
    </div>
  )
}

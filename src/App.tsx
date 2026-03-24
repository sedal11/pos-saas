import { Routes, Route, Navigate } from 'react-router-dom'
import { useShopAuth } from '@/lib/auth-context'
import { ModeSelectPage } from '@/pages/ModeSelectPage'
import { StaffPosPage } from '@/pages/StaffPosPage'
import { KioskPage } from '@/pages/KioskPage'
import { SetupPage } from '@/pages/SetupPage'
import { LoadingSpinner } from '@/components/ui'

function RequireShop({ children }: { children: React.ReactNode }) {
  const { isShopConfigured, isLoading } = useShopAuth()

  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  if (!isShopConfigured) {
    return <Navigate to="/setup" replace />
  }

  return <>{children}</>
}

export function App() {
  return (
    <div className="h-full">
      <Routes>
        <Route path="/setup" element={<SetupPage />} />
        <Route
          path="/"
          element={
            <RequireShop>
              <ModeSelectPage />
            </RequireShop>
          }
        />
        <Route
          path="/staff"
          element={
            <RequireShop>
              <StaffPosPage />
            </RequireShop>
          }
        />
        <Route
          path="/kiosk"
          element={
            <RequireShop>
              <KioskPage />
            </RequireShop>
          }
        />
      </Routes>
    </div>
  )
}

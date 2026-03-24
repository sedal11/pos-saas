import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'
import {
  type Shop,
  type ShopUser,
  getShopByCode,
  loginWithPin,
  setCurrentShop,
} from './api'

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------
interface ShopAuthState {
  shop: Shop | null
  user: ShopUser | null
  isAuthenticated: boolean
  isShopConfigured: boolean
  isLoading: boolean
}

interface ShopAuthActions {
  /** Configure the kiosk for a given shop code (e.g. "SHOP-ABC") */
  setupShop: (shopCode: string) => Promise<void>
  /** Authenticate a staff member via PIN */
  login: (pin: string) => Promise<void>
  /** Clear user session (staff logout) */
  logout: () => void
  /** Clear shop + user (full reset) */
  resetShop: () => void
}

type ShopAuthContextValue = ShopAuthState & ShopAuthActions

// ---------------------------------------------------------------------------
// Storage keys
// ---------------------------------------------------------------------------
const SHOP_STORAGE_KEY = 'pos_shop'
const USER_STORAGE_KEY = 'pos_user'

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
function loadJson<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : null
  } catch {
    return null
  }
}

function saveJson<T>(key: string, value: T) {
  localStorage.setItem(key, JSON.stringify(value))
}

// ---------------------------------------------------------------------------
// Context
// ---------------------------------------------------------------------------
const ShopAuthContext = createContext<ShopAuthContextValue | null>(null)

// ---------------------------------------------------------------------------
// Provider
// ---------------------------------------------------------------------------
export function ShopAuthProvider({ children }: { children: React.ReactNode }) {
  const [shop, setShop] = useState<Shop | null>(null)
  const [user, setUser] = useState<ShopUser | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  // Restore persisted state on mount
  useEffect(() => {
    const savedShop = loadJson<Shop>(SHOP_STORAGE_KEY)
    const savedUser = loadJson<ShopUser>(USER_STORAGE_KEY)

    if (savedShop) {
      setShop(savedShop)
      setCurrentShop(savedShop.id)
    }
    if (savedUser) {
      setUser(savedUser)
    }

    setIsLoading(false)
  }, [])

  // ------ actions ------

  const setupShop = useCallback(async (shopCode: string) => {
    const shopData = await getShopByCode(shopCode)
    setShop(shopData)
    setCurrentShop(shopData.id)
    saveJson(SHOP_STORAGE_KEY, shopData)
  }, [])

  const login = useCallback(
    async (pin: string) => {
      if (!shop) throw new Error('매장이 설정되지 않았습니다')
      const userData = await loginWithPin(shop.id, pin)
      setUser(userData)
      saveJson(USER_STORAGE_KEY, userData)
    },
    [shop],
  )

  const logout = useCallback(() => {
    setUser(null)
    localStorage.removeItem(USER_STORAGE_KEY)
  }, [])

  const resetShop = useCallback(() => {
    setShop(null)
    setUser(null)
    localStorage.removeItem(SHOP_STORAGE_KEY)
    localStorage.removeItem(USER_STORAGE_KEY)
  }, [])

  // ------ derived state ------

  const value = useMemo<ShopAuthContextValue>(
    () => ({
      shop,
      user,
      isAuthenticated: !!user,
      isShopConfigured: !!shop,
      isLoading,
      setupShop,
      login,
      logout,
      resetShop,
    }),
    [shop, user, isLoading, setupShop, login, logout, resetShop],
  )

  return (
    <ShopAuthContext.Provider value={value}>{children}</ShopAuthContext.Provider>
  )
}

// ---------------------------------------------------------------------------
// Hook
// ---------------------------------------------------------------------------
export function useShopAuth(): ShopAuthContextValue {
  const ctx = useContext(ShopAuthContext)
  if (!ctx) {
    throw new Error('useShopAuth must be used inside <ShopAuthProvider>')
  }
  return ctx
}

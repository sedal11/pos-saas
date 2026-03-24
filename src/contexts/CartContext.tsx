import { createContext, useContext, useReducer, useCallback, type ReactNode } from 'react'

interface CartItem {
  readonly id: string
  readonly itemName: string
  readonly quantity: number
  readonly unitPrice: number
  readonly presetId?: string
}

interface CartCustomer {
  readonly id: string
  readonly name: string
  readonly phone: string
}

interface CartState {
  readonly items: readonly CartItem[]
  readonly customer: CartCustomer | null
  readonly discount: number
  readonly customerRequest: string
}

type CartAction =
  | { type: 'ADD_ITEM'; payload: { itemName: string; unitPrice: number; presetId?: string } }
  | { type: 'REMOVE_ITEM'; payload: string }
  | { type: 'UPDATE_QUANTITY'; payload: { id: string; quantity: number } }
  | { type: 'UPDATE_PRICE'; payload: { id: string; unitPrice: number } }
  | { type: 'SET_CUSTOMER'; payload: CartCustomer | null }
  | { type: 'SET_DISCOUNT'; payload: number }
  | { type: 'SET_REQUEST'; payload: string }
  | { type: 'RESET' }

const initialState: CartState = {
  items: [],
  customer: null,
  discount: 0,
  customerRequest: '',
}

let nextItemId = 1

function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case 'ADD_ITEM':
      return {
        ...state,
        items: [
          ...state.items,
          {
            id: `item-${nextItemId++}`,
            itemName: action.payload.itemName,
            quantity: 1,
            unitPrice: action.payload.unitPrice,
            presetId: action.payload.presetId,
          },
        ],
      }
    case 'REMOVE_ITEM':
      return {
        ...state,
        items: state.items.filter((i) => i.id !== action.payload),
      }
    case 'UPDATE_QUANTITY':
      return {
        ...state,
        items: state.items.map((i) =>
          i.id === action.payload.id
            ? { ...i, quantity: Math.max(1, action.payload.quantity) }
            : i
        ),
      }
    case 'UPDATE_PRICE':
      return {
        ...state,
        items: state.items.map((i) =>
          i.id === action.payload.id
            ? { ...i, unitPrice: Math.max(0, action.payload.unitPrice) }
            : i
        ),
      }
    case 'SET_CUSTOMER':
      return { ...state, customer: action.payload }
    case 'SET_DISCOUNT':
      return { ...state, discount: Math.max(0, action.payload) }
    case 'SET_REQUEST':
      return { ...state, customerRequest: action.payload }
    case 'RESET':
      return initialState
    default:
      return state
  }
}

interface CartContextValue {
  readonly state: CartState
  readonly totalPrice: number
  readonly finalPrice: number
  readonly itemCount: number
  readonly addItem: (itemName: string, unitPrice: number, presetId?: string) => void
  readonly removeItem: (id: string) => void
  readonly updateQuantity: (id: string, quantity: number) => void
  readonly updatePrice: (id: string, unitPrice: number) => void
  readonly setCustomer: (customer: CartCustomer | null) => void
  readonly setDiscount: (discount: number) => void
  readonly setRequest: (request: string) => void
  readonly reset: () => void
}

const CartContext = createContext<CartContextValue | null>(null)

export function CartProvider({ children }: { readonly children: ReactNode }) {
  const [state, dispatch] = useReducer(cartReducer, initialState)

  const totalPrice = state.items.reduce((sum, i) => sum + i.quantity * i.unitPrice, 0)
  const finalPrice = Math.max(0, totalPrice - state.discount)
  const itemCount = state.items.reduce((sum, i) => sum + i.quantity, 0)

  const addItem = useCallback((itemName: string, unitPrice: number, presetId?: string) => {
    dispatch({ type: 'ADD_ITEM', payload: { itemName, unitPrice, presetId } })
  }, [])

  const removeItem = useCallback((id: string) => {
    dispatch({ type: 'REMOVE_ITEM', payload: id })
  }, [])

  const updateQuantity = useCallback((id: string, quantity: number) => {
    dispatch({ type: 'UPDATE_QUANTITY', payload: { id, quantity } })
  }, [])

  const updatePrice = useCallback((id: string, unitPrice: number) => {
    dispatch({ type: 'UPDATE_PRICE', payload: { id, unitPrice } })
  }, [])

  const setCustomer = useCallback((customer: CartCustomer | null) => {
    dispatch({ type: 'SET_CUSTOMER', payload: customer })
  }, [])

  const setDiscount = useCallback((discount: number) => {
    dispatch({ type: 'SET_DISCOUNT', payload: discount })
  }, [])

  const setRequest = useCallback((request: string) => {
    dispatch({ type: 'SET_REQUEST', payload: request })
  }, [])

  const reset = useCallback(() => {
    dispatch({ type: 'RESET' })
  }, [])

  return (
    <CartContext.Provider
      value={{
        state, totalPrice, finalPrice, itemCount,
        addItem, removeItem, updateQuantity, updatePrice,
        setCustomer, setDiscount, setRequest, reset,
      }}
    >
      {children}
    </CartContext.Provider>
  )
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext)
  if (!context) throw new Error('useCart must be used within CartProvider')
  return context
}

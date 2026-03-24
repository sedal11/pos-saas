import { supabase } from './supabase'

// ---------------------------------------------------------------------------
// Shop context -- set after login or kiosk setup
// ---------------------------------------------------------------------------
let currentShopId: string | null = null

export function setCurrentShop(shopId: string) {
  currentShopId = shopId
}

export function getCurrentShop(): string | null {
  return currentShopId
}

// ---------------------------------------------------------------------------
// Legacy token helpers (no-op in Supabase mode, kept for import compat)
// ---------------------------------------------------------------------------
export function getToken(): string | null {
  return localStorage.getItem('pos_auth_token')
}

export function setToken(token: string): void {
  localStorage.setItem('pos_auth_token', token)
}

export function clearToken(): void {
  localStorage.removeItem('pos_auth_token')
}

// ---------------------------------------------------------------------------
// Pricing
// ---------------------------------------------------------------------------
export interface PricingItem {
  id: string
  shop_id: string | null
  category: string
  item_name: string
  unit_price: number
  is_active: boolean
}

export async function getPricing(): Promise<{ data: PricingItem[] }> {
  if (!currentShopId) throw new Error('매장이 설정되지 않았습니다')

  const { data, error } = await supabase
    .from('pricing')
    .select('*')
    .or(`shop_id.eq.${currentShopId},shop_id.is.null`)
    .eq('is_active', true)
    .order('shop_id', { ascending: false, nullsFirst: false })

  if (error) throw error
  return { data: data || [] }
}

// ---------------------------------------------------------------------------
// Customers
// ---------------------------------------------------------------------------
export interface Customer {
  id: string
  name: string
  phone: string
}

export async function searchCustomers(
  search: string,
): Promise<{ data: Customer[] }> {
  if (!currentShopId) throw new Error('매장이 설정되지 않았습니다')

  const { data, error } = await supabase
    .from('customers')
    .select('id, name, phone')
    .eq('shop_id', currentShopId)
    .or(`name.ilike.%${search}%,phone.ilike.%${search}%`)
    .limit(10)

  if (error) throw error
  return { data: data || [] }
}

export async function createCustomer(
  name: string,
  phone: string,
): Promise<Customer> {
  if (!currentShopId) throw new Error('매장이 설정되지 않았습니다')

  const { data, error } = await supabase
    .from('customers')
    .insert({ shop_id: currentShopId, name, phone })
    .select('id, name, phone')
    .single()

  if (error) throw error
  return data
}

// ---------------------------------------------------------------------------
// Orders
// ---------------------------------------------------------------------------
export interface OrderItemInput {
  itemName: string
  quantity: number
  unitPrice: number
}

export interface CreateOrderInput {
  customerId: string
  customerRequest: string
  discount: number
  items: OrderItemInput[]
}

export interface CreateOrderResult {
  orderNumber: string
}

export async function createOrder(
  orderData: CreateOrderInput,
): Promise<CreateOrderResult> {
  if (!currentShopId) throw new Error('매장이 설정되지 않았습니다')

  // Generate order number: ORD-YYYYMMDD-XXX
  const now = new Date()
  const dateStr = now.toISOString().slice(0, 10).replace(/-/g, '')
  const random = Math.floor(Math.random() * 1000)
    .toString()
    .padStart(3, '0')
  const orderNumber = `ORD-${dateStr}-${random}`

  const subtotal = orderData.items.reduce(
    (sum, i) => sum + i.unitPrice * i.quantity,
    0,
  )
  const total = subtotal - orderData.discount

  // Insert order
  const { data: order, error: orderError } = await supabase
    .from('orders')
    .insert({
      shop_id: currentShopId,
      order_number: orderNumber,
      customer_id: orderData.customerId,
      status: 'received',
      subtotal,
      discount: orderData.discount,
      total,
      customer_request: orderData.customerRequest,
      created_by: null, // kiosk mode -- no staff user
    })
    .select('id, order_number')
    .single()

  if (orderError) throw orderError

  // Insert order items
  const items = orderData.items.map((i) => ({
    order_id: order.id,
    item_name: i.itemName,
    quantity: i.quantity,
    unit_price: i.unitPrice,
    subtotal: i.unitPrice * i.quantity,
    category: 'clothing',
    status: 'received',
  }))

  const { error: itemsError } = await supabase
    .from('order_items')
    .insert(items)

  if (itemsError) throw itemsError

  return { orderNumber: order.order_number }
}

// ---------------------------------------------------------------------------
// PIN Login (staff authentication)
// ---------------------------------------------------------------------------
export interface ShopUser {
  id: string
  name: string
  role: string
  shop_id: string
}

export async function loginWithPin(
  shopId: string,
  pin: string,
): Promise<ShopUser> {
  const { data, error } = await supabase
    .from('shop_users')
    .select('id, name, role, shop_id')
    .eq('shop_id', shopId)
    .eq('pin_code', pin)
    .eq('is_active', true)
    .single()

  if (error || !data) throw new Error('PIN이 올바르지 않습니다')

  currentShopId = data.shop_id
  return data
}

// ---------------------------------------------------------------------------
// Shop lookup (kiosk setup)
// ---------------------------------------------------------------------------
export interface Shop {
  id: string
  name: string
  plan: string
}

export async function getShopByCode(code: string): Promise<Shop> {
  const { data, error } = await supabase
    .from('shops')
    .select('id, name, plan')
    .eq('shop_code', code)
    .eq('is_active', true)
    .single()

  if (error) throw error
  return data
}

// ---------------------------------------------------------------------------
// Dashboard stats (Supabase version)
// ---------------------------------------------------------------------------
export interface DashboardStats {
  todayReceived: number
  todayRevenue: number
}

export async function getDashboardStats(): Promise<DashboardStats> {
  if (!currentShopId) return { todayReceived: 0, todayRevenue: 0 }

  const today = new Date().toISOString().slice(0, 10)

  const { data, error } = await supabase
    .from('orders')
    .select('total')
    .eq('shop_id', currentShopId)
    .gte('created_at', `${today}T00:00:00`)
    .lte('created_at', `${today}T23:59:59`)

  if (error) return { todayReceived: 0, todayRevenue: 0 }

  return {
    todayReceived: data?.length ?? 0,
    todayRevenue: data?.reduce((sum, o) => sum + (o.total ?? 0), 0) ?? 0,
  }
}

// ---------------------------------------------------------------------------
// Item presets (Supabase version)
// ---------------------------------------------------------------------------
export interface ItemPreset {
  id: string
  name: string
  defaultPrice: number
  groupName: string | null
  isActive: boolean
  sortOrder: number
}

export async function getItemPresets(): Promise<{ data: ItemPreset[] }> {
  if (!currentShopId) throw new Error('매장이 설정되지 않았습니다')

  const { data, error } = await supabase
    .from('item_presets')
    .select('*')
    .or(`shop_id.eq.${currentShopId},shop_id.is.null`)
    .eq('is_active', true)
    .order('sort_order')

  if (error) throw error

  const presets: ItemPreset[] = (data || []).map((row: Record<string, unknown>) => ({
    id: row.id as string,
    name: row.name as string,
    defaultPrice: (row.default_price ?? row.unit_price ?? 0) as number,
    groupName: (row.group_name ?? row.category ?? null) as string | null,
    isActive: (row.is_active ?? true) as boolean,
    sortOrder: (row.sort_order ?? 0) as number,
  }))

  return { data: presets }
}

// ---------------------------------------------------------------------------
// Customer order history (Supabase version)
// ---------------------------------------------------------------------------
export async function getCustomerHistory(customerId: string): Promise<unknown[]> {
  if (!currentShopId) return []

  const { data, error } = await supabase
    .from('orders')
    .select('id, order_number, created_at, total')
    .eq('shop_id', currentShopId)
    .eq('customer_id', customerId)
    .order('created_at', { ascending: false })
    .limit(5)

  if (error) return []

  return (data || []).map((o) => ({
    id: o.id,
    orderNumber: o.order_number,
    receivedAt: o.created_at,
    finalPrice: o.total ?? 0,
    itemsSummary: null,
  }))
}

// ---------------------------------------------------------------------------
// Legacy-compatible wrappers
// ---------------------------------------------------------------------------
// These allow gradual migration -- existing code that calls api.get/api.post
// can switch to these helpers while endpoints are converted one by one.

export async function get<T>(path: string): Promise<T> {
  if (path === '/pricing') {
    return getPricing() as unknown as T
  }
  if (path.startsWith('/customers')) {
    const url = new URL(path, 'http://localhost')
    const search = url.searchParams.get('search') || ''
    return searchCustomers(search) as unknown as T
  }
  if (path === '/dashboard/stats') {
    return getDashboardStats() as unknown as T
  }
  if (path.startsWith('/references/item-presets')) {
    return getItemPresets() as unknown as T
  }
  if (path.startsWith('/orders/customer-history/')) {
    const customerId = path.split('/').pop() || ''
    return getCustomerHistory(customerId) as unknown as T
  }
  if (path.startsWith('/orders/') && path.endsWith('/reorder-data')) {
    // Reorder data not available in Supabase mode yet
    return { items: [] } as unknown as T
  }
  if (path === '/auth/me') {
    // No JWT auth in Supabase mode
    throw new Error('Not authenticated')
  }
  throw new Error(`Unmapped GET path: ${path}`)
}

export async function post<T>(path: string, body?: unknown): Promise<T> {
  if (path === '/customers') {
    const { name, phone } = body as { name: string; phone: string }
    return createCustomer(name, phone) as unknown as T
  }
  if (path === '/orders') {
    return createOrder(body as CreateOrderInput) as unknown as T
  }
  if (path === '/auth/login') {
    // Legacy login - use PIN-based auth via ShopAuth context instead
    throw new Error('Use ShopAuth PIN login instead')
  }
  throw new Error(`Unmapped POST path: ${path}`)
}

export async function patch<T>(_path: string, _data?: unknown): Promise<T> {
  throw new Error(`patch not implemented in Supabase mode`)
}

export default { get, post, patch }

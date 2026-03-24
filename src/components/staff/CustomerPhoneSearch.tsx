import { useState, useCallback } from 'react'
import { Search, UserPlus, X } from 'lucide-react'
import { get, post } from '@/lib/api'
import { useCart } from '@/contexts/CartContext'
import { Button } from '@/components/ui'
import { maskName, maskPhone } from '@/lib/pricing'

interface Customer {
  readonly id: string
  readonly name: string
  readonly phone: string
}

type SearchMode = 'name' | 'phone'

function isPhoneSearch(query: string): boolean {
  return /^\d+$/.test(query)
}

export function CustomerPhoneSearch() {
  const { state, setCustomer } = useCart()
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<Customer[]>([])
  const [searchMode, setSearchMode] = useState<SearchMode | null>(null)
  const [searching, setSearching] = useState(false)
  const [showNewForm, setShowNewForm] = useState(false)
  const [newName, setNewName] = useState('')
  const [newPhone, setNewPhone] = useState('')
  const [creating, setCreating] = useState(false)

  const handleSearch = useCallback(async () => {
    const q = query.trim()
    if (q.length < 2) return
    setSearching(true)
    setShowNewForm(false)
    const mode: SearchMode = isPhoneSearch(q) ? 'phone' : 'name'
    setSearchMode(mode)
    try {
      const data = await get<{ data: Customer[] }>(`/customers?search=${encodeURIComponent(q)}&limit=10`)
      setResults(data.data)
      if (data.data.length === 0) {
        setShowNewForm(true)
      }
    } catch {
      setResults([])
    } finally {
      setSearching(false)
    }
  }, [query])

  const handleCreateCustomer = useCallback(async () => {
    if (!newName.trim() || !newPhone.trim()) return
    setCreating(true)
    try {
      const customer = await post<Customer>('/customers', {
        name: newName.trim(),
        phone: newPhone.trim(),
      })
      setCustomer({ id: customer.id, name: customer.name, phone: customer.phone })
      setShowNewForm(false)
      setNewName('')
      setNewPhone('')
      setQuery('')
    } catch (err) {
      console.error('Customer creation failed:', err)
    } finally {
      setCreating(false)
    }
  }, [newName, newPhone, setCustomer])

  // Selected customer display
  if (state.customer) {
    return (
      <div className="flex items-center gap-3 rounded-2xl bg-primary-50 p-4">
        <div className="flex-1">
          <p className="text-lg font-bold text-primary-700">{state.customer.name}</p>
          <p className="text-sm text-primary-600">{state.customer.phone}</p>
        </div>
        <button
          type="button"
          onClick={() => {
            setCustomer(null)
            setQuery('')
            setResults([])
            setSearchMode(null)
          }}
          className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-slate-400 active:bg-slate-100"
        >
          <X className="h-5 w-5" />
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {/* Search input */}
      <div className="flex items-center gap-2">
        <div className="flex flex-1 items-center gap-2 rounded-2xl bg-white p-3 shadow-sm border border-slate-200">
          <Search className="h-5 w-5 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') handleSearch() }}
            placeholder="이름 또는 전화번호 뒤 4자리"
            className="flex-1 text-base text-slate-900 outline-none placeholder:text-slate-400"
          />
        </div>
        <button
          type="button"
          onClick={handleSearch}
          disabled={query.trim().length < 2 || searching}
          className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary text-white disabled:opacity-40 active:bg-primary/90"
        >
          <Search className="h-5 w-5" />
        </button>
      </div>

      <p className="text-xs text-slate-400">이름(2글자 이상) 또는 전화번호 뒤 4자리를 입력하세요</p>

      {/* Search results with masking */}
      {results.length > 0 && (
        <div className="space-y-1">
          <p className="text-xs text-slate-500">{results.length}명 검색됨</p>
          {results.map((c) => {
            // Masking logic
            const displayName = searchMode === 'phone' ? maskName(c.name) : c.name
            const displayPhone = maskPhone(c.phone)
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => setCustomer({ id: c.id, name: c.name, phone: c.phone })}
                className="flex w-full items-center gap-3 rounded-xl bg-white p-3 text-left shadow-sm border border-slate-200 active:bg-primary-50"
              >
                <div className="flex-1">
                  <p className="font-semibold text-slate-900">{displayName}</p>
                  <p className="text-sm text-slate-500 font-mono">{displayPhone}</p>
                </div>
              </button>
            )
          })}
        </div>
      )}

      {/* New customer form */}
      {showNewForm && (
        <div className="rounded-2xl bg-[#1B2A4A] border border-[#C5A55A]/30 p-4 space-y-3">
          <p className="text-sm font-semibold text-[#C5A55A]">신규 고객 등록</p>
          <p className="text-xs text-[#D4C17C]">검색 결과가 없습니다. 새 고객을 등록해주세요.</p>
          <div>
            <label className="mb-1 block text-xs font-medium text-[#C5A55A]">이름 *</label>
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="고객명"
              className="w-full rounded-xl border border-[#243B5E] bg-white px-4 py-3 text-lg"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[#C5A55A]">전화번호 *</label>
            <input
              type="tel"
              value={newPhone}
              onChange={(e) => setNewPhone(e.target.value.replace(/[^0-9]/g, ''))}
              placeholder="01012345678"
              maxLength={11}
              className="w-full rounded-xl border border-[#243B5E] bg-white px-4 py-3 text-lg font-mono"
            />
          </div>
          <Button
            onClick={handleCreateCustomer}
            loading={creating}
            disabled={!newName.trim() || newPhone.length < 10}
            className="h-12 w-full rounded-xl"
          >
            <UserPlus className="h-5 w-5" />
            등록 후 선택
          </Button>
        </div>
      )}
    </div>
  )
}

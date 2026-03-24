import { useState, useCallback, useEffect, useRef } from 'react'
import { ArrowLeft, Check, ChevronDown, Minus, Plus, Info } from 'lucide-react'
import { CartProvider } from '@/contexts/CartContext'
import { post, get } from '@/lib/api'
import { cn } from '@/lib/utils'
import {
  type Course, type ItemDef,
  ALL_REGULAR_ITEMS, SPECIAL_ITEMS, BAG_ITEM, ITEM_GROUPS,
  getItemPrice,
  BAG_NOTICE, PREMIUM_WARNING,
} from '@/lib/pricing'

function formatWon(amount: number): string {
  if (amount === 0) return '별도 견적'
  return '₩' + new Intl.NumberFormat('ko-KR').format(amount)
}

// ── Emoji mapping for item categories ──

function getItemEmoji(group: string, itemName: string): string {
  const emojiMap: Record<string, string> = {
    '반팔': '👕', '긴팔': '👕', '맨투맨': '👕', '후드': '🧥', '셔츠': '👔', '블라우스': '👚',
    '니트': '🧶', '가디건': '🧥', '조끼': '🦺', '넥타이': '👔', '스카프/머플러': '🧣', '모자': '🧢',
    '바지': '👖', '청바지': '👖', '치마': '👗', '스커트': '👗',
    '자켓 (숏)': '🧥', '자켓 (하프)': '🧥', '코트 (숏)': '🧥', '코트 (하프)': '🧥', '코트 (롱)': '🧥',
    '패딩 (숏)': '🧥', '패딩 (하프)': '🧥', '패딩 (롱)': '🧥', '점퍼': '🧥',
    '원피스 (숏)': '👗', '원피스 (롱)': '👗', '정장 (상하)': '🤵',
    '운동화': '👟', '부츠': '👢',
    '가죽': '🧥', '스웨이드': '🫎', '모피': '🦊', '무스탕': '🐑', '스키복': '⛷️',
  }
  return emojiMap[itemName] || ({ '상의': '👕', '하의': '👖', '아우터': '🧥', '정장/원피스': '👗', '신발': '👟', '특수': '✨' } as Record<string, string>)[group] || '👔'
}

function getGroupEmoji(group: string): string {
  const map: Record<string, string> = {
    '상의': '👕', '하의': '👖', '아우터': '🧥', '정장/원피스': '👗', '신발': '👟', '특수': '✨',
  }
  return map[group] || '👔'
}

// ── Phone number auto-formatting ──

function formatPhoneNumber(value: string): string {
  const digits = value.replace(/[^0-9]/g, '')
  if (digits.length <= 3) return digits
  if (digits.length <= 7) return `${digits.slice(0, 3)}-${digits.slice(3)}`
  return `${digits.slice(0, 3)}-${digits.slice(3, 7)}-${digits.slice(7, 11)}`
}

// ── Cart: keyed by "itemId-course" to allow same item with different courses ──

interface CartEntry {
  readonly itemId: string
  readonly course: Course
  readonly hasAddon: boolean
  readonly quantity: number
  readonly stains: readonly string[]   // 품목별 얼룩 종류
  readonly hasProcess: boolean         // 특수가공 요청 여부
}

// 간소화된 얼룩 대분류 (고객용)
const SIMPLE_STAINS = [
  { id: 'food', name: '음식/음료', emoji: '🍝' },
  { id: 'oil', name: '기름/화장품', emoji: '💄' },
  { id: 'blood', name: '혈액/체액', emoji: '🩸' },
  { id: 'ink', name: '잉크/염료', emoji: '🖊️' },
  { id: 'mold', name: '곰팡이/녹', emoji: '🍄' },
  { id: 'other', name: '기타 얼룩', emoji: '❓' },
] as const

function cartKey(itemId: string, course: Course): string {
  return `${itemId}-${course}`
}

// ── Category grid definition (ordered by popularity) ──

interface CategoryCard {
  readonly group: string
  readonly emoji: string
  readonly name: string
  readonly sub: string
}

const CATEGORY_CARDS: readonly CategoryCard[] = [
  { group: '아우터', emoji: '🧥', name: '아우터', sub: '코트·패딩' },
  { group: '신발', emoji: '👟', name: '신발', sub: '운동화·부츠' },
  { group: '가방', emoji: '👜', name: '가방', sub: '별도견적' },
  { group: '상의', emoji: '👕', name: '상의', sub: '셔츠·니트' },
  { group: '하의', emoji: '👖', name: '하의', sub: '바지·청바지' },
  { group: '정장/원피스', emoji: '👗', name: '정장/원피스', sub: '정장·원피스' },
  { group: '특수', emoji: '✨', name: '특수', sub: '가죽·모피' },
]

// ── Step Indicator (3 steps: 품목선택 → 접수확인 → 완료) ──

const STEP_LABELS = ['품목선택', '접수확인', '완료'] as const

function StepIndicator({ current }: { readonly current: number }) {
  return (
    <div className="flex items-center gap-0">
      {STEP_LABELS.map((label, i) => {
        const s = i + 1
        return (
          <div key={s} className="flex items-center">
            <div className="flex items-center gap-1">
              <div className={cn(
                'flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold',
                s < current ? 'bg-[#C5A55A] text-[#0F1D36]' : s === current ? 'bg-[#D4C17C] text-[#0F1D36]' : 'bg-gray-600 text-gray-400'
              )}>{s < current ? <Check className="h-3 w-3" /> : s}</div>
              <span className={cn(
                'text-[10px] font-bold hidden sm:inline',
                s <= current ? 'text-[#C5A55A]' : 'text-gray-500'
              )}>{label}</span>
            </div>
            {i < STEP_LABELS.length - 1 && <div className={cn('h-0.5 w-6 mx-1', s < current ? 'bg-[#C5A55A]' : 'bg-gray-600')} />}
          </div>
        )
      })}
    </div>
  )
}

function BottomBar({ label, amount, buttonText, onNext, onBack, disabled }: {
  readonly label: string; readonly amount: number; readonly buttonText: string; readonly onNext: () => void; readonly onBack?: () => void; readonly disabled?: boolean
}) {
  return (
    <div className="flex items-center justify-between border-t border-[#243B5E] bg-[#0F1D36] px-6 py-4">
      {onBack ? (
        <button type="button" onClick={onBack}
          className="flex min-h-[56px] items-center gap-1 rounded-xl border border-[#C5A55A] bg-[#1B2A4A] px-5 py-4 text-sm font-bold text-[#C5A55A] active:bg-[#243B5E]">
          <ArrowLeft className="h-4 w-4" /> 뒤로
        </button>
      ) : <div />}
      <div className="text-center">
        <p className="text-xs text-[#8899B0]">{label}</p>
        <p className="text-2xl font-black text-[#C5A55A]">{formatWon(amount)}</p>
      </div>
      <button type="button" onClick={onNext} disabled={disabled}
        className="min-h-[56px] rounded-xl bg-[#C5A55A] px-8 py-4 text-lg font-bold text-[#0F1D36] disabled:opacity-40 active:bg-[#A68B3C]">{buttonText}</button>
    </div>
  )
}

function Header({ step, onHome }: { readonly step: number; readonly onHome: () => void }) {
  return (
    <div className="bg-gradient-to-r from-[#0F1D36] to-[#1B2A4A] px-5 py-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button type="button" onClick={onHome} className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#C5A55A] text-sm font-black text-[#0F1D36] active:scale-95 transition-transform" title="처음으로">달</button>
          <div>
            <p className="text-base font-bold text-[#E8E0D0]">세탁의달인</p>
            <p className="text-[9px] font-semibold tracking-widest text-[#C5A55A]">PREMIUM LAUNDRY CARE</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <StepIndicator current={step} />
          <button type="button" onClick={onHome}
            className="flex items-center gap-1 rounded-lg border border-[#C5A55A]/40 bg-[#1B2A4A] px-3 py-2 text-xs font-bold text-[#C5A55A] active:bg-[#243B5E] min-h-[40px]">
            🏠 처음으로
          </button>
        </div>
      </div>
    </div>
  )
}

// ── Wake Lock (화면 꺼짐 방지) ──

function useWakeLock() {
  const wakeLockRef = useRef<WakeLockSentinel | null>(null)
  useEffect(() => {
    async function requestWakeLock() {
      try {
        if ('wakeLock' in navigator) {
          wakeLockRef.current = await navigator.wakeLock.request('screen')
        }
      } catch { /* 지원 안 되는 브라우저 무시 */ }
    }
    requestWakeLock()
    const handleVisibility = () => { if (document.visibilityState === 'visible') requestWakeLock() }
    document.addEventListener('visibilitychange', handleVisibility)
    return () => {
      document.removeEventListener('visibilitychange', handleVisibility)
      wakeLockRef.current?.release()
    }
  }, [])
}

// ── Attract Screen Slideshow ──

const PROMO_SLIDES: ReadonlyArray<{ readonly type: 'promo'; readonly src: string }> = [
  { type: 'promo', src: encodeURI('/slides/봄맞이 세일.png') },
  { type: 'promo', src: encodeURI('/slides/게시판광고qr최종.png') },
  { type: 'promo', src: encodeURI('/slides/영수증리뷰qr 최종.png') },
]

const BEFORE_AFTER_SLIDES: ReadonlyArray<{ readonly type: 'compare'; readonly before: string; readonly after: string; readonly brand: string; readonly item: string }> = [
  { type: 'compare', before: encodeURI('/slides/디올맨투맨전.png'), after: encodeURI('/slides/디올맨투맨후.png'), brand: 'Dior', item: '맨투맨' },
  { type: 'compare', before: encodeURI('/slides/버버리스커트전.png'), after: encodeURI('/slides/버버리스커트후.png'), brand: 'Burberry', item: '니트 스커트' },
  { type: 'compare', before: encodeURI('/slides/샤넬가방전.png'), after: encodeURI('/slides/샤넬가방후.png'), brand: 'Chanel', item: '보이백' },
  { type: 'compare', before: encodeURI('/slides/어그세탁전.png'), after: encodeURI('/slides/어그세탁후.png'), brand: 'UGG', item: '부츠' },
  { type: 'compare', before: encodeURI('/slides/쿠치넬리신발전.png'), after: encodeURI('/slides/쿠치넬리신발후.jpg'), brand: 'Brunello Cucinelli', item: '스니커즈' },
  { type: 'compare', before: encodeURI('/slides/몽클레어패딩전.png'), after: encodeURI('/slides/몽클레어패딩후.png'), brand: 'Moncler', item: '패딩' },
  { type: 'compare', before: encodeURI('/slides/몽클레어소매전.jpg'), after: encodeURI('/slides/몽클레어패딩소매후.png'), brand: 'Moncler', item: '패딩 소매' },
  { type: 'compare', before: encodeURI('/slides/에르메스전.png'), after: encodeURI('/slides/에르메스후.png'), brand: 'Hermès', item: '가방' },
  { type: 'compare', before: encodeURI('/slides/도트북전.png'), after: encodeURI('/slides/도트북후.png'), brand: '도트북', item: '가방' },
  { type: 'compare', before: encodeURI('/slides/톰브라운셔츠전.jpg'), after: encodeURI('/slides/톰브라운셔츠후.jpg'), brand: 'Thom Browne', item: '셔츠' },
]

type Slide = (typeof PROMO_SLIDES)[number] | (typeof BEFORE_AFTER_SLIDES)[number]
const ALL_SLIDES: readonly Slide[] = [...PROMO_SLIDES, ...BEFORE_AFTER_SLIDES]

function AttractScreen({ onStart }: { readonly onStart: () => void }) {
  const [currentSlide, setCurrentSlide] = useState(0)
  const [fade, setFade] = useState(true)

  useEffect(() => {
    const timer = setInterval(() => {
      setFade(false)
      setTimeout(() => {
        setCurrentSlide((prev) => (prev + 1) % ALL_SLIDES.length)
        setFade(true)
      }, 500)
    }, 5000)
    return () => clearInterval(timer)
  }, [])

  const slide = ALL_SLIDES[currentSlide]

  return (
    <button type="button" onClick={onStart} className="relative flex h-full w-full flex-col bg-[#0A1222]">
      {/* 슬라이드 영역 */}
      <div className="flex-1 relative overflow-hidden">
        <div className={`absolute inset-0 transition-opacity duration-500 ${fade ? 'opacity-100' : 'opacity-0'}`}>
          {slide.type === 'promo' ? (
            <img src={slide.src} alt="프로모션" className="h-full w-full object-contain bg-[#0A1222]" />
          ) : (
            <div className="flex h-full w-full">
              <div className="relative flex-1">
                <img src={slide.before} alt="세탁 전" className="h-full w-full object-cover" />
                <div className="absolute bottom-4 left-4 rounded-lg bg-red-600 px-4 py-2 text-lg font-black text-white shadow-lg">BEFORE</div>
              </div>
              <div className="relative flex-1">
                <img src={slide.after} alt="세탁 후" className="h-full w-full object-cover" />
                <div className="absolute bottom-4 right-4 rounded-lg bg-green-600 px-4 py-2 text-lg font-black text-white shadow-lg">AFTER</div>
              </div>
              <div className="absolute top-4 left-1/2 -translate-x-1/2 rounded-xl bg-black/70 px-6 py-2">
                <p className="text-lg font-black text-[#C5A55A]">{slide.brand} {slide.item}</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 하단 터치 안내 */}
      <div className="bg-[#0A1222] px-6 py-5 text-center">
        <div className="flex items-center justify-center gap-3">
          <img src="/mascot.png" alt="세탁의달인" className="h-12 w-12 rounded-xl object-cover" />
          <div className="text-left">
            <p className="text-lg font-black text-[#E8E0D0]">세탁의달인</p>
            <p className="text-[8px] tracking-[0.3em] text-[#C5A55A]">PREMIUM LAUNDRY CARE</p>
          </div>
        </div>
        <p className="mt-3 text-lg text-[#8899B0]">화면을 터치하여 접수를 시작하세요</p>
        <div className="mt-2 h-1 w-32 mx-auto animate-pulse rounded-full bg-[#C5A55A]/50" />
        {/* 슬라이드 인디케이터 */}
        <div className="mt-3 flex justify-center gap-2">
          {ALL_SLIDES.map((_, i) => (
            <div key={i} className={`h-2 rounded-full transition-all ${i === currentSlide ? 'w-6 bg-[#C5A55A]' : 'w-2 bg-gray-600'}`} />
          ))}
        </div>
      </div>
    </button>
  )
}

// ── Checkmark Animation for completion screen ──

function AnimatedCheckmark() {
  const [show, setShow] = useState(false)
  useEffect(() => {
    const t = setTimeout(() => setShow(true), 100)
    return () => clearTimeout(t)
  }, [])
  return (
    <div className={cn(
      'flex h-28 w-28 items-center justify-center rounded-full bg-[#C5A55A] transition-all duration-700 ease-out',
      show ? 'scale-100 opacity-100' : 'scale-50 opacity-0'
    )}>
      <Check className={cn(
        'h-14 w-14 text-[#0F1D36] transition-all duration-500 delay-300',
        show ? 'scale-100 opacity-100' : 'scale-0 opacity-0'
      )} />
    </div>
  )
}

// ── Fade wrapper for step transitions ──

function FadeIn({ children, className }: { readonly children: React.ReactNode; readonly className?: string }) {
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    const t = requestAnimationFrame(() => setVisible(true))
    return () => cancelAnimationFrame(t)
  }, [])
  return (
    <div className={cn('transition-opacity duration-300', visible ? 'opacity-100' : 'opacity-0', className)}>
      {children}
    </div>
  )
}

// ── Main Flow ──

function KioskFlow() {
  useWakeLock()
  const [step, setStep] = useState(0)          // 0=attract, 1=category grid, 2=item selection, 3=review, 4=done
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
  const [cart, setCart] = useState<Record<string, CartEntry>>({})
  const [hasBag, setHasBag] = useState(false)
  // 글로벌 얼룩/가공 상태 제거 - 품목별로 관리
  const [customerNote, setCustomerNote] = useState('')
  const [customerName, setCustomerName] = useState('')
  const [customerPhone, setCustomerPhone] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [orderNumber, setOrderNumber] = useState('')

  // Dynamic pricing from API (falls back to hardcoded)
  const [regularItems, setRegularItems] = useState<readonly ItemDef[]>(ALL_REGULAR_ITEMS)
  const [specialItems, setSpecialItems] = useState<readonly ItemDef[]>(SPECIAL_ITEMS)

  useEffect(() => {
    interface ApiPricingItem {
      readonly id: string
      readonly name: string
      readonly basePrice: number
      readonly category: string
      readonly groupName: string
      readonly hasCourseToggle: boolean
      readonly addon: string | null
      readonly addonPrice: number
      readonly addonLabel: string | null
    }

    get<{ data: readonly ApiPricingItem[] }>('/pricing')
      .then((res) => {
        const fetched: ItemDef[] = res.data.map((p) => {
          const base: ItemDef = {
            id: p.id,
            name: p.name,
            basePrice: p.basePrice,
            category: p.category as ItemDef['category'],
            group: p.groupName,
            hasCourseToggle: p.hasCourseToggle,
          }
          if (p.addon && p.addonPrice > 0) {
            return {
              ...base,
              addon: p.addon as NonNullable<ItemDef['addon']>,
              addonPrice: p.addonPrice,
              addonLabel: p.addonLabel ?? undefined,
            }
          }
          return base
        })
        const regular = fetched.filter((i) => i.category !== 'special')
        const special = fetched.filter((i) => i.category === 'special')
        if (regular.length > 0) setRegularItems(regular)
        if (special.length > 0) setSpecialItems(special)
      })
      .catch(() => {
        // Silently fall back to hardcoded pricing
      })
  }, [])

  const getGroupItems = (g: string) => g === '특수' ? specialItems : regularItems.filter((i) => i.group === g)
  const cartEntries = Object.values(cart)
  const itemCount = cartEntries.reduce((sum, e) => sum + e.quantity, 0) + (hasBag ? 1 : 0)

  const itemTotal = cartEntries.reduce((sum, e) => {
    const item = [...regularItems, ...specialItems].find((i) => i.id === e.itemId)
    return item ? sum + getItemPrice(item, e.course, e.hasAddon) * e.quantity : sum
  }, 0)

  const grandTotal = itemTotal

  // Count items per group for badge display on category cards
  function getGroupCount(group: string): number {
    if (group === '가방') return hasBag ? 1 : 0
    const items = getGroupItems(group)
    return items.reduce((sum, item) => sum + getQty(item.id, 'standard') + getQty(item.id, 'premium'), 0)
  }

  // Cart operations - keyed by itemId-course
  function getQty(itemId: string, course: Course): number {
    return cart[cartKey(itemId, course)]?.quantity ?? 0
  }

  function updateQty(itemId: string, course: Course, delta: number) {
    const key = cartKey(itemId, course)
    setCart((prev) => {
      const existing = prev[key]
      const newQty = Math.max(0, (existing?.quantity ?? 0) + delta)
      if (newQty === 0) {
        const { [key]: _, ...rest } = prev
        return rest
      }
      return { ...prev, [key]: { itemId, course, hasAddon: existing?.hasAddon ?? false, quantity: newQty, stains: existing?.stains ?? [], hasProcess: existing?.hasProcess ?? false } }
    })
  }

  function toggleAddon(itemId: string, course: Course) {
    const key = cartKey(itemId, course)
    setCart((prev) => {
      const existing = prev[key]
      if (!existing) return prev
      return { ...prev, [key]: { ...existing, hasAddon: !existing.hasAddon } }
    })
  }

  function toggleItemStain(key: string, stainId: string) {
    setCart((prev) => {
      const entry = prev[key]
      if (!entry) return prev
      const stains = entry.stains.includes(stainId)
        ? entry.stains.filter((s) => s !== stainId)
        : [...entry.stains, stainId]
      return { ...prev, [key]: { ...entry, stains } }
    })
  }

  function toggleItemProcess(key: string) {
    setCart((prev) => {
      const entry = prev[key]
      if (!entry) return prev
      return { ...prev, [key]: { ...entry, hasProcess: !entry.hasProcess } }
    })
  }

  // 품목별 얼룩/가공 팝업 상태
  const [stainPopupKey, setStainPopupKey] = useState<string | null>(null)

  function resetAll() {
    setStep(0); setCart({}); setHasBag(false); setSelectedCategory(null)
    setCustomerNote(''); setCustomerName(''); setCustomerPhone(''); setOrderNumber('')
    setStainPopupKey(null)
  }

  useEffect(() => {
    if (step !== 4) return
    const timer = setTimeout(resetAll, 15000)
    return () => clearTimeout(timer)
  }, [step])

  const handleSubmit = useCallback(async () => {
    if (itemCount === 0 || !customerName.trim() || !customerPhone.trim()) return
    setIsSubmitting(true)
    try {
      // 전화번호 숫자만 추출하여 검색 (서버가 하이픈 제거 후 매칭)
      const rawPhone = customerPhone.replace(/[^0-9]/g, '')

      const searchResult = await get<{ data: Array<{ id: string }> }>(`/customers?search=${rawPhone}&limit=1`)
      let customerId: string
      if (searchResult.data.length > 0) {
        // 기존 고객 발견 → 해당 ID 사용
        customerId = searchResult.data[0].id
      } else {
        // 신규 등록 (서버가 자동으로 010-XXXX-XXXX 형식으로 저장)
        const c = await post<{ id: string }>('/customers', { name: customerName.trim(), phone: rawPhone })
        customerId = c.id
      }

      const allItemsDefs = [...ALL_REGULAR_ITEMS, ...SPECIAL_ITEMS]
      const orderItems = cartEntries.map((e) => {
        const item = allItemsDefs.find((i) => i.id === e.itemId)
        const courseLabel = item?.hasCourseToggle ? (e.course === 'premium' ? '[명품]' : '[일반]') : ''
        const addonText = e.hasAddon && item?.addonLabel ? `(${item.addonLabel})` : ''
        return {
          itemName: [courseLabel, item?.name ?? '', addonText].filter(Boolean).join(' '),
          quantity: e.quantity,
          unitPrice: item ? getItemPrice(item, e.course, e.hasAddon) : 0,
        }
      })
      if (hasBag) orderItems.push({ itemName: '가방 (별도 견적)', quantity: 1, unitPrice: 0 })

      // 품목별 얼룩/가공 정보
      const stainNotes = cartEntries
        .filter((e) => e.stains.length > 0 || e.hasProcess)
        .map((e) => {
          const item = allItemsDefs.find((i) => i.id === e.itemId)
          const courseLabel = item?.hasCourseToggle ? (e.course === 'premium' ? '[명품]' : '[일반]') : ''
          const name = [courseLabel, item?.name ?? ''].filter(Boolean).join(' ')
          const parts: string[] = []
          if (e.stains.length > 0) {
            const stainNames = e.stains.map((sid) => SIMPLE_STAINS.find((s) => s.id === sid)?.name ?? '').join(', ')
            parts.push(`얼룩: ${stainNames}`)
          }
          if (e.hasProcess) parts.push('특수가공 요청')
          return `${name}: ${parts.join(', ')}`
        })
        .join(' | ')
      const notes = [stainNotes, customerNote ? `요청: ${customerNote}` : ''].filter(Boolean).join(' | ')

      const result = await post<{ orderNumber: string }>('/orders', { customerId, customerRequest: notes, discount: 0, items: orderItems })
      setOrderNumber(result.orderNumber)
      setStep(4)
    } catch (err) { console.error('Kiosk order failed:', err) }
    finally { setIsSubmitting(false) }
  }, [cart, cartEntries, hasBag, customerNote, itemCount, customerName, customerPhone])

  // Map step to display step for header (1=category grid -> step 1, 2=items -> step 1, 3=review -> step 2, 4=done -> step 3)
  function getDisplayStep(): number {
    if (step <= 2) return 1   // 품목선택
    if (step === 3) return 2  // 접수확인
    return 3                  // 완료
  }

  // ── Step 0: Attract ──
  if (step === 0) {
    return <AttractScreen onStart={() => setStep(1)} />
  }

  // ── Step 4: Done ──
  if (step === 4) {
    return (
      <div className="flex h-full flex-col items-center justify-center bg-[#0A1222] p-8">
        <FadeIn className="flex flex-col items-center">
          <AnimatedCheckmark />
          <h1 className="mt-8 text-4xl font-black text-[#E8E0D0]">접수 완료</h1>
          <p className="mt-3 text-base text-[#8899B0]">주문번호</p>
          <p className="mt-1 text-4xl font-black tracking-wider text-[#C5A55A]">{orderNumber}</p>
          <div className="mt-8 rounded-2xl bg-[#1B2A4A] border border-[#243B5E] px-10 py-6 text-center space-y-3">
            <p className="text-lg text-[#E8E0D0]">📅 예상 완료: <span className="font-bold">3~5일</span></p>
            <p className="text-sm text-[#8899B0]">📱 세탁 완료 시 카카오 알림톡으로 안내드립니다</p>
          </div>
          <p className="mt-8 text-lg font-bold text-[#C5A55A]">세탁의달인을 이용해 주셔서 감사합니다</p>
          <p className="mt-6 text-sm text-[#8899B0]/50 animate-pulse">15초 후 자동으로 처음 화면으로</p>
        </FadeIn>
      </div>
    )
  }

  return (
    <div className="flex h-full flex-col bg-[#0A1222] text-[#E8E0D0]">
      <Header step={getDisplayStep()} onHome={resetAll} />
      <div className="flex-1 overflow-y-auto">

        {/* ── Step 1: Big Category Grid ── */}
        {step === 1 && (
          <FadeIn className="px-4 py-6">
            <h2 className="mb-6 text-center text-2xl font-black text-[#E8E0D0]">무엇을 맡기시겠어요?</h2>

            <div className="grid grid-cols-3 gap-3">
              {CATEGORY_CARDS.map((cat) => {
                const count = getGroupCount(cat.group)
                return (
                  <button
                    key={cat.group}
                    type="button"
                    onClick={() => {
                      if (cat.group === '가방') {
                        setHasBag(!hasBag)
                      } else {
                        setSelectedCategory(cat.group)
                        setStep(2)
                      }
                    }}
                    className={cn(
                      'relative flex min-h-[140px] flex-col items-center justify-center rounded-2xl border-2 p-4 transition-all active:scale-95',
                      cat.group === '가방' && hasBag
                        ? 'border-[#C5A55A] bg-[#1B2A4A] shadow-lg shadow-[#C5A55A]/20'
                        : count > 0
                          ? 'border-[#C5A55A]/60 bg-[#1B2A4A]/80'
                          : 'border-[#243B5E] bg-[#0F1D36] hover:bg-[#1B2A4A]/50'
                    )}
                  >
                    {count > 0 && (
                      <div className="absolute -top-2 -right-2 flex h-7 w-7 items-center justify-center rounded-full bg-[#C5A55A] text-xs font-black text-[#0F1D36] shadow-md">
                        {count}
                      </div>
                    )}
                    <span className="text-5xl">{cat.emoji}</span>
                    <span className="mt-2 text-xl font-bold text-[#E8E0D0]">{cat.name}</span>
                    <span className="mt-0.5 text-sm text-[#8899B0]">{cat.sub}</span>
                    {cat.group === '가방' && hasBag && (
                      <div className="mt-1 flex h-5 w-5 items-center justify-center rounded-full bg-[#C5A55A]">
                        <Check className="h-3 w-3 text-[#0F1D36]" />
                      </div>
                    )}
                  </button>
                )
              })}
            </div>

            {/* Notice */}
            <div className="mt-6 rounded-xl bg-[#1B2A4A]/60 border border-[#C5A55A]/30 p-3 flex items-start gap-2">
              <Info className="h-4 w-4 text-[#C5A55A] shrink-0 mt-0.5" />
              <div className="text-xs text-[#E8E0D0]/80 space-y-1">
                <p>표시된 가격은 기본 가격이며, 제품 상태에 따라 운영자가 가격을 조정할 수 있습니다.</p>
                <p>✨ 단독 세탁을 원하시는 일반 제품도 명품 코스를 선택해주세요.</p>
                <p>💡 {PREMIUM_WARNING}</p>
              </div>
            </div>
          </FadeIn>
        )}

        {/* ── Step 2: Item Selection for Category ── */}
        {step === 2 && selectedCategory && (
          <FadeIn className="px-4 py-4">
            {/* Category header with back button */}
            <div className="flex items-center gap-3 mb-4">
              <button type="button" onClick={() => setStep(1)}
                className="flex min-h-[56px] min-w-[56px] items-center justify-center rounded-xl border border-[#243B5E] bg-[#0F1D36] active:bg-[#1B2A4A]">
                <ArrowLeft className="h-6 w-6 text-[#C5A55A]" />
              </button>
              <div className="flex-1">
                <h2 className="text-xl font-bold text-[#E8E0D0]">
                  {getGroupEmoji(selectedCategory)} {selectedCategory}
                </h2>
              </div>
            </div>

            {/* Item list */}
            <div className="space-y-3">
              {/* Bag toggle for 특수 category */}
              {selectedCategory === '특수' && (
                <button type="button" onClick={() => setHasBag(!hasBag)}
                  className={cn('flex w-full min-h-[56px] items-center gap-4 rounded-2xl border-2 p-5 text-left transition-colors',
                    hasBag ? 'border-[#C5A55A] bg-[#1B2A4A]' : 'border-[#243B5E] bg-[#0F1D36]')}>
                  <span className="text-3xl">👜</span>
                  <div className="flex-1">
                    <p className="text-lg font-bold">가방</p>
                    <p className="text-sm text-[#C5A55A]">별도 견적</p>
                  </div>
                  {hasBag && <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#C5A55A]"><Check className="h-5 w-5 text-[#0F1D36]" /></div>}
                </button>
              )}

              {getGroupItems(selectedCategory).map((item) => {
                const stdQty = getQty(item.id, 'standard')
                const premQty = getQty(item.id, 'premium')
                const totalQty = item.hasCourseToggle ? stdQty + premQty : (cart[cartKey(item.id, 'standard')]?.quantity ?? 0)
                const selected = totalQty > 0
                const stdEntry = cart[cartKey(item.id, 'standard')]
                const premEntry = cart[cartKey(item.id, 'premium')]
                const emoji = getItemEmoji(selectedCategory, item.name)

                return (
                  <div key={item.id} className={cn('rounded-2xl border-2 p-5 transition-colors',
                    selected ? 'border-[#C5A55A] bg-[#1B2A4A]/80' : 'border-[#243B5E] bg-[#0F1D36]')}>

                    {/* Item name row */}
                    <div className="flex items-center gap-3 mb-3">
                      <span className="text-3xl">{emoji}</span>
                      <p className="text-lg font-bold text-[#E8E0D0] flex-1">{item.name}</p>
                      {item.addon && (
                        <span className="text-xs text-[#8899B0] bg-[#1B2A4A] rounded-lg px-2 py-1">
                          {item.addonLabel}
                        </span>
                      )}
                    </div>

                    {item.hasCourseToggle ? (
                      <div className="space-y-2.5">
                        {/* Standard row */}
                        <div className="flex items-center gap-2 rounded-xl bg-[#0F1D36]/60 px-4 py-3">
                          <span className={cn(
                            'rounded-full px-3 py-1 text-xs font-bold transition-colors',
                            stdQty > 0 ? 'bg-[#8899B0] text-[#0F1D36]' : 'bg-[#0F1D36] text-[#8899B0] border border-[#243B5E]'
                          )}>일반</span>
                          <span className="flex-1 text-lg text-[#8899B0]">{formatWon(getItemPrice(item, 'standard', stdEntry?.hasAddon ?? false))}</span>
                          <button type="button" onClick={() => updateQty(item.id, 'standard', -1)}
                            className="flex h-14 w-14 min-h-[56px] min-w-[56px] items-center justify-center rounded-xl border border-[#C5A55A]/30 bg-[#0F1D36] text-[#C5A55A] active:bg-[#243B5E]">
                            <Minus className="h-5 w-5" />
                          </button>
                          <span className="w-8 text-center text-lg font-bold">{stdQty}</span>
                          <button type="button" onClick={() => updateQty(item.id, 'standard', 1)}
                            className="flex h-14 w-14 min-h-[56px] min-w-[56px] items-center justify-center rounded-xl border border-[#C5A55A]/30 bg-[#0F1D36] text-[#C5A55A] active:bg-[#243B5E]">
                            <Plus className="h-5 w-5" />
                          </button>
                        </div>

                        {/* Premium row */}
                        <div className="flex items-center gap-2 rounded-xl bg-[#C5A55A]/10 px-4 py-3">
                          <span className={cn(
                            'rounded-full px-3 py-1 text-xs font-bold transition-all duration-300',
                            premQty > 0 ? 'bg-gradient-to-r from-[#C5A55A] to-[#D4C17C] text-[#0F1D36] shadow-md shadow-[#C5A55A]/30' : 'bg-[#0F1D36] text-[#C5A55A] border border-[#C5A55A]/30'
                          )}>명품</span>
                          <span className="flex-1 text-lg text-[#C5A55A]/70">{formatWon(getItemPrice(item, 'premium', premEntry?.hasAddon ?? false))}</span>
                          <button type="button" onClick={() => updateQty(item.id, 'premium', -1)}
                            className="flex h-14 w-14 min-h-[56px] min-w-[56px] items-center justify-center rounded-xl border border-[#C5A55A]/30 bg-[#0F1D36] text-[#C5A55A] active:bg-[#243B5E]">
                            <Minus className="h-5 w-5" />
                          </button>
                          <span className="w-8 text-center text-lg font-bold">{premQty}</span>
                          <button type="button" onClick={() => updateQty(item.id, 'premium', 1)}
                            className="flex h-14 w-14 min-h-[56px] min-w-[56px] items-center justify-center rounded-xl border border-[#C5A55A]/30 bg-[#0F1D36] text-[#C5A55A] active:bg-[#243B5E]">
                            <Plus className="h-5 w-5" />
                          </button>
                        </div>

                        {/* Addon toggles */}
                        {item.addon && stdQty > 0 && (
                          <button type="button" onClick={() => toggleAddon(item.id, 'standard')}
                            className={cn('flex w-full min-h-[56px] items-center gap-2 rounded-xl px-4 py-3 text-sm',
                              stdEntry?.hasAddon ? 'bg-[#C5A55A]/20 text-[#C5A55A]' : 'bg-[#0F1D36]/50 text-[#8899B0]')}>
                            <div className={cn('h-5 w-5 rounded border-2 flex items-center justify-center', stdEntry?.hasAddon ? 'border-[#C5A55A] bg-[#C5A55A]' : 'border-[#243B5E]')}>
                              {stdEntry?.hasAddon && <Check className="h-3 w-3 text-[#0F1D36]" />}
                            </div>
                            [일반] {item.addonLabel} (+{formatWon(item.addonPrice ?? 0)})
                          </button>
                        )}
                        {item.addon && premQty > 0 && (
                          <button type="button" onClick={() => toggleAddon(item.id, 'premium')}
                            className={cn('flex w-full min-h-[56px] items-center gap-2 rounded-xl px-4 py-3 text-sm',
                              premEntry?.hasAddon ? 'bg-[#C5A55A]/20 text-[#C5A55A]' : 'bg-[#0F1D36]/50 text-[#8899B0]')}>
                            <div className={cn('h-5 w-5 rounded border-2 flex items-center justify-center', premEntry?.hasAddon ? 'border-[#C5A55A] bg-[#C5A55A]' : 'border-[#243B5E]')}>
                              {premEntry?.hasAddon && <Check className="h-3 w-3 text-[#0F1D36]" />}
                            </div>
                            [명품] {item.addonLabel} (+{formatWon((item.addonPrice ?? 0) * 3)})
                          </button>
                        )}
                      </div>
                    ) : (
                      /* No course toggle (special items) */
                      <div className="flex items-center gap-2 rounded-xl bg-[#0F1D36]/60 px-4 py-3">
                        <span className="flex-1 text-lg text-[#C5A55A]">{formatWon(item.basePrice)}</span>
                        <button type="button" onClick={() => updateQty(item.id, 'standard', -1)}
                          className="flex h-14 w-14 min-h-[56px] min-w-[56px] items-center justify-center rounded-xl border border-[#C5A55A]/30 bg-[#0F1D36] text-[#C5A55A] active:bg-[#243B5E]">
                          <Minus className="h-5 w-5" />
                        </button>
                        <span className="w-8 text-center text-lg font-bold">{cart[cartKey(item.id, 'standard')]?.quantity ?? 0}</span>
                        <button type="button" onClick={() => updateQty(item.id, 'standard', 1)}
                          className="flex h-14 w-14 min-h-[56px] min-w-[56px] items-center justify-center rounded-xl border border-[#C5A55A]/30 bg-[#0F1D36] text-[#C5A55A] active:bg-[#243B5E]">
                          <Plus className="h-5 w-5" />
                        </button>
                      </div>
                    )}

                    {/* Stain / Process buttons - show when quantity > 0 */}
                    {selected && (
                      <div className="mt-3 flex gap-2">
                        {(() => {
                          const key = item.hasCourseToggle
                            ? (stdQty > 0 ? cartKey(item.id, 'standard') : cartKey(item.id, 'premium'))
                            : cartKey(item.id, 'standard')
                          const entry = cart[key]
                          const hasStains = entry?.stains?.length > 0
                          const hasProc = entry?.hasProcess
                          return (
                            <>
                              <button type="button" onClick={() => setStainPopupKey(stainPopupKey === key ? null : key)}
                                className={cn('flex-1 min-h-[56px] rounded-xl py-3 text-sm font-bold border-2 transition-colors',
                                  hasStains ? 'bg-red-600 text-white border-red-500 shadow-lg shadow-red-900/30' : 'border-[#C5A55A]/40 text-[#C5A55A] bg-[#0F1D36] active:bg-[#243B5E]')}>
                                {hasStains ? `🔴 얼룩 ${entry.stains.length}종` : '🔍 얼룩 있어요'}
                              </button>
                              <button type="button" onClick={() => toggleItemProcess(key)}
                                className={cn('flex-1 min-h-[56px] rounded-xl py-3 text-sm font-bold border-2 transition-colors',
                                  hasProc ? 'bg-blue-600 text-white border-blue-500 shadow-lg shadow-blue-900/30' : 'border-[#C5A55A]/40 text-[#C5A55A] bg-[#0F1D36] active:bg-[#243B5E]')}>
                                {hasProc ? '✨ 특수가공 요청' : '⚙️ 특수가공 요청'}
                              </button>
                            </>
                          )
                        })()}
                      </div>
                    )}

                    {/* Stain selection popup */}
                    {selected && (() => {
                      const key = item.hasCourseToggle
                        ? (stdQty > 0 ? cartKey(item.id, 'standard') : cartKey(item.id, 'premium'))
                        : cartKey(item.id, 'standard')
                      if (stainPopupKey !== key) return null
                      const entry = cart[key]
                      return (
                        <div className="mt-3 rounded-xl bg-[#0F1D36] p-4 space-y-2">
                          <p className="text-sm text-[#C5A55A] font-bold mb-2">얼룩 종류 선택 (복수 가능)</p>
                          <div className="grid grid-cols-3 gap-2">
                            {SIMPLE_STAINS.map((s) => {
                              const sel = entry?.stains?.includes(s.id)
                              return (
                                <button key={s.id} type="button" onClick={() => toggleItemStain(key, s.id)}
                                  className={cn('min-h-[56px] rounded-xl py-3 text-sm font-bold',
                                    sel ? 'bg-[#C5A55A] text-[#0F1D36]' : 'bg-[#1B2A4A] text-[#8899B0]')}>
                                  {s.emoji} {s.name}
                                </button>
                              )
                            })}
                          </div>
                          <p className="text-xs text-[#8899B0] mt-2">💡 얼룩 비용은 운영자가 제품 확인 후 책정하여 안내드립니다.</p>
                          <button type="button" onClick={() => setStainPopupKey(null)}
                            className="w-full min-h-[56px] rounded-xl bg-[#C5A55A] py-3 text-base font-bold text-[#0F1D36] mt-2">확인</button>
                        </div>
                      )
                    })()}
                  </div>
                )
              })}
            </div>
          </FadeIn>
        )}

        {/* ── Step 3: Customer Info + Review ── */}
        {step === 3 && (
          <FadeIn className="px-5 py-5 space-y-5">
            <h2 className="text-2xl font-black text-[#E8E0D0]">접수 내역 확인</h2>

            {/* Order summary card */}
            <div className="rounded-2xl bg-[#1B2A4A] border border-[#C5A55A]/20 p-5 space-y-3">
              {cartEntries.map((e) => {
                const item = [...regularItems, ...specialItems].find((i) => i.id === e.itemId)
                if (!item) return null
                const price = getItemPrice(item, e.course, e.hasAddon)
                const courseLabel = item.hasCourseToggle ? (e.course === 'premium' ? ' 명품' : ' 일반') : ''
                const addonLabel = e.hasAddon && item.addonLabel ? item.addonLabel : ''
                const emoji = getItemEmoji(item.group, item.name)
                const stainNames = e.stains.length > 0
                  ? e.stains.map((sid) => SIMPLE_STAINS.find((s) => s.id === sid)?.name ?? '').join(', ')
                  : ''
                return (
                  <div key={`${e.itemId}-${e.course}`}>
                    <div className="flex items-center justify-between text-lg">
                      <span className="text-[#E8E0D0]">
                        <span className="mr-2">{emoji}</span>
                        {item.name}{courseLabel} x{e.quantity}
                      </span>
                      <span className="font-bold text-[#E8E0D0]">{formatWon(price * e.quantity)}</span>
                    </div>
                    {(addonLabel || stainNames || e.hasProcess) && (
                      <div className="ml-8 mt-1 space-y-0.5">
                        {addonLabel && <p className="text-sm text-[#8899B0]">└ {addonLabel}</p>}
                        {stainNames && <p className="text-sm text-red-400">└ 얼룩: {stainNames}</p>}
                        {e.hasProcess && <p className="text-sm text-blue-400">└ 특수가공 요청</p>}
                      </div>
                    )}
                  </div>
                )
              })}
              {hasBag && (
                <div className="flex items-center justify-between text-lg">
                  <span className="text-[#E8E0D0]"><span className="mr-2">👜</span>가방</span>
                  <span className="font-bold text-[#C5A55A]">별도 견적</span>
                </div>
              )}
              <div className="h-px bg-[#243B5E]" />
              <div className="flex items-center justify-between pt-1">
                <span className="text-xl font-bold text-[#E8E0D0]">합계</span>
                <span className="text-2xl font-black text-[#C5A55A]">{formatWon(itemTotal)}</span>
              </div>
              {cartEntries.some((e) => e.stains.length > 0) && (
                <><div className="h-px bg-[#243B5E]" /><div className="text-sm text-[#C5A55A] pt-1">⚠️ 얼룩 제거 요청 품목이 있습니다. 운영자 확인 후 최종 금액을 안내드립니다.</div></>
              )}
              {cartEntries.some((e) => e.hasProcess) && (
                <><div className="h-px bg-[#243B5E]" /><div className="text-sm text-[#C5A55A] pt-1">✨ 특수가공 요청 품목이 있습니다. 운영자 확인 후 최종 금액을 안내드립니다.</div></>
              )}
            </div>

            {/* Price notice */}
            <div className="rounded-xl bg-[#1B2A4A] border border-[#243B5E] p-3 flex items-start gap-2">
              <Info className="h-4 w-4 text-[#8899B0] shrink-0 mt-0.5" />
              <p className="text-xs text-[#8899B0]">표시된 가격은 기본 가격이며, 제품 상태에 따라 운영자가 가격을 조정할 수 있습니다.</p>
            </div>

            {/* Customer info section */}
            <div className="space-y-4">
              <h3 className="text-xl font-bold text-[#C5A55A]">고객 정보</h3>
              <div>
                <label className="mb-1.5 flex items-center gap-2 text-sm font-bold text-[#C5A55A]">
                  <span className="text-lg">👤</span> 이름
                </label>
                <input type="text" value={customerName} onChange={(e) => setCustomerName(e.target.value)} placeholder="홍길동"
                  className="w-full min-h-[56px] rounded-2xl border-2 border-[#243B5E] bg-[#E8E0D0] px-5 py-4 text-xl text-[#0F1D36] placeholder:text-[#8899B0] focus:border-[#C5A55A] focus:outline-none" />
              </div>
              <div>
                <label className="mb-1.5 flex items-center gap-2 text-sm font-bold text-[#C5A55A]">
                  <span className="text-lg">📱</span> 휴대폰 번호
                </label>
                <input type="tel" value={formatPhoneNumber(customerPhone)}
                  onChange={(e) => {
                    const digits = e.target.value.replace(/[^0-9]/g, '')
                    setCustomerPhone(digits)
                  }}
                  placeholder="010-0000-0000" maxLength={13}
                  className="w-full min-h-[56px] rounded-2xl border-2 border-[#243B5E] bg-[#E8E0D0] px-5 py-4 text-xl tracking-wider text-[#0F1D36] placeholder:text-[#8899B0] focus:border-[#C5A55A] focus:outline-none" />
                <p className="mt-1 text-xs text-[#8899B0]">세탁 완료 시 카카오 알림톡으로 안내드립니다</p>
              </div>
              <div>
                <label className="mb-1.5 flex items-center gap-2 text-sm font-bold text-[#C5A55A]">
                  <span className="text-lg">📝</span> 기타 요청사항
                </label>
                <textarea value={customerNote} onChange={(e) => setCustomerNote(e.target.value)}
                  placeholder="특별히 주의할 부분" rows={2}
                  className="w-full min-h-[56px] rounded-2xl border-2 border-[#243B5E] bg-[#1B2A4A] px-5 py-4 text-base text-[#E8E0D0] placeholder:text-[#8899B0]/50 focus:border-[#C5A55A] focus:outline-none" />
              </div>
            </div>
          </FadeIn>
        )}
      </div>

      {/* Bottom bars */}
      {step === 1 && itemCount > 0 && (
        <BottomBar
          label={`${itemCount}개 품목 선택됨`}
          amount={itemTotal}
          buttonText="다음 →"
          onNext={() => setStep(3)}
          disabled={itemCount === 0}
        />
      )}
      {step === 2 && (
        <BottomBar
          label={`${itemCount}개 품목`}
          amount={itemTotal}
          buttonText={itemCount > 0 ? '다른 품목 더 추가' : '돌아가기'}
          onNext={() => setStep(1)}
          onBack={itemCount > 0 ? () => setStep(3) : undefined}
        />
      )}
      {step === 3 && (
        <BottomBar
          label="최종 확인"
          amount={itemTotal}
          buttonText={isSubmitting ? '접수 중...' : '접수 완료 →'}
          onNext={handleSubmit}
          onBack={() => setStep(1)}
          disabled={isSubmitting || !customerName.trim() || customerPhone.length < 10}
        />
      )}
    </div>
  )
}

export function KioskPage() {
  return (<CartProvider><KioskFlow /></CartProvider>)
}

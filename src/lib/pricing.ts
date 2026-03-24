// -- 코스 --

export type Course = 'standard' | 'premium'

export const PREMIUM_MULTIPLIER = 3.0

// -- 품목 --

export type ItemCategory = 'clothing' | 'shoes' | 'special' | 'bag'
export type MaterialAddon = 'wool_cashmere' | 'knit'

export interface ItemDef {
  readonly id: string
  readonly name: string
  readonly basePrice: number
  readonly category: ItemCategory
  readonly group: string
  readonly hasCourseToggle: boolean   // 일반/명품 선택 가능 여부
  readonly addon?: MaterialAddon      // 소재 추가금 옵션
  readonly addonPrice?: number        // 소재 추가금
  readonly addonLabel?: string        // 소재 추가금 라벨
}

// -- 상의 --

const TOPS: readonly ItemDef[] = [
  { id: 'c01', name: '반팔', basePrice: 8000, category: 'clothing', group: '상의', hasCourseToggle: true },
  { id: 'c02', name: '긴팔', basePrice: 8000, category: 'clothing', group: '상의', hasCourseToggle: true },
  { id: 'c03', name: '맨투맨', basePrice: 10000, category: 'clothing', group: '상의', hasCourseToggle: true },
  { id: 'c04', name: '후드', basePrice: 12000, category: 'clothing', group: '상의', hasCourseToggle: true },
  { id: 'c05', name: '셔츠', basePrice: 8000, category: 'clothing', group: '상의', hasCourseToggle: true },
  { id: 'c06', name: '블라우스', basePrice: 10000, category: 'clothing', group: '상의', hasCourseToggle: true },
  { id: 'c07', name: '니트', basePrice: 9000, category: 'clothing', group: '상의', hasCourseToggle: true },
  { id: 'c08', name: '가디건', basePrice: 10000, category: 'clothing', group: '상의', hasCourseToggle: true },
  { id: 'c09', name: '조끼', basePrice: 8000, category: 'clothing', group: '상의', hasCourseToggle: true },
  { id: 'c10', name: '넥타이', basePrice: 5000, category: 'clothing', group: '상의', hasCourseToggle: true },
  { id: 'c11', name: '스카프/머플러', basePrice: 10000, category: 'clothing', group: '상의', hasCourseToggle: true },
  { id: 'c12', name: '모자', basePrice: 12000, category: 'clothing', group: '상의', hasCourseToggle: true },
]

// -- 하의 --

const BOTTOMS: readonly ItemDef[] = [
  { id: 'c20', name: '바지', basePrice: 8000, category: 'clothing', group: '하의', hasCourseToggle: true },
  { id: 'c21', name: '청바지', basePrice: 10000, category: 'clothing', group: '하의', hasCourseToggle: true },
  { id: 'c22', name: '치마', basePrice: 8000, category: 'clothing', group: '하의', hasCourseToggle: true },
]

// -- 아우터 --

const OUTERWEAR: readonly ItemDef[] = [
  { id: 'c30', name: '자켓 (숏)', basePrice: 10000, category: 'clothing', group: '아우터', hasCourseToggle: true },
  { id: 'c31', name: '자켓 (하프)', basePrice: 13000, category: 'clothing', group: '아우터', hasCourseToggle: true },
  { id: 'c32', name: '코트 (숏)', basePrice: 20000, category: 'clothing', group: '아우터', hasCourseToggle: true, addon: 'wool_cashmere', addonPrice: 10000, addonLabel: '울/캐시미어 소재' },
  { id: 'c33', name: '코트 (하프)', basePrice: 25000, category: 'clothing', group: '아우터', hasCourseToggle: true, addon: 'wool_cashmere', addonPrice: 10000, addonLabel: '울/캐시미어 소재' },
  { id: 'c34', name: '코트 (롱)', basePrice: 30000, category: 'clothing', group: '아우터', hasCourseToggle: true, addon: 'wool_cashmere', addonPrice: 10000, addonLabel: '울/캐시미어 소재' },
  { id: 'c35', name: '패딩 (숏)', basePrice: 30000, category: 'clothing', group: '아우터', hasCourseToggle: true },
  { id: 'c36', name: '패딩 (하프)', basePrice: 35000, category: 'clothing', group: '아우터', hasCourseToggle: true },
  { id: 'c37', name: '패딩 (롱)', basePrice: 40000, category: 'clothing', group: '아우터', hasCourseToggle: true },
  { id: 'c38', name: '점퍼', basePrice: 20000, category: 'clothing', group: '아우터', hasCourseToggle: true },
]

// -- 정장/원피스 --

const FORMAL: readonly ItemDef[] = [
  { id: 'c40', name: '원피스 (숏)', basePrice: 18000, category: 'clothing', group: '정장/원피스', hasCourseToggle: true, addon: 'knit', addonPrice: 5000, addonLabel: '니트 소재' },
  { id: 'c41', name: '원피스 (롱)', basePrice: 20000, category: 'clothing', group: '정장/원피스', hasCourseToggle: true, addon: 'knit', addonPrice: 5000, addonLabel: '니트 소재' },
  { id: 'c42', name: '정장 (상하)', basePrice: 17000, category: 'clothing', group: '정장/원피스', hasCourseToggle: true },
]

// -- 신발 --

const SHOES: readonly ItemDef[] = [
  { id: 's01', name: '운동화', basePrice: 20000, category: 'shoes', group: '신발', hasCourseToggle: true },
  { id: 's02', name: '부츠', basePrice: 25000, category: 'shoes', group: '신발', hasCourseToggle: true },
]

// -- 특수 (코스 구분 없음) --

export const SPECIAL_ITEMS: readonly ItemDef[] = [
  { id: 'sp01', name: '가죽', basePrice: 120000, category: 'special', group: '특수', hasCourseToggle: false },
  { id: 'sp02', name: '스웨이드', basePrice: 150000, category: 'special', group: '특수', hasCourseToggle: false },
  { id: 'sp03', name: '모피', basePrice: 150000, category: 'special', group: '특수', hasCourseToggle: false },
  { id: 'sp04', name: '무스탕', basePrice: 150000, category: 'special', group: '특수', hasCourseToggle: false },
  { id: 'sp05', name: '스키복', basePrice: 70000, category: 'special', group: '특수', hasCourseToggle: false },
]

export const BAG_ITEM: ItemDef = {
  id: 'bag01', name: '가방', basePrice: 0, category: 'bag', group: '가방', hasCourseToggle: false,
}

// -- 모든 품목 --

export const ALL_REGULAR_ITEMS: readonly ItemDef[] = [...TOPS, ...BOTTOMS, ...OUTERWEAR, ...FORMAL, ...SHOES]

export const ALL_ITEMS: readonly ItemDef[] = [...ALL_REGULAR_ITEMS, ...SPECIAL_ITEMS]

// -- 카테고리 그룹 (탭용) --

export const ITEM_GROUPS = ['상의', '하의', '아우터', '정장/원피스', '신발', '특수'] as const

// -- 가격 계산 --

export function getItemPrice(item: ItemDef, course: Course, hasAddon: boolean = false): number {
  if (item.category === 'special' || item.category === 'bag') return item.basePrice
  const base = item.basePrice + (hasAddon && item.addonPrice ? item.addonPrice : 0)
  return course === 'premium' ? Math.round(base * PREMIUM_MULTIPLIER) : base
}

// -- 얼룩 --

export interface StainDef {
  readonly id: string
  readonly name: string
  readonly emoji: string
  readonly price: number
}

export const STAIN_NONE: StainDef = { id: 'stain-none', name: '얼룩 없음', emoji: '', price: 0 }

export const STAIN_OPTIONS: readonly StainDef[] = [
  { id: 'st01', name: '음식/소스', emoji: '', price: 5000 },
  { id: 'st02', name: '커피/차', emoji: '', price: 5000 },
  { id: 'st03', name: '혈액', emoji: '', price: 8000 },
  { id: 'st04', name: '기름/유분', emoji: '', price: 6000 },
  { id: 'st05', name: '잉크/볼펜', emoji: '', price: 7000 },
  { id: 'st06', name: '화장품/파운데이션', emoji: '', price: 5000 },
  { id: 'st07', name: '땀/황변', emoji: '', price: 6000 },
  { id: 'st08', name: '와인/음료', emoji: '', price: 6000 },
  { id: 'st09', name: '풀/흙', emoji: '', price: 5000 },
  { id: 'st10', name: '곰팡이', emoji: '', price: 10000 },
  { id: 'st11', name: '페인트/염료', emoji: '', price: 10000 },
  { id: 'st12', name: '녹', emoji: '', price: 8000 },
  { id: 'st13', name: '이염', emoji: '', price: 10000 },
  { id: 'st14', name: '오래된 얼룩 (1개월+)', emoji: '', price: 12000 },
  { id: 'st15', name: '기타 얼룩', emoji: '', price: 5000 },
]

export const STAIN_PRICE_NOTICE = '제품에 따라 얼룩 제거 비용은 운영자에 의해 변경될 수 있습니다.'

export const STAIN_NOTICE_NONE = '세탁 과정에서 기존에 보이지 않던 얼룩이 드러나는 경우가 있습니다. 이 경우 별도 안내 후 처리해드립니다.'

export const STAIN_NOTICE_SELECTED = '얼룩 제거는 소재, 염색 상태, 얼룩의 종류와 경과 시간에 따라 100% 제거가 어려울 수 있습니다. 세탁의달인은 최선을 다해 작업하며, 제거가 되지 않은 경우 얼룩 제거 비용의 50%만 청구됩니다.'

// -- 특수가공 --

export interface SpecialProcessDef {
  readonly id: string
  readonly name: string
  readonly emoji: string
  readonly variants: readonly { readonly label: string; readonly price: number }[]
}

export const ANTIBACTERIAL_NOTICE = '세탁의달인의 모든 세탁에는 항균/탈취 처리가 기본 포함되어 있습니다'

export const SPECIAL_PROCESSES: readonly SpecialProcessDef[] = [
  {
    id: 'proc-waterproof',
    name: '발수 가공',
    emoji: '',
    variants: [
      { label: '일반 신발', price: 20000 },
      { label: '명품 신발', price: 30000 },
      { label: '스키복/보드복', price: 80000 },
      { label: '가방', price: 60000 },
    ],
  },
  {
    id: 'proc-antistatic',
    name: '정전기 방지 가공',
    emoji: '',
    variants: [
      { label: '티셔츠/바지/니트류', price: 10000 },
      { label: '코트/패딩류', price: 20000 },
    ],
  },
]

// -- 문구 --

export const PREMIUM_WARNING = '고가의 제품은 명품 코스를 권장합니다. 일반 코스 선택 시 세탁이 제한될 수 있습니다.'

export const BAG_NOTICE = '가방은 제품 상태에 따라 가격이 달라집니다. 접수 후 직원이 확인하여 정확한 금액을 안내드립니다.'

// -- 개인정보 마스킹 --

export function maskName(name: string): string {
  if (name.length <= 1) return name
  if (name.length === 2) return name[0] + 'x'
  return name[0] + 'x'.repeat(name.length - 2) + name[name.length - 1]
}

export function maskPhone(phone: string): string {
  if (phone.length < 8) return phone
  const last4 = phone.slice(-4)
  const first3 = phone.slice(0, 3)
  return `${first3}-xxxx-${last4}`
}

export function maskPhoneFull(phone: string): string {
  if (phone.length < 8) return phone
  return phone.slice(0, 3) + '-xxxx-' + phone.slice(-4)
}

import type { SVGProps, ReactElement } from 'react'

type IconComponent = (props: SVGProps<SVGSVGElement>) => ReactElement

const defaultProps: SVGProps<SVGSVGElement> = {
  xmlns: 'http://www.w3.org/2000/svg',
  width: 28,
  height: 28,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.5,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
}

function icon(fn: (p: SVGProps<SVGSVGElement>) => ReactElement): IconComponent {
  return (props) => fn({ ...defaultProps, ...props })
}

// ─── Item Icons ───

const Suit = icon((p) => (
  <svg {...p}>
    <path d="M12 2L8 6v4l-4 2v8h16v-8l-4-2V6l-4-4z" />
    <path d="M12 2v20" />
    <path d="M9 6l3 3 3-3" />
  </svg>
))

const Pants = icon((p) => (
  <svg {...p}>
    <path d="M6 2h12v6l-2 14h-3l-1-10-1 10H8L6 8V2z" />
    <path d="M6 8h12" />
  </svg>
))

const Skirt = icon((p) => (
  <svg {...p}>
    <path d="M8 2h8v4l2 16H6L8 6V2z" />
    <path d="M8 6h8" />
    <path d="M12 6v16" />
  </svg>
))

const Necktie = icon((p) => (
  <svg {...p}>
    <path d="M10 2h4l1 4-3 4-3-4 1-4z" />
    <path d="M9 6l3 16 3-16" />
  </svg>
))

const Blouse = icon((p) => (
  <svg {...p}>
    <path d="M8 2l-4 4v4l4 2v10h8V12l4-2V6l-4-4" />
    <path d="M8 2h8" />
    <path d="M10 2v4c0 1 1 2 2 2s2-1 2-2V2" />
  </svg>
))

const Coat = icon((p) => (
  <svg {...p}>
    <path d="M8 2l-4 5v15h16V7l-4-5" />
    <path d="M8 2h8" />
    <path d="M12 2v20" />
    <circle cx="10" cy="14" r="0.5" fill="currentColor" />
    <circle cx="10" cy="17" r="0.5" fill="currentColor" />
  </svg>
))

const CoatLong = icon((p) => (
  <svg {...p}>
    <path d="M8 1l-4 5v16h16V6l-4-5" />
    <path d="M8 1h8" />
    <path d="M12 1v21" />
    <path d="M4 12h4" />
    <path d="M16 12h4" />
    <circle cx="10" cy="10" r="0.5" fill="currentColor" />
    <circle cx="10" cy="14" r="0.5" fill="currentColor" />
    <circle cx="10" cy="18" r="0.5" fill="currentColor" />
  </svg>
))

const TrenchCoat = icon((p) => (
  <svg {...p}>
    <path d="M7 2l-3 4v16h16V6l-3-4" />
    <path d="M7 2h10" />
    <path d="M12 2v20" />
    <path d="M7 10h10" />
    <circle cx="10" cy="14" r="0.5" fill="currentColor" />
    <circle cx="10" cy="17" r="0.5" fill="currentColor" />
  </svg>
))

const DownVest = icon((p) => (
  <svg {...p}>
    <path d="M8 2l-2 3v15h12V5l-2-3" />
    <path d="M8 2h8" />
    <path d="M6 8h12" />
    <path d="M6 12h12" />
    <path d="M6 16h12" />
  </svg>
))

const DownLight = icon((p) => (
  <svg {...p}>
    <path d="M8 2l-4 4v14h16V6l-4-4" />
    <path d="M8 2h8" />
    <path d="M4 8h16" />
    <path d="M4 12h16" />
    <path d="M4 16h16" />
  </svg>
))

const DownPadding = icon((p) => (
  <svg {...p}>
    <path d="M7 2l-4 4v16h18V6l-4-4" />
    <path d="M7 2h10" />
    <path d="M3 7h18" />
    <path d="M3 11h18" />
    <path d="M3 15h18" />
    <path d="M3 19h18" />
  </svg>
))

const DownHeavy = icon((p) => (
  <svg {...p}>
    <path d="M6 1l-4 5v16h20V6l-4-5" />
    <path d="M6 1h12" />
    <path d="M2 6h20" />
    <path d="M2 10h20" />
    <path d="M2 14h20" />
    <path d="M2 18h20" />
    <path d="M12 1v3" />
  </svg>
))

const Hanbok = icon((p) => (
  <svg {...p}>
    <path d="M8 2c0 0 2 2 4 2s4-2 4-2" />
    <path d="M8 2l-2 6h12l-2-6" />
    <path d="M6 8l-2 14h16L18 8" />
    <path d="M12 8v5" />
    <path d="M10 8c0 2 1 3 2 3s2-1 2-3" />
  </svg>
))

const LeatherJacket = icon((p) => (
  <svg {...p}>
    <path d="M8 2l-4 4v8l4 2v6h8v-6l4-2V6l-4-4" />
    <path d="M8 2h8" />
    <path d="M4 10h16" />
    <path d="M12 2v6" />
    <path d="M9 10l3 3 3-3" />
  </svg>
))

const Mustang = icon((p) => (
  <svg {...p}>
    <path d="M7 2l-4 5v15h18V7l-4-5" />
    <path d="M7 2h10" />
    <path d="M3 7c2 0 3 1 3 3v2c0 2-1 3-3 3" />
    <path d="M21 7c-2 0-3 1-3 3v2c0 2 1 3 3 3" />
    <path d="M12 2v6" />
  </svg>
))

const FurCoat = icon((p) => (
  <svg {...p}>
    <path d="M7 2l-4 5v15h18V7l-4-5" />
    <path d="M7 2h10" />
    <path d="M12 2v5" />
    <path d="M5 9c1-1 2 0 3-1s1-2 3-1" />
    <path d="M13 9c1-1 2 0 3-1s1-2 3-1" />
    <path d="M5 14c1-1 2 0 3-1s1-2 3-1" />
    <path d="M13 14c1-1 2 0 3-1s1-2 3-1" />
  </svg>
))

const KidSneaker = icon((p) => (
  <svg {...p}>
    <path d="M3 16v2c0 1 1 2 2 2h12c2 0 4-1 4-3v-1H3z" />
    <path d="M3 16l2-6h8l1 2h7v4" />
    <path d="M7 14v2" />
    <path d="M10 14v2" />
    <circle cx="8" cy="11" r="1" />
  </svg>
))

const Sneaker = icon((p) => (
  <svg {...p}>
    <path d="M2 16v2c0 1.5 1 3 3 3h13c2 0 4-1.5 4-3v-2H2z" />
    <path d="M2 16l3-8h9l1 3h7v5" />
    <path d="M7 14v2" />
    <path d="M10 14v2" />
    <path d="M13 14v2" />
  </svg>
))

const LuxuryShoe = icon((p) => (
  <svg {...p}>
    <path d="M3 17v1c0 1.5 1 3 3 3h12c2 0 3-1.5 3-3v-1" />
    <path d="M3 17l2-5c1-2 2-3 4-3h6c2 0 3 1 4 3l2 5" />
    <path d="M8 14h8" />
    <path d="M12 9v5" />
    <circle cx="12" cy="7" r="1.5" />
  </svg>
))

const LuxurySuede = icon((p) => (
  <svg {...p}>
    <path d="M4 14l2-4c1-2 3-4 6-4s5 2 6 4l2 4" />
    <path d="M4 14v3c0 2 1 4 3 4h10c2 0 3-2 3-4v-3" />
    <path d="M8 14h8" />
    <path d="M12 6v8" />
    <path d="M9 10l3-1 3 1" />
  </svg>
))

const Hat = icon((p) => (
  <svg {...p}>
    <path d="M4 15h16" />
    <path d="M6 15c0-5 3-9 6-9s6 4 6 9" />
    <path d="M2 15c0 1 1 3 3 3h14c2 0 3-2 3-3" />
  </svg>
))

const SkiSuit = icon((p) => (
  <svg {...p}>
    <path d="M8 2l-4 4v6h4v10h8V12h4V6l-4-4" />
    <path d="M8 2h8" />
    <path d="M12 2v6" />
    <path d="M4 8h16" />
    <path d="M10 12h4" />
  </svg>
))

const Other = icon((p) => (
  <svg {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="M9 9c0-2 1.5-3 3-3s3 1 3 3c0 1.5-1 2-2 2.5V13" />
    <circle cx="12" cy="16" r="0.5" fill="currentColor" />
  </svg>
))

// ─── Category Icons ───

const CatAll = icon((p) => (
  <svg {...p}>
    <rect x="3" y="3" width="7" height="7" rx="1" />
    <rect x="14" y="3" width="7" height="7" rx="1" />
    <rect x="3" y="14" width="7" height="7" rx="1" />
    <rect x="14" y="14" width="7" height="7" rx="1" />
  </svg>
))

const CatClothing = icon((p) => (
  <svg {...p}>
    <path d="M8 2l-4 4v4l4 2v10h8V12l4-2V6l-4-4" />
    <path d="M8 2h8" />
  </svg>
))

const CatOuterwear = icon((p) => (
  <svg {...p}>
    <path d="M8 2l-4 5v15h16V7l-4-5" />
    <path d="M8 2h8" />
    <path d="M12 2v20" />
  </svg>
))

const CatPadding = icon((p) => (
  <svg {...p}>
    <path d="M7 2l-4 4v16h18V6l-4-4" />
    <path d="M7 2h10" />
    <path d="M3 8h18" />
    <path d="M3 13h18" />
    <path d="M3 18h18" />
  </svg>
))

const CatHanbok = icon((p) => (
  <svg {...p}>
    <path d="M8 3c0 0 2 2 4 2s4-2 4-2" />
    <path d="M8 3l-2 5h12l-2-5" />
    <path d="M6 8l-2 14h16L18 8" />
  </svg>
))

const CatLeather = icon((p) => (
  <svg {...p}>
    <path d="M8 2l-4 4v8l4 2v6h8v-6l4-2V6l-4-4" />
    <path d="M8 2h8" />
    <path d="M4 10h16" />
  </svg>
))

const CatShoes = icon((p) => (
  <svg {...p}>
    <path d="M2 16v2c0 1.5 1 3 3 3h13c2 0 4-1.5 4-3v-2H2z" />
    <path d="M2 16l3-8h9l1 3h7v5" />
  </svg>
))

const CatLuxury = icon((p) => (
  <svg {...p}>
    <path d="M12 2l2 5h5l-4 3.5 1.5 5L12 13l-4.5 2.5L9 10.5 5 7h5l2-5z" />
  </svg>
))

const CatOther = icon((p) => (
  <svg {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="M8 12h8" />
    <path d="M12 8v8" />
  </svg>
))

const CatAmount = icon((p) => (
  <svg {...p}>
    <path d="M12 2v20" />
    <path d="M8 6h8c2 0 3 1.5 3 3s-1 3-3 3H7c-2 0-3 1.5-3 3s1 3 3 3h10" />
  </svg>
))

// ─── Mappings ───

const ITEM_ICON_MAP: Record<string, IconComponent> = {
  '양복': Suit,
  '자켓': LeatherJacket,
  '바지': Pants,
  '스커트': Skirt,
  '넥타이': Necktie,
  '블라우스': Blouse,
  '코트': Coat,
  '코트(롱)': CoatLong,
  '바바리코트': TrenchCoat,
  '오리털조끼': DownVest,
  '오리털경량': DownLight,
  '오리털패딩': DownPadding,
  '오리털헤비': DownHeavy,
  '한복(여)': Hanbok,
  '한복(남)': Hanbok,
  '한복(폴리)여': Hanbok,
  '한복(폴리)남': Hanbok,
  '가죽점퍼': LeatherJacket,
  '무스탕': Mustang,
  '모피(소)': FurCoat,
  '모피(롱)': FurCoat,
  '아동운동화': KidSneaker,
  '운동화': Sneaker,
  '명품신발': LuxuryShoe,
  '명품스웨이드': LuxurySuede,
  '모자': Hat,
  '스키복(2-pcs)': SkiSuit,
  '기타': Other,
}

const CATEGORY_ICON_MAP: Record<string, IconComponent> = {
  '전체': CatAll,
  '의류': CatClothing,
  '외투': CatOuterwear,
  '패딩': CatPadding,
  '한복': CatHanbok,
  '가죽': CatLeather,
  '신발': CatShoes,
  '명품': CatLuxury,
  '기타': CatOther,
  '금액': CatAmount,
}

export function getItemIcon(name: string): IconComponent | null {
  return ITEM_ICON_MAP[name] ?? null
}

export function getCategoryIcon(group: string): IconComponent | null {
  return CATEGORY_ICON_MAP[group] ?? null
}

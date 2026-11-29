type P = { size?: number; className?: string }
const S = ({ size = 20, className, children }: P & { children: React.ReactNode }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">{children}</svg>
)
export const ArrowRight = (p: P) => <S {...p}><path d="M5 12h14M13 6l6 6-6 6" /></S>
export const ArrowLeft = (p: P) => <S {...p}><path d="M19 12H5M11 6l-6 6 6 6" /></S>
export const ArrowUpRight = (p: P) => <S {...p}><path d="M7 17 17 7M8 7h9v9" /></S>
export const Plus = (p: P) => <S {...p}><path d="M12 5v14M5 12h14" /></S>
export const Minus = (p: P) => <S {...p}><path d="M5 12h14" /></S>
export const Close = (p: P) => <S {...p}><path d="M6 6l12 12M18 6 6 18" /></S>
export const Check = (p: P) => <S {...p}><path d="m5 12.5 4.5 4.5L19 7.5" /></S>
export const Trash = (p: P) => <S {...p}><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2" /></S>
export const Phone = (p: P) => <S {...p}><path d="M6.6 3.5h2.2l1.6 4.2-2 1.5a12 12 0 0 0 6.4 6.4l1.5-2 4.2 1.6v2.2a2.2 2.2 0 0 1-2.4 2.2A17 17 0 0 1 4.4 5.9a2.2 2.2 0 0 1 2.2-2.4Z" /></S>
export const Home = (p: P) => <S {...p}><path d="M4 11.2 12 4.500l8 6.700V19a1.500 1.500 0 0 1-1.500 1.500h-13A1.500 1.500 0 0 1 4 19zM9.500 20.500v-5a2.500 2.500 0 0 1 5 0v5" /></S>
export const Camera = (p: P) => <S {...p}><path d="M4 8.500h3.200l1.500-2.500h6.600l1.500 2.500H20a1.500 1.500 0 0 1 1.500 1.500v8.500A1.500 1.500 0 0 1 20 20H4a1.500 1.500 0 0 1-1.500-1.500V10A1.500 1.500 0 0 1 4 8.500Z" /><circle cx="12" cy="13.800" r="3.600" /></S>
export const Chevron = (p: P) => <S {...p}><path d="m9.500 6 6 6-6 6" /></S>
export const ChevronL = (p: P) => <S {...p}><path d="m14.500 6-6 6 6 6" /></S>
export const Bag = (p: P) => <S {...p}><path d="M5.500 8.500h13l1 11.500h-15zM8.800 8.500V7.200a3.200 3.200 0 0 1 6.400 0v1.300" /></S>
export const Pin = (p: P) => <S {...p}><path d="M12 21s6.500-6 6.500-11.300a6.500 6.500 0 1 0-13 0C5.500 15 12 21 12 21Z" /><circle cx="12" cy="9.800" r="2.300" /></S>
export const Grid = (p: P) => <S {...p}><rect x="4" y="4" width="6.800" height="6.800" rx="1.800" /><rect x="13.200" y="4" width="6.800" height="6.800" rx="1.800" /><rect x="4" y="13.200" width="6.800" height="6.800" rx="1.800" /><rect x="13.200" y="13.200" width="6.800" height="6.800" rx="1.800" /></S>
export const Facebook = (p: P) => <S {...p}><path d="M14.500 21v-7.500h2.700l.6-3.300h-3.300V8.300c0-1 .5-1.800 1.900-1.800h1.500V3.400A17 17 0 0 0 15.600 3c-2.700 0-4.300 1.600-4.300 4.500v2.700H8.300v3.300h3V21" /></S>
export const Instagram = (p: P) => <S {...p}><rect x="3.500" y="3.500" width="17" height="17" rx="5" /><circle cx="12" cy="12" r="4" /><path d="M16.900 7.100h.01" /></S>
export const TikTok = (p: P) => <S {...p}><path d="M13.500 3.500v11.600a3.900 3.900 0 1 1-3.900-3.900M13.500 3.500c.3 2.700 2.100 4.500 5 4.700" /></S>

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
/** bare și o săgeată: preț crescător, descrescător sau niciunul */
export const Sort = ({ dir, ...p }: P & { dir?: 'sus' | 'jos' }) => (
  <S {...p}>{dir === 'sus' ? <path d="M7 19V5M3.500 8.500 7 5l3.500 3.500M14 7h2.500M14 12h4.500M14 17h6.500" /> : dir === 'jos' ? <path d="M7 5v14M3.500 15.500 7 19l3.500-3.500M14 7h6.500M14 12h4.500M14 17h2.500" /> : <path d="M8 19V5M4.500 8.500 8 5l3.500 3.500M16 5v14M12.500 15.500 16 19l3.500-3.500" />}</S>
)
export const Mail = (p: P) => <S {...p}><rect x="3.500" y="5.500" width="17" height="13" rx="2.500" /><path d="m4.500 7.500 7.500 6 7.500-6" /></S>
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
/** semnele aplicațiilor, pline, ca să se recunoască și mici */
const F = ({ size = 20, className, children }: P & { children: React.ReactNode }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">{children}</svg>
)
export const WhatsApp = (p: P) => <F {...p}><path d="M12 2.2a9.7 9.7 0 0 0-8.3 14.7L2.3 21.8l5-1.3A9.7 9.7 0 1 0 12 2.2Zm0 1.8a7.9 7.9 0 1 1-4 14.7l-.4-.2-2.7.7.7-2.6-.2-.4A7.9 7.9 0 0 1 12 4Zm-3.3 3.7c-.2 0-.5.1-.7.4-.3.3-.9.9-.9 2.1s.9 2.4 1 2.6c.2.2 1.8 2.8 4.5 3.8 2.2.9 2.7.7 3.1.6.5 0 1.6-.6 1.8-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.6-.3l-1.8-.9c-.2-.1-.4-.1-.6.1l-.8 1c-.2.2-.3.2-.6.1a7 7 0 0 1-3.5-3.1c-.2-.3 0-.4.1-.5l.5-.5.2-.5v-.4L9.7 8c-.2-.3-.4-.3-.6-.3Z" /></F>
export const Telegram = (p: P) => <F {...p}><path d="M21.6 4.3c.3-1.2-.5-1.7-1.3-1.4L2.6 9.8c-1.2.5-1.2 1.1-.2 1.4l4.5 1.4 10.5-6.6c.5-.3.9-.1.6.2l-8.5 7.7-.3 4.6c.5 0 .7-.2.9-.4l2.2-2.1 4.5 3.3c.8.5 1.4.2 1.6-.7Z" /></F>
export const Viber = (p: P) => (
  <F {...p}>
    <path fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" d="M12 2.8c6.1 0 8.7 2.3 8.7 8.1s-2.6 8.1-8.7 8.1l-1.5-.1-3 3.1v-3.7c-3-1-4.2-3.4-4.2-7.4 0-5.8 2.6-8.1 8.7-8.1Z" />
    <path d="M9 6.5c-.3-.4-.7-.5-1.1-.2-.6.3-1.4.9-1.5 1.6-.2 1.1.5 2.7 1.7 4.3a11.5 11.5 0 0 0 3.3 2.9c1.1.6 2.2 1.1 2.8.9.7-.2 1.2-.9 1.5-1.4.2-.4.2-.8-.1-1.1l-1.7-1.2c-.4-.2-.8-.2-1.1.1l-.5.6c-.2.2-.6.1-.6.1-1.9-.5-2.4-2.5-2.4-2.5s-.1-.4.1-.6l.6-.5c.3-.3.3-.7.1-1.1Z" />
    <path fill="none" stroke="currentColor" strokeWidth="1.15" strokeLinecap="round" d="M12.3 5.9c2.9.1 5 2.2 5.1 5.1M12.4 8c1.7.1 2.8 1.2 2.9 2.9M12.5 10c.6 0 .9.3.9.9" />
  </F>
)
export const TikTok = (p: P) => <S {...p}><path d="M13.500 3.500v11.600a3.900 3.900 0 1 1-3.900-3.900M13.500 3.500c.3 2.700 2.100 4.500 5 4.700" /></S>

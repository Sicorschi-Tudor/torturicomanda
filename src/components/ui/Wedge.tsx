import { cuts, roundPoly } from '@/lib/wedge'

export function Wedge({ cut = 'urca', color = 'var(--gri)', className, r = 22 }: { cut?: keyof typeof cuts; color?: string; className?: string; r?: number }) {
  return <svg className={className} viewBox="0 0 600 600" aria-hidden="true"><path d={roundPoly(cuts[cut], r)} fill={color} /></svg>
}

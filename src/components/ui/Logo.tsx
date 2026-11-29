import { site } from '@/config/site'
import s from './logo.module.css'

/** Monograma: C-ul e un tort văzut de sus, din care s-a tăiat o felie; în el, T. */
export function Logo({ className }: { className?: string }) {
  return (
    <span className={`${s.logo} ${className ?? ''}`}>
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <circle cx="50" cy="50" r="48.5" fill="var(--logo-plin, transparent)" stroke="currentColor" strokeWidth="2" />
        <g fill="var(--logo-litera, currentColor)">
          <path d="M74.51 29.43A32 32 0 1 0 74.51 70.57L73.86 70.02A29.2 29.2 0 1 1 73.86 29.98Z" />
          <path transform="translate(39.59 66.50) scale(0.04459 -0.04459)" d="M530 662Q530 603 544 570H528Q517 591 512 625Q505 661 493 682Q481 702 444 716Q407 730 333 730Q320 730 304 728V60Q304 40 314 30Q325 19 344 19Q360 19 379 25V0H154V25Q174 19 189 19Q208 19 218 30Q229 40 229 60V728Q213 730 201 730Q127 730 90 716Q53 702 41 682Q29 661 22 625Q17 591 6 570H-10Q4 603 4 662Q4 692 1 711L-2 740H536L533 711Q530 692 530 662Z" stroke="var(--logo-litera, currentColor)" strokeWidth="14" />
        </g>
      </svg>
      <span>{site.name}</span>
    </span>
  )
}

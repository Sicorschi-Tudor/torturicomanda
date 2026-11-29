import { site } from '@/config/site'

/** Monogramă în cerc și numele, în fontul de titlu. La alt nume se înlocuiește conturul literei. */
export function Logo({ className }: { className?: string }) {
  return (
    <span className={className} style={{ display: 'inline-flex', alignItems: 'center', gap: 14 }}>
      <svg width="46" height="46" viewBox="0 0 100 100" aria-hidden="true">
        <circle cx="50" cy="50" r="48.5" fill="var(--logo-plin, transparent)" stroke="currentColor" strokeWidth="2" />
        <path transform="translate(30.98 73.00) scale(0.06216 -0.06216)" d="M572 237Q572 157 532.5 103.5Q493 50 430.5 25Q368 0 299 0H40V25Q59 19 74 19Q113 19 115 60V680Q113 721 74 721Q59 721 40 715V740H283Q378 740 447.5 702Q517 664 517 574Q517 531 490.5 495.5Q464 460 427 438.5Q390 417 361 415Q359 415 359 414Q359 413 361 413Q397 410 446.5 391.5Q496 373 534 334Q572 295 572 237ZM190 425H324Q364 425 406 452Q448 479 448 562Q449 647 401.5 688.5Q354 730 285 730Q234 730 190 722ZM491 223Q491 287 465 328Q439 369 401 387Q363 405 324 405H190V114Q190 69 201.5 46Q213 23 230.5 16.5Q248 10 273 10Q344 10 393 38.5Q442 67 466.5 115.5Q491 164 491 223Z" fill="var(--logo-litera, currentColor)" />
      </svg>
      <span style={{ fontFamily: 'var(--font-titlu)', fontSize: '1.55rem', lineHeight: 1, letterSpacing: '0.04em' }}>{site.name}</span>
    </span>
  )
}

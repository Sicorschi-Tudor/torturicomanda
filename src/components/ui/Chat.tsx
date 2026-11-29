'use client'
import { realSocial, site } from '@/config/site'
import { useLang } from '@/i18n/client'
import { Facebook, Instagram, Telegram, TikTok, Viber, WhatsApp } from './icons'

const icons = { viber: Viber, whatsapp: WhatsApp, telegram: Telegram } as const
type Id = keyof typeof icons

const socials: Record<string, typeof Facebook> = { Facebook, Instagram, TikTok }
/** Legăturile spre Instagram, Facebook și TikTok. */
export function SocialLinks({ className, size = 20, iconOnly }: { className?: string; size?: number; iconOnly?: boolean }) {
  return (
    <>
      {realSocial().map((x) => {
        const Ic = socials[x.label]
        return <a key={x.label} data-ui className={className} href={x.href} target="_blank" rel="noopener noreferrer" aria-label={x.label}>{Ic && <Ic size={size} />}{(!iconOnly || !Ic) && <span>{x.label}</span>}</a>
      })}
    </>
  )
}

/** Legăturile de Viber, WhatsApp și Telegram, pe același număr. */
export function ChatLinks({ className, size = 20, iconOnly }: { className?: string; size?: number; iconOnly?: boolean }) {
  const { t } = useLang()
  return (
    <>
      {site.chat.map((c) => {
        const Ic = icons[c.id as Id]
        // viber:// deschide aplicația, deci nu are nevoie de filă nouă
        const out = c.href.startsWith('https') ? { target: '_blank', rel: 'noopener noreferrer' } : {}
        return <a key={c.id} data-ui className={className} href={c.href} {...out} aria-label={t('Scrie-ne pe {app}', { app: c.label })}><Ic size={size} />{!iconOnly && <span>{c.label}</span>}</a>
      })}
    </>
  )
}

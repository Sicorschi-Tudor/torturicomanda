import type { ComponentProps, ReactNode } from 'react'
import { TLink } from '@/components/shell/Glaze'
import { Chevron } from './icons'

type Extra = { tone?: 'negru' | 'lumina' | 'clar'; small?: boolean; wide?: boolean; icon?: ReactNode | false }
const cls = ({ tone = 'negru', small, wide }: Extra, more?: string) => ['btn', tone !== 'negru' && tone, small && 'mic', wide && 'lat', more].filter(Boolean).join(' ')
const Ic = ({ icon }: { icon?: ReactNode | false }) => (icon === false ? null : <span className="ic" aria-hidden="true">{icon ?? <Chevron size={18} />}</span>)

export function Btn({ tone, small, wide, icon, children, className, ...p }: Extra & ComponentProps<'button'>) {
  return <button className={cls({ tone, small, wide }, className)} {...p}><span>{children}</span><Ic icon={icon} /></button>
}
export function BtnLink({ tone, small, wide, icon, children, className, ...p }: Extra & ComponentProps<typeof TLink>) {
  return <TLink className={cls({ tone, small, wide }, className)} {...p}><span>{children}</span><Ic icon={icon} /></TLink>
}

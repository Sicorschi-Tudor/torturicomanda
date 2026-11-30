'use client'
import { useState } from 'react'
import { WEIGHTS } from '@/data/greutati'
import { useLang } from '@/i18n/client'
import { pick, plainMin, weightFor } from '@/content/facts'
import { BtnLink } from '@/components/ui/Btn'
import { Minus, Plus } from '@/components/ui/icons'
import s from './pagini.module.css'

/** Câți invitați → ce greutate și de la ce preț. */
export function Calculator() {
  const { lang, kg, lei } = useLang()
  const [n, setN] = useState(10)
  const [g, setG] = useState(140)
  const people = Math.min(200, Math.max(1, n || 1))
  const w = weightFor(people, g)
  const sizes: [number, string][] = [[100, pick(lang, 'Mică, 100 g', 'Маленькая, 100 г')], [140, pick(lang, 'Obișnuită, 140 g', 'Обычная, 140 г')], [180, pick(lang, 'Generoasă, 180 g', 'Большая, 180 г')]]
  const step = (d: number) => setN(Math.min(200, Math.max(1, people + d)))
  return (
    <div className={s.calc}>
      <div>
        <label htmlFor="inv">{pick(lang, 'Câți invitați ai?', 'Сколько гостей?')}
          <span className={s.count}>
            <button type="button" className="rotund" onClick={() => step(-1)} aria-label={pick(lang, 'Mai puțini', 'Меньше')}><Minus size={18} /></button>
            <input id="inv" type="number" inputMode="numeric" min={1} max={200} value={n || ''} onChange={(e) => setN(Math.min(200, Number(e.target.value.replace(/\D/g, ''))))} />
            <button type="button" className="rotund" onClick={() => step(1)} aria-label={pick(lang, 'Mai mulți', 'Больше')}><Plus size={18} /></button>
          </span>
        </label>
        <div className={s.seg} role="group" aria-label={pick(lang, 'Cât de mare e porția', 'Размер порции')}>{sizes.map(([x, t]) => <button type="button" key={x} aria-pressed={g === x} onClick={() => setG(x)}>{t}</button>)}</div>
      </div>
      <output aria-live="polite" htmlFor="inv">
        {w ? (
          <>
            <span className={s.big}>{kg(w)}</span>
            <span className={s.text}>{pick(lang, `De la ${lei(plainMin(w))}, tort simplu cu text. Decorul se adaugă.`, `От ${lei(plainMin(w))} за простой торт с надписью. Декор считается отдельно.`)}</span>
          </>
        ) : (
          <>
            <span className={s.big}>{kg(Math.ceil((people * g) / 500) / 2)}</span>
            <span className={s.text}>{pick(lang, `E mai mult de ${kg(WEIGHTS[WEIGHTS.length - 1])}: facem un tort pe etaje sau mai multe torturi. Prețul ți-l spunem la telefon.`, `Это больше ${kg(WEIGHTS[WEIGHTS.length - 1])}: сделаем ярусный торт или несколько тортов. Цену назовём по телефону.`)}</span>
          </>
        )}
        <span><BtnLink small href={w ? '/torturi' : '/contact'}>{w ? pick(lang, 'Alege tortul', 'Выбрать торт') : pick(lang, 'Scrie-ne', 'Написать нам')}</BtnLink></span>
      </output>
    </div>
  )
}

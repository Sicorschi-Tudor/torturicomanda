import { MesajeView, mesajeMeta } from '@/views/pagini'

export const metadata = mesajeMeta('ru')
export default function Page() {
  return <MesajeView lang="ru" />
}

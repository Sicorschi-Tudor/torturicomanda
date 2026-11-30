import { MesajeView, mesajeMeta } from '@/views/pagini'

export const metadata = mesajeMeta('ro')
export default function Page() {
  return <MesajeView lang="ro" />
}

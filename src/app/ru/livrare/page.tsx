import { LivrareView, livrareMeta } from '@/views/pagini'

export const metadata = livrareMeta('ru')
export default function Page() {
  return <LivrareView lang="ru" />
}

import { LivrareView, livrareMeta } from '@/views/pagini'

export const metadata = livrareMeta('ro')
export default function Page() {
  return <LivrareView lang="ro" />
}

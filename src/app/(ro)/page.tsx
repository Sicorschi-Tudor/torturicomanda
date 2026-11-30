import { HomeView, homeMeta } from '@/views/home'

export const metadata = homeMeta('ro')
export default function Page() {
  return <HomeView lang="ro" />
}

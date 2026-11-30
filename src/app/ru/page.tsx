import { HomeView, homeMeta } from '@/views/home'

export const metadata = homeMeta('ru')
export default function Page() {
  return <HomeView lang="ru" />
}

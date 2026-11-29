import { fontsRu } from '../fonts-ru'
import { Shell, siteMeta, siteViewport } from '@/views/shell'

export const metadata = siteMeta('ru')
export const viewport = siteViewport
export default function Layout({ children }: { children: React.ReactNode }) {
  return <Shell lang="ru" fonts={fontsRu}>{children}</Shell>
}

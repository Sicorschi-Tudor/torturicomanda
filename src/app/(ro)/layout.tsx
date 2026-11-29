import { fonts } from '../fonts'
import { Shell, siteMeta, siteViewport } from '@/views/shell'

export const metadata = siteMeta('ro')
export const viewport = siteViewport
export default function Layout({ children }: { children: React.ReactNode }) {
  return <Shell lang="ro" fonts={fonts}>{children}</Shell>
}

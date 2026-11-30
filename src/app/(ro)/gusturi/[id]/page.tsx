import { GustView, gustMeta, gustParams } from '@/views/pagini'

type P = { params: Promise<{ id: string }> }
export const generateStaticParams = gustParams
export const generateMetadata = (p: P) => gustMeta('ro', p)
export default function Page(p: P) {
  return <GustView lang="ro" {...p} />
}

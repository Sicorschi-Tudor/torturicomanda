import { TortView, tortMeta, tortParams, type SlugParams } from '@/views/tort'

export const generateStaticParams = tortParams
export const generateMetadata = (p: SlugParams) => tortMeta('ro', p)
export default function Page(p: SlugParams) {
  return <TortView lang="ro" {...p} />
}

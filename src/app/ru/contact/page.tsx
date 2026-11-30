import { ContactView, contactMeta } from '@/views/pagini'

export const metadata = contactMeta('ru')
export default function Page() {
  return <ContactView lang="ru" />
}

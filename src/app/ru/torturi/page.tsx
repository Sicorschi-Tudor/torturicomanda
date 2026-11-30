import { TorturiView, torturiMeta } from '@/views/torturi'

export const metadata = torturiMeta('ru')
export default function Page() {
  return <TorturiView lang="ru" />
}

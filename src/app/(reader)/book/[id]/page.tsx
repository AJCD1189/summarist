import { AppShell } from '../../app-shell'
import { BookDetails } from '../../library-views'

type Props = {
  params: Promise<{ id: string }>
  searchParams: Promise<{ sample?: string | string[] }>
}

export default async function Page({ params, searchParams }: Props) {
  const [{ id }, { sample: sampleParam }] = await Promise.all([params, searchParams])
  const sample = sampleParam === '1'
  return <AppShell sample={sample}><BookDetails id={id} sample={sample} /></AppShell>
}

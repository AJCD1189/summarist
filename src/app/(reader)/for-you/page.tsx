import { AppShell } from '../app-shell'
import { ForYou } from '../library-views'

export default async function Page({ searchParams }: { searchParams: Promise<{ sample?: string | string[] }> }) {
  const sample = (await searchParams).sample === '1'
  return <AppShell sample={sample}><ForYou sample={sample} /></AppShell>
}

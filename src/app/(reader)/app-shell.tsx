import Link from 'next/link'
import type { ReactNode } from 'react'
import { Sidebar } from './sidebar'
import { BookSearch } from './book-search'

export function AppShell({ sample, children }: { sample: boolean; children: ReactNode }) {
  return (
    <div className="reader-app">
      <header>
        <nav aria-label="Main navigation">
          <Link className="wordmark" href={sample ? '/for-you?sample=1' : '/for-you'}>Summarist</Link>
          <BookSearch key={String(sample)} sample={sample} />
          <Link className="mode-link" href={sample ? '/for-you' : '/for-you?sample=1'}>
            {sample ? 'Switch to live books' : 'View sample books'}
          </Link>
        </nav>
      </header>
      <div className="reader-body">
        <Sidebar key={sample ? "sample" : "live"} sample={sample} />
        <main>
        {sample && <p className="sample-banner">Sample books are displayed for offline testing.</p>}
        {children}
        </main>
      </div>
    </div>
  )
}

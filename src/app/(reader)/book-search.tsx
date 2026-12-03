'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { bookHref, searchBooks, type Book } from './books'

type SearchResult = { query: string; books: Book[]; failed?: never } | { query: string; failed: true; books?: never }

export function BookSearch({ sample }: { sample: boolean }) {
  const [input, setInput] = useState('')
  const [result, setResult] = useState<SearchResult | null>(null)
  const [open, setOpen] = useState(false)
  const query = input.trim()
  const current = result?.query === query ? result : null

  useEffect(() => {
    if (!open || !query) return
    const controller = new AbortController()
    const timer = window.setTimeout(async () => {
      try {
        const books = await searchBooks(query, controller.signal, sample)
        if (!controller.signal.aborted) setResult({ query, books })
      } catch {
        if (!controller.signal.aborted) setResult({ query, failed: true })
      }
    }, 300)

    return () => {
      window.clearTimeout(timer)
      controller.abort()
    }
  }, [open, query, sample])

  return (
    <div className="book-search" role="search" aria-label="Books"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false)
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape') setOpen(false)
      }}
    >
      <label className="sr-only" htmlFor="book-search">Search by title or author</label>
      <input
        id="book-search"
        type="search"
        autoComplete="off"
        placeholder="Search by title or author"
        aria-controls={open && query ? 'book-results' : undefined}
        value={input}
        onFocus={() => setOpen(true)}
        onChange={(event) => {
          const value = event.target.value
          if (value.trim() !== query) setResult(null)
          setInput(value)
          setOpen(true)
        }}
      />
      {open && query && (
        <div className="search-results" id="book-results">
          {!current && <p role="status"><span className="search-skeleton" aria-hidden="true" /> Searching books…</p>}
          {current?.failed && <p role="status">Search is unavailable. Try again in a moment.</p>}
          {current?.books?.length === 0 && <p role="status">No books found.</p>}
          {Boolean(current?.books?.length) && (
            <ul aria-label="Search results">
              {current?.books?.map((book) => (
                <li key={book.id}>
                  <Link href={bookHref(book.id, sample)} onClick={() => setOpen(false)}>
                    <strong>{book.title}</strong>
                    <span>{book.author}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  )
}

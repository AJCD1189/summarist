const API = 'https://us-central1-summaristt.cloudfunctions.net/'

export type Category = 'selected' | 'recommended' | 'suggested'

export type Book = {
  id: string
  title: string
  author: string
  status?: Category
  subTitle?: string
  imageLink?: string
  audioLink?: string
  summary?: string
  color?: string
  subscriptionRequired?: boolean
  bookDescription?: string
  authorDescription?: string
}

export const categories: { key: Category; name: string }[] = [
  { key: 'selected', name: 'Selected book' },
  { key: 'recommended', name: 'Recommended books' },
  { key: 'suggested', name: 'Suggested books' },
]

const sampleBooks: Book[] = [
  { id: 'sample-focus', status: 'selected', title: 'Make Space for Focus', author: 'Jordan Reed', subTitle: 'Build a routine that protects your best working hours.', color: '#dfad67' },
  { id: 'sample-habits', status: 'recommended', title: 'Start Smaller', author: 'Riley Chen', subTitle: 'Use small repeatable steps to build better habits.', color: '#8eb3a4', summary: 'Choose a habit that takes less than two minutes. Attach it to a routine you already follow.\n\nWhen the small version feels automatic, expand it gradually. Keep a simple record so you can see your progress.' },
  { id: 'sample-listen', status: 'recommended', title: 'The Art of Listening', author: 'Morgan Ellis', subTitle: 'Ask better questions and leave room for the answer.', color: '#cfa495', summary: 'Ask a clear question and give the other person time to answer.', subscriptionRequired: true },
  { id: 'sample-attention', status: 'suggested', title: 'Spend Your Attention Well', author: 'Avery Singh', subTitle: 'Choose where your time and attention go.', color: '#a9b2d5' },
  { id: 'sample-recovery', status: 'suggested', title: 'Room to Recover', author: 'Casey Brooks', subTitle: 'Make rest a regular part of the workweek.', color: '#c0c589' },
]

async function request(endpoint: string, params: Record<string, string>, signal: AbortSignal) {
  const url = new URL(endpoint, API)
  url.search = new URLSearchParams(params).toString()
  const response = await fetch(url, { signal: AbortSignal.any([signal, AbortSignal.timeout(10000)]) })
  if (!response.ok) throw new Error('Book request failed')
  return response.json()
}

export async function getBooks(status: string, signal: AbortSignal, sample: boolean): Promise<Book[]> {
  if (sample) return sampleBooks.filter((book) => book.status === status)
  const result = await request('getBooks', { status }, signal)
  if (Array.isArray(result)) return result
  if (status === 'selected' && result?.id) return [result]
  throw new Error('Unexpected book list')
}

export async function getBook(id: string, signal: AbortSignal, sample: boolean): Promise<Book> {
  const book = sample
    ? sampleBooks.find((book) => book.id === id)
    : await request('getBook', { id }, signal)
  if (!book?.id) throw new Error('Book not found')
  return book
}

function normalizeSearch(text: string) {
  return text.toLowerCase().replace(/['’‘]/g, '').replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ').trim()
}

function matchBooks(books: Book[], query: string) {
  const term = normalizeSearch(query)
  if (!term) return []

  return books.filter(({ title, author }) =>
    normalizeSearch(title).includes(term) || normalizeSearch(author).includes(term),
  )
}

export async function searchBooks(query: string, signal: AbortSignal, sample: boolean): Promise<Book[]> {
  if (sample) return matchBooks(sampleBooks, query)

  const result = await request('getBooksByAuthorOrTitle', { search: query }, signal)
  if (!Array.isArray(result)) throw new Error('Unexpected search results')
  if (result.length || !normalizeSearch(query)) return result

  // The search endpoint can miss titles whose punctuation differs from the query.
  const shelves = await Promise.allSettled(categories.map(({ key }) => getBooks(key, signal, false)))
  signal.throwIfAborted()
  const books = shelves.flatMap((shelf) => shelf.status === 'fulfilled' ? shelf.value : [])
  const matches = matchBooks(books, query)
  return [...new Map(matches.map((book) => [book.id, book])).values()]
}

export function bookHref(id: string, sample: boolean) {
  return `/book/${encodeURIComponent(id)}${sample ? '?sample=1' : ''}`
}

export function playerHref(id: string, sample: boolean, mode: 'read' | 'listen') {
  return `/player/${encodeURIComponent(id)}?mode=${mode}${sample ? '&sample=1' : ''}`
}

'use client'

import Link from 'next/link'
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { useAuthSession } from '../../components/auth'
import { useLibrary } from '../../components/library'
import { useSubscription } from '../../components/subscription'
import { AudioPlayer, formatDuration } from './audio-player'
import { bookHref, categories, getBook, getBooks, playerHref, type Book } from './books'

type Mode = { sample: boolean }

type RequestResult<T> = {
  key: string
  sample: boolean
  attempt: number
} & ({ data: T; failed?: never } | { failed: true; data?: never })

function useRequest<T>(load: (key: string, signal: AbortSignal, sample: boolean) => Promise<T>, key: string, sample: boolean) {
  const [attempt, setAttempt] = useState(0)
  const [result, setResult] = useState<RequestResult<T> | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    load(key, controller.signal, sample).then(
      (data) => {
        if (!controller.signal.aborted) setResult({ key, sample, attempt, data })
      },
      () => {
        if (!controller.signal.aborted) setResult({ key, sample, attempt, failed: true })
      },
    )
    return () => controller.abort()
  }, [load, key, sample, attempt])

  const current = result?.key === key && result.sample === sample && result.attempt === attempt
    ? result
    : null
  return { result: current, retry: () => setAttempt((count) => count + 1) }
}

export function BookCover({ book }: { book: Book }) {
  return (
    <div className="cover" style={{ '--cover-color': book.color } as CSSProperties}>
      <span aria-hidden="true">{book.title}</span>
      {book.imageLink && (
        <img src={book.imageLink} alt="" onError={(event) => { event.currentTarget.hidden = true }} />
      )}
    </div>
  )
}

function BookCard({ book, sample }: Mode & { book: Book }) {
  return (
    <Link className="book-card" href={bookHref(book.id, sample)}>
      <BookCover key={book.imageLink} book={book} />
      <div>
        {book.subscriptionRequired && <span className="premium">Premium</span>}
        <h3>{book.title}</h3>
        <p className="author">{book.author}</p>
        <p className="description">{book.subTitle}</p>
        {book.audioLink && <BookDuration key={book.audioLink} src={book.audioLink} />}
      </div>
    </Link>
  )
}

function ErrorNotice({ sample, retry }: Mode & { retry: () => void }) {
  return (
    <div className="notice" role="alert">
      <p>We couldn’t load the {sample ? 'sample' : 'live'} book data.</p>
      <button onClick={retry}>Retry</button>
      {!sample && <Link href="/for-you?sample=1">View sample books</Link>}
    </div>
  )
}

function Shelf({ category, sample }: Mode & { category: (typeof categories)[number] }) {
  const { result, retry } = useRequest(getBooks, category.key, sample)
  return (
    <section aria-labelledby={category.key}>
      <h2 id={category.key}>{category.name}</h2>
      {!result && (
        <div className="shelf" role="status">
          <span className="sr-only">Loading {category.name.toLowerCase()}</span>
          <div className="skeleton" aria-hidden="true" />
          {category.key !== 'selected' && <div className="skeleton" aria-hidden="true" />}
        </div>
      )}
      {result?.failed && <ErrorNotice sample={sample} retry={retry} />}
      {result?.data?.length === 0 && <p>No books available in this section.</p>}
      {Boolean(result?.data?.length) && (
        <div className={category.key === 'selected' ? 'featured' : 'shelf'}>
          {result?.data?.map((book) => <BookCard key={book.id} book={book} sample={sample} />)}
        </div>
      )}
    </section>
  )
}

export function ForYou({ sample }: Mode) {
  return (
    <>
      <div className="page-heading">
        <h1>For you</h1>
        <p>Find your next book summary.</p>
      </div>
      {categories.map((category) => <Shelf key={category.key} category={category} sample={sample} />)}
    </>
  )
}

export function BookDetails({ id, sample }: Mode & { id: string }) {
  const { result, retry } = useRequest(getBook, id, sample)
  const book = result?.data
  return (
    <>
      <Link className="back" href={sample ? '/for-you?sample=1' : '/for-you'}>← For you</Link>
      {!result && <div className="skeleton" role="status"><span className="sr-only">Loading book details</span></div>}
      {result?.failed && <ErrorNotice sample={sample} retry={retry} />}
      {book && (
        <article className="book-detail">
          <BookCover key={book.imageLink} book={book} />
          <div>
            {book.subscriptionRequired && <span className="premium">Premium</span>}
            <h1>{book.title}</h1>
            <p className="author">{book.author}</p>
            <p>{book.subTitle}</p>
            {book.audioLink && <BookDuration key={book.audioLink} src={book.audioLink} />}
            <BookActions book={book} sample={sample} />
            <SaveBook key={book.id} book={book} sample={sample} />
            {book.bookDescription && <><h2>About the book</h2><p>{book.bookDescription}</p></>}
            {book.authorDescription && <><h2>About the author</h2><p>{book.authorDescription}</p></>}
          </div>
        </article>
      )}
    </>
  )
}


const durations = new Map<string, number>()

function BookDuration({ src }: { src: string }) {
  const label = useRef<HTMLSpanElement>(null)
  const [duration, setDuration] = useState(() => durations.get(src))

  useEffect(() => {
    if (duration !== undefined || !label.current) return
    const audio = new Audio()
    audio.preload = 'metadata'

    function release() {
      audio.removeAttribute('src')
      audio.load()
    }

    audio.onloadedmetadata = () => {
      if (Number.isFinite(audio.duration)) {
        durations.set(src, audio.duration)
        setDuration(audio.duration)
      }
      release()
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        observer.disconnect()
        audio.src = src
      }
    }, { rootMargin: '100px' })
    observer.observe(label.current)
    return () => {
      observer.disconnect()
      audio.onloadedmetadata = null
      if (audio.hasAttribute('src')) release()
    }
  }, [src, duration])

  return (
    <span ref={label} className="book-duration">
      {duration !== undefined && <span>Audio {formatDuration(duration)}</span>}
    </span>
  )
}

function BookActions({ book, sample }: Mode & { book: Book }) {
  const { ready, user, openLogin } = useAuthSession()
  const subscription = useSubscription(Boolean(book.subscriptionRequired))
  const actions: { label: string; mode: 'read' | 'listen' }[] = []
  if (book.summary?.trim()) actions.push({ label: 'Read', mode: 'read' })
  if (book.audioLink?.trim()) actions.push({ label: 'Listen', mode: 'listen' })

  return (
    <div className="reader-actions">
      {actions.map(({ label, mode }) => {
        const href = playerHref(book.id, sample, mode)
        if (user && subscription.loading) {
          return <button key={mode} type="button" className="reader-action" disabled>{label}</button>
        }
        return user
          ? <Link key={mode} className="reader-action" href={book.subscriptionRequired && !subscription.paid && !subscription.error ? '/choose-plan' : href}>{label}</Link>
          : <button key={mode} type="button" className="reader-action" disabled={!ready} onClick={() => openLogin(href)}>{label}</button>
      })}
    </div>
  )
}


function useShelfAction(book: Book, sample: boolean, shelf: 'saved' | 'finished') {
  const library = useLibrary()
  const { user } = useAuthSession()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const state = library[shelf]
  const marked = Boolean(state?.books.some((entry) => entry.id === book.id && entry.sample === sample))

  async function change(remove = false) {
    if (!user || busy) return
    setBusy(true)
    setError('')
    try {
      await library.update(shelf, book, sample, remove)
    } catch {
      setError('The library update failed. Check your connection and try again.')
    } finally {
      setBusy(false)
    }
  }

  return { busy, error, marked, change }
}

function SaveBook({ book, sample }: Mode & { book: Book }) {
  const { ready, user, openLogin } = useAuthSession()
  const action = useShelfAction(book, sample, 'saved')

  return (
    <div className="reader-library-control">
      <button type="button" className="reader-action" disabled={!ready || action.busy} onClick={() => {
        if (!user) openLogin(bookHref(book.id, sample))
        else void action.change(action.marked)
      }}>
        {action.marked ? 'Remove from My Library' : 'Add title to My Library'}
      </button>
      {action.error && <p className="library-action-error" role="alert">{action.error}</p>}
    </div>
  )
}

export function MyLibrary() {
  const { ready, user, openLogin } = useAuthSession()
  const library = useLibrary()
  const sections = [
    { name: 'Saved books', state: library.saved, empty: 'Save a book from its details page to find it here.' },
    { name: 'Finished books', state: library.finished, empty: 'Finish an audiobook or mark a summary as finished to find it here.' },
  ]

  return (
    <>
      <h1>My Library</h1>
      {!ready ? (
        <div className="skeleton" role="status"><span className="sr-only">Loading library</span></div>
      ) : !user ? (
        <div className="reader-access">
          <p>Log in to see your saved and finished books.</p>
          <button type="button" className="reader-action" onClick={() => openLogin('/library')}>Login</button>
        </div>
      ) : sections.map(({ name, state, empty }) => (
        <section key={name}>
          <h2>{name}</h2>
          {!state && <div className="skeleton" role="status"><span className="sr-only">Loading {name.toLowerCase()}</span></div>}
          {state?.error && <p role="alert">{state.error}</p>}
          {state && !state.error && (state.books.length ? (
            <div className="library-grid">
              {state.books.map((book) => <BookCard key={`${book.sample}:${book.id}`} book={book} sample={book.sample} />)}
            </div>
          ) : <p>{empty}</p>)}
        </section>
      ))}
    </>
  )
}

export function PlayerPage({ id, sample, mode }: Mode & { id: string; mode: 'read' | 'listen' }) {
  const { result, retry } = useRequest(getBook, id, sample)
  const { ready, user, openLogin } = useAuthSession()
  const book = result?.data
  const subscription = useSubscription(Boolean(book?.subscriptionRequired))

  return (
    <article className="reader-player">
      <Link className="back" href={bookHref(id, sample)}>← Book details</Link>
      {(!result || !ready) && <div className="skeleton" role="status"><span className="sr-only">Loading summary</span></div>}
      {result?.failed && <ErrorNotice sample={sample} retry={retry} />}
      {book && ready && (
        <>
          <h1>{book.title}</h1>
          <p className="author">{book.author}</p>
          {!user ? (
            <div className="reader-access">
              <p>Log in to read or listen to this summary.</p>
              <button type="button" className="reader-action" onClick={() => openLogin(playerHref(book.id, sample, mode))}>Login</button>
            </div>
          ) : book.subscriptionRequired && !subscription.paid ? (
            <div className="reader-access">
              <h2>Premium summary</h2>
              {subscription.loading ? <p role="status">Checking your subscription…</p> : <>
                {subscription.error ? <p role="alert">{subscription.error}</p> : <p>A Premium subscription is required to read or listen to this book.</p>}
                <div className="reader-actions"><Link className="reader-action" href="/choose-plan">View plans</Link></div>
              </>}
            </div>
          ) : <ReadingContent key={book.id} book={book} sample={sample} mode={mode} />}
        </>
      )}
    </article>
  )
}

function ReadingContent({ book, sample, mode }: Mode & { book: Book; mode: 'read' | 'listen' }) {
  const [fontSize, setFontSize] = useState(18)
  const action = useShelfAction(book, sample, 'finished')

  function finish() {
    if (!action.marked) void action.change()
  }

  return (
    <>
      <div className="reader-actions">
        {mode === 'read' && book.audioLink && (
          <Link className="reader-action" href={playerHref(book.id, sample, 'listen')}>Listen</Link>
        )}
        {mode === 'listen' && book.summary?.trim() && (
          <Link className="reader-action" href={playerHref(book.id, sample, 'read')}>Read</Link>
        )}
        <button type="button" className="reader-action" onClick={finish} disabled={action.busy || action.marked}>
          {action.marked ? 'Finished' : 'Mark as finished'}
        </button>
      </div>
      {action.error && <p className="library-action-error" role="alert">{action.error}</p>}
      {mode === 'listen' && (book.audioLink
        ? <AudioPlayer key={book.audioLink} src={book.audioLink} onFinished={finish} />
        : <p>Audio is unavailable for this book.</p>)}
      {book.summary?.trim() ? (
        <section className="reader-summary" aria-labelledby="summary-title">
          <div className="reader-summary-header">
            <h2 id="summary-title">Summary</h2>
            <div className="reader-font-controls" role="group" aria-label="Summary text size">
              <button type="button" onClick={() => setFontSize(fontSize - 2)} disabled={fontSize <= 14} aria-label="Decrease text size">A−</button>
              <button type="button" onClick={() => setFontSize(fontSize + 2)} disabled={fontSize >= 26} aria-label="Increase text size">A+</button>
            </div>
          </div>
          <p style={{ fontSize }}>{book.summary}</p>
        </section>
      ) : mode === 'read' && <p>A text summary is unavailable for this book.</p>}
    </>
  )
}

"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { useAuthSession } from "./auth";
import type { Book } from "../app/(reader)/books";

type Shelf = "saved" | "finished";
export type StoredBook = Pick<Book, "id" | "title" | "author" | "subTitle" | "imageLink" | "color" | "subscriptionRequired"> & {
  sample: boolean;
  updatedAt: number;
};

type ShelfState = {
  uid: string;
  books: StoredBook[];
  error?: string;
};

type Library = {
  saved: ShelfState | null;
  finished: ShelfState | null;
  update: (shelf: Shelf, book: Book, sample: boolean, remove?: boolean) => Promise<void>;
};

const shelves: Shelf[] = ["saved", "finished"];
const LibraryContext = createContext<Library | null>(null);

async function libraryClient() {
  const [db, { auth }] = await Promise.all([import("firebase/firestore"), import("../lib/firebase")]);
  return { db, firestore: db.getFirestore(auth.app) };
}

export function LibraryProvider({ children }: { children: ReactNode }) {
  const { user } = useAuthSession();
  const uid = user?.uid;
  const [state, setState] = useState<Partial<Record<Shelf, ShelfState>>>({});

  useEffect(() => {
    if (!uid) return;
    let cancelled = false;
    let unsubscribe: (() => void)[] = [];
    const updateShelf = (shelf: Shelf, books: StoredBook[], error?: string) => {
      if (!cancelled) setState((previous) => ({ ...previous, [shelf]: { uid, books, error } }));
    };

    libraryClient().then(({ db, firestore }) => {
      if (cancelled) return;
      unsubscribe = shelves.map((shelf) =>
        db.onSnapshot(db.collection(firestore, "users", uid, shelf), (snapshot) => {
          const books = snapshot.docs.map((doc) => doc.data() as StoredBook);
          books.sort((first, second) => second.updatedAt - first.updatedAt);
          updateShelf(shelf, books);
        }, () => updateShelf(shelf, [], "My Library couldn’t load. Check your Firestore setup and try again.")),
      );
    }).catch(() => {
      for (const shelf of shelves) updateShelf(shelf, [], "My Library couldn’t connect. Try refreshing this page.");
    });

    return () => {
      cancelled = true;
      for (const stop of unsubscribe) stop();
    };
  }, [uid]);

  async function update(shelf: Shelf, book: Book, sample: boolean, remove = false) {
    if (!uid) throw new Error("Sign-in required");
    const { db, firestore } = await libraryClient();
    const id = `${sample ? "sample" : "live"}:${encodeURIComponent(book.id)}`;
    const ref = db.doc(firestore, "users", uid, shelf, id);

    if (remove) {
      await db.deleteDoc(ref);
      return;
    }

    const entry: StoredBook = {
      id: book.id,
      title: book.title,
      author: book.author,
      subTitle: book.subTitle ?? "",
      imageLink: book.imageLink ?? "",
      color: book.color ?? "",
      subscriptionRequired: Boolean(book.subscriptionRequired),
      sample,
      updatedAt: Date.now(),
    };
    await db.setDoc(ref, entry);
  }

  return (
    <LibraryContext.Provider value={{
      saved: uid && state.saved?.uid === uid ? state.saved : null,
      finished: uid && state.finished?.uid === uid ? state.finished : null,
      update,
    }}>
      {children}
    </LibraryContext.Provider>
  );
}

export function useLibrary() {
  const library = useContext(LibraryContext);
  if (!library) throw new Error("Library controls require LibraryProvider");
  return library;
}

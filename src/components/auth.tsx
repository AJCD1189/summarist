"use client";

import type { User } from "firebase/auth";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createContext, useContext, useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import "./auth.css";

type AuthSession = {
  user: User | null;
  ready: boolean;
  openLogin: (redirectTo?: string) => void;
};

const AuthContext = createContext<AuthSession | null>(null);

export function useAuthSession() {
  const session = useContext(AuthContext);
  if (!session) throw new Error("Auth controls require AuthProvider");
  return session;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);
  const [redirectTo, setRedirectTo] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    let unsubscribe: (() => void) | undefined;
    Promise.all([import("firebase/auth"), import("../lib/firebase")])
      .then(([{ onAuthStateChanged }, { auth }]) => {
        if (!active) return;
        unsubscribe = onAuthStateChanged(auth, (nextUser) => {
          if (!active) return;
          setUser(nextUser);
          setReady(true);
        }, () => {
          if (active) setReady(true);
        });
      })
      .catch(() => {
        if (active) setReady(true);
      });
    return () => {
      active = false;
      unsubscribe?.();
    };
  }, []);

  return (
    <AuthContext.Provider value={{ user, ready, openLogin: (destination = "/for-you") => setRedirectTo(destination) }}>
      {children}
      {redirectTo && <AuthDialog redirectTo={redirectTo} onClose={() => setRedirectTo(null)} />}
    </AuthContext.Provider>
  );
}

export function LoginButton({ className }: { className: string }) {
  const { user, openLogin } = useAuthSession();
  if (user) return <Link href="/for-you" className={className}>For you</Link>;
  return <button type="button" className={className} onClick={() => openLogin()}>Login</button>;
}

export function AccountButton() {
  const { user, openLogin } = useAuthSession();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function logOut() {
    setBusy(true);
    setError("");
    try {
      const [{ signOut }, { auth }] = await Promise.all([import("firebase/auth"), import("../lib/firebase")]);
      await signOut(auth);
    } catch {
      setError("Couldn’t log out. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="reader-account">
      {user ? (
        <button type="button" onClick={logOut} disabled={busy}>Log out</button>
      ) : (
        <button type="button" onClick={() => openLogin()}>Login</button>
      )}
      {error && <p role="alert">{error}</p>}
    </div>
  );
}

type Action = "login" | "register" | "guest";

function authError(error: unknown, action: Action) {
  const code = typeof error === "object" && error !== null && "code" in error ? error.code : "";
  switch (code) {
    case "auth/invalid-email":
      return "Enter a valid email address.";
    case "auth/invalid-credential":
    case "auth/user-not-found":
    case "auth/wrong-password":
      return "Check your email address and password and try again.";
    case "auth/email-already-in-use":
      return "This email is already registered. Log in to continue.";
    case "auth/weak-password":
      return "Choose a password with at least six characters.";
    case "auth/too-many-requests":
      return "There have been too many attempts. Try again in a moment.";
    case "auth/operation-not-allowed":
    case "auth/admin-restricted-operation":
      return action === "guest"
        ? "Guest login is unavailable. You can log in with email instead."
        : "Email sign-in is unavailable right now.";
    case "auth/network-request-failed":
      return "Couldn’t connect. Check your internet connection and try again.";
    default:
      return "Couldn’t sign you in. Try again in a moment.";
  }
}

function AuthDialog({ redirectTo, onClose }: { redirectTo: string; onClose: () => void }) {
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [mode, setMode] = useState<"login" | "register">("login");
  const [pending, setPending] = useState<Action | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  async function authenticate(action: Action, form?: FormData) {
    setPending(action);
    setError("");

    try {
      const [firebase, { auth }] = await Promise.all([import("firebase/auth"), import("../lib/firebase")]);
      if (action === "guest") {
        await firebase.signInAnonymously(auth);
      } else {
        const email = String(form?.get("email") ?? "").trim();
        const password = String(form?.get("password") ?? "");
        if (action === "register") {
          await firebase.createUserWithEmailAndPassword(auth, email, password);
        } else {
          await firebase.signInWithEmailAndPassword(auth, email, password);
        }
      }
      dialogRef.current?.close();
      router.push(redirectTo);
    } catch (cause) {
      setError(authError(cause, action));
    } finally {
      setPending(null);
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!pending) void authenticate(mode, new FormData(event.currentTarget));
  }

  const isRegister = mode === "register";

  return (
    <dialog
      className="summarist-auth"
      ref={dialogRef}
      aria-labelledby="auth-title"
      onClose={onClose}
      onCancel={(event) => {
        if (pending) event.preventDefault();
      }}
    >
      <button className="auth-close" type="button" aria-label="Close" disabled={Boolean(pending)} onClick={() => dialogRef.current?.close()}>
        ×
      </button>
      <h2 id="auth-title">{isRegister ? "Create your account" : "Log in to Summarist"}</h2>
      {!isRegister && (
        <button className="auth-guest" type="button" disabled={Boolean(pending)} onClick={() => void authenticate("guest")}>
          {pending === "guest" ? "Signing in…" : "Continue as guest"}
        </button>
      )}
      <form key={mode} className="auth-form" onSubmit={submit}>
        <label htmlFor="auth-email">Email</label>
        <input id="auth-email" name="email" type="email" autoComplete="email" required />
        <label htmlFor="auth-password">Password</label>
        <input id="auth-password" name="password" type="password" autoComplete={isRegister ? "new-password" : "current-password"} minLength={isRegister ? 6 : undefined} required />
        {error && <p className="auth-error" role="alert">{error}</p>}
        <button className="auth-submit" type="submit" disabled={Boolean(pending)}>
          {pending === mode ? "Please wait…" : isRegister ? "Create account" : "Login"}
        </button>
      </form>
      <button className="auth-switch" type="button" disabled={Boolean(pending)} onClick={() => {
        setError("");
        setMode(isRegister ? "login" : "register");
      }}>
        {isRegister ? "Back to login" : "Create an account"}
      </button>
    </dialog>
  );
}

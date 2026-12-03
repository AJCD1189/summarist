import type { Metadata } from "next";
import type { ReactNode } from "react";
import { AuthProvider } from "../../components/auth";
import { LibraryProvider } from "../../components/library";
import "./reader.css";
import "./player.css";
import "./account.css";

export const metadata: Metadata = { title: "Summarist | Books" };

export default function ReaderLayout({ children }: { children: ReactNode }) {
  return <AuthProvider><LibraryProvider>{children}</LibraryProvider></AuthProvider>;
}

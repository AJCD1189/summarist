import { AppShell } from "../app-shell";
import { MyLibrary } from "../library-views";

export default async function LibraryPage({ searchParams }: { searchParams: Promise<{ sample?: string | string[] }> }) {
  const sample = (await searchParams).sample === "1";
  return <AppShell sample={sample}><MyLibrary /></AppShell>;
}

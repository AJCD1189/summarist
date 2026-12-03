import { AppShell } from "../app-shell";
import { SettingsView } from "../settings-view";

export default async function SettingsPage({ searchParams }: { searchParams: Promise<{ sample?: string | string[] }> }) {
  const sample = (await searchParams).sample === "1";
  return <AppShell sample={sample}><SettingsView /></AppShell>;
}

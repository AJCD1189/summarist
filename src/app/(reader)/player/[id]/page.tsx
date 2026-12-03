import { AppShell } from "../../app-shell";
import { PlayerPage } from "../../library-views";

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ sample?: string | string[]; mode?: string | string[] }>;
};

export default async function Page({ params, searchParams }: Props) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const sample = query.sample === "1";
  const mode = query.mode === "listen" ? "listen" : "read";

  return (
    <AppShell sample={sample}>
      <PlayerPage id={id} sample={sample} mode={mode} />
    </AppShell>
  );
}

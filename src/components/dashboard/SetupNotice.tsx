import { Banner } from "@/components/ui/Banner";

export function SetupNotice({ configured, error }: { configured: boolean; error?: string | null }) {
  if (configured && !error) return null;

  if (!configured) {
    return (
      <Banner tone="warning" title="You're viewing demo data">
        Connect your SolisCloud account to see your real numbers. Add{" "}
        <code className="rounded bg-black/5 px-1 py-0.5 text-[11px]">SOLIS_KEY_ID</code>,{" "}
        <code className="rounded bg-black/5 px-1 py-0.5 text-[11px]">SOLIS_KEY_SECRET</code>, and{" "}
        <code className="rounded bg-black/5 px-1 py-0.5 text-[11px]">SOLIS_STATION_ID</code> to your{" "}
        <code className="rounded bg-black/5 px-1 py-0.5 text-[11px]">.env.local</code> file (see{" "}
        <code className="rounded bg-black/5 px-1 py-0.5 text-[11px]">.env.example</code> and the README) and reload.
      </Banner>
    );
  }

  return (
    <Banner tone="warning" title="Showing demo data — couldn't reach SolisCloud">
      {error ?? "The last request to SolisCloud failed, so demo data is shown instead."} Try refreshing in a
      moment, or double-check your API credentials and station ID.
    </Banner>
  );
}

import { solarProfile } from "@/config/solar-profile";

export function SiteFooter() {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-6 py-6 text-xs text-muted-foreground sm:flex-row">
        <p>
          {solarProfile.home.name} Solar Analytics &middot; Powered by SolisCloud data
        </p>
        <p>Personalize this app in src/config/solar-profile.ts</p>
      </div>
    </footer>
  );
}

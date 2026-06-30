import { solarProfile } from "@/config/solar-profile";
import { SunIcon } from "@/components/ui/icons";
import { NavLinks } from "./NavLinks";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-10 border-b border-border bg-background/85 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-4">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sun-100 text-sun-600">
            <SunIcon width={18} height={18} />
          </span>
          <div>
            <p className="text-sm font-semibold leading-tight text-foreground">
              {solarProfile.home.name} Solar
            </p>
            <p className="text-xs leading-tight text-muted-foreground">Personal energy dashboard</p>
          </div>
        </div>
        <NavLinks />
      </div>
    </header>
  );
}

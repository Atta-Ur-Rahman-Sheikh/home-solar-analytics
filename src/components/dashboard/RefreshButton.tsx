"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { RefreshIcon } from "@/components/ui/icons";

export function RefreshButton() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [spun, setSpun] = useState(false);

  function handleClick() {
    setSpun(true);
    startTransition(() => {
      router.refresh();
    });
    setTimeout(() => setSpun(false), 600);
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={isPending}
      className="flex items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground disabled:opacity-60"
    >
      <RefreshIcon width={14} height={14} className={spun ? "animate-spin" : ""} />
      Refresh
    </button>
  );
}

import type { ReactNode } from "react";

type BadgeTone = "sun" | "sky" | "leaf" | "ember" | "neutral";

const TONE_CLASSES: Record<BadgeTone, string> = {
  sun: "bg-sun-100 text-sun-700 dark:text-sun-600",
  sky: "bg-sky-100 text-sky-600",
  leaf: "bg-leaf-100 text-leaf-600",
  ember: "bg-ember-50 text-ember-600",
  neutral: "bg-surface-muted text-muted-foreground",
};

export function Badge({
  children,
  tone = "neutral",
  dot = false,
}: {
  children: ReactNode;
  tone?: BadgeTone;
  dot?: boolean;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${TONE_CLASSES[tone]}`}
    >
      {dot ? <span className="h-1.5 w-1.5 rounded-full bg-current" /> : null}
      {children}
    </span>
  );
}

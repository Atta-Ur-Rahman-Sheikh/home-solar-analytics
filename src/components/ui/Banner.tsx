import type { ReactNode } from "react";

type BannerTone = "info" | "warning" | "success";

const TONE_CLASSES: Record<BannerTone, string> = {
  info: "border-sky-300/40 bg-sky-50 text-sky-600",
  warning: "border-sun-300/50 bg-sun-50 text-sun-700 dark:text-sun-600",
  success: "border-leaf-300/40 bg-leaf-50 text-leaf-600",
};

export function Banner({
  tone = "info",
  title,
  children,
}: {
  tone?: BannerTone;
  title: string;
  children?: ReactNode;
}) {
  return (
    <div className={`rounded-2xl border px-5 py-4 text-sm ${TONE_CLASSES[tone]}`}>
      <p className="font-semibold">{title}</p>
      {children ? <div className="mt-1 leading-relaxed opacity-90">{children}</div> : null}
    </div>
  );
}

import { LeafIcon } from "@/components/ui/icons";

export function InsightsPanel({ insights }: { insights: string[] }) {
  if (insights.length === 0) return null;

  return (
    <ul className="space-y-3">
      {insights.map((insight) => (
        <li key={insight} className="flex items-start gap-3 text-sm leading-relaxed text-foreground">
          <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-leaf-100 text-leaf-600">
            <LeafIcon width={13} height={13} />
          </span>
          {insight}
        </li>
      ))}
    </ul>
  );
}

import { cn } from '@/lib/utils';

type BarDatum = {
  label: string;
  value: number;
  barClassName: string;
};

export function StatusBarChart({ data }: { data: BarDatum[] }) {
  const max = Math.max(...data.map((datum) => datum.value), 1);

  return (
    <div className="space-y-3">
      {data.map((datum) => (
        <div key={datum.label} className="flex items-center gap-3">
          <span className="w-32 shrink-0 text-sm text-muted-foreground">{datum.label}</span>
          <div className="h-3 flex-1 overflow-hidden rounded-full bg-muted">
            <div
              className={cn('h-full rounded-full', datum.barClassName)}
              style={{ width: `${(datum.value / max) * 100}%` }}
            />
          </div>
          <span className="w-8 shrink-0 text-right text-sm font-medium tabular-nums">
            {datum.value}
          </span>
        </div>
      ))}
    </div>
  );
}

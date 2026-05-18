interface MetricCardProps {
  icon: React.ReactNode;
  value: string;
  label: string;
  trend: string;
}

export function MetricCard({ icon, value, label, trend }: MetricCardProps) {
  return (
    <div className="bg-surface border border-border rounded-[10px] p-[22px]">
      <div className="font-display font-bold text-[28px] leading-none tracking-tight mb-1">
        {value}
      </div>
      <div className="font-medium text-[12px] text-muted leading-snug">{label}</div>
      <div
        className="font-mono font-semibold text-[11px] mt-2 inline-flex items-center gap-1"
        style={{ color: "var(--success)" }}
      >
        {trend}
      </div>
    </div>
  );
}
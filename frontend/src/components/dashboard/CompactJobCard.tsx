import { Bookmark } from "lucide-react";

export interface CompactOffer {
  id: number;
  company: string;
  logo: string;
  logoBg: string;
  location: string;
  remote: "full" | "partial" | "onsite";
  contract: "CDI" | "Stage" | "Alternance";
  exp: string;
  salary: string;
  salaryEUR?: string;
  stack: string[];
  extra?: number;
  title: string;
  posted: string;
}

const REMOTE_LABEL: Record<CompactOffer["remote"], string> = {
  full: "Remote",
  partial: "Hybrid",
  onsite: "On-site",
};

const CONTRACT_STYLE: Record<CompactOffer["contract"], React.CSSProperties> = {
  CDI: { background: "#DBEAFE", color: "#1E40AF" },
  Stage: { background: "var(--accent-light)", color: "var(--accent)" },
  Alternance: { background: "#FCE7F3", color: "#9D174D" },
};

export function CompactJobCard({ offer, saved = false }: { offer: CompactOffer; saved?: boolean }) {
  return (
    <article
      className="relative bg-surface border border-border rounded-[8px] flex flex-col gap-2.5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[var(--sh-card-hover)]"
      style={{ padding: "14px 16px" }}
    >
      <button
        className="absolute top-3 right-3 w-8 h-8 rounded-[6px] flex items-center justify-center border-0 bg-transparent transition-colors hover:bg-[var(--accent-light)]"
        style={{ color: saved ? "var(--accent)" : "var(--text-dim)" }}
        aria-label="Save offer"
      >
        <Bookmark
          size={16}
          strokeWidth={2}
          fill={saved ? "currentColor" : "none"}
        />
      </button>

      <div className="flex items-center gap-3">
        <div
          className="w-10 h-10 rounded-[8px] shrink-0 flex items-center justify-center font-display font-bold text-[15px] text-white"
          style={{ background: offer.logoBg }}
        >
          {offer.logo}
        </div>
        <div className="flex flex-col gap-0.5 min-w-0">
          <div className="font-semibold text-[13px] leading-snug text-foreground">{offer.company}</div>
          <div className="text-[12px] text-muted flex items-center gap-1.5">
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
              <circle cx="12" cy="10" r="3" />
            </svg>
            {offer.location} · {REMOTE_LABEL[offer.remote]}
          </div>
        </div>
      </div>

      <h3 className="font-display font-bold text-[15px] leading-snug text-foreground m-0 pr-7">
        {offer.title}
      </h3>

      <div className="flex flex-wrap gap-1.5">
        {offer.stack.map((s) => (
          <span
            key={s}
            className="inline-flex items-center h-[22px] px-2 rounded-[4px] font-mono font-medium text-[11px]"
            style={{ background: "var(--accent-light)", color: "var(--accent)" }}
          >
            {s}
          </span>
        ))}
        {offer.extra && (
          <span
            className="inline-flex items-center h-[22px] px-2 rounded-[4px] font-mono font-medium text-[11px]"
            style={{ background: "var(--bg-alt)", color: "var(--text-muted)" }}
          >
            +{offer.extra}
          </span>
        )}
      </div>

      <div className="flex flex-wrap gap-2 items-center text-[12px] font-medium text-muted">
        <span
          className="inline-flex items-center h-[22px] px-2 rounded-[4px] font-semibold text-[11px]"
          style={{ background: "var(--warning-light)", color: "#92400E" }}
        >
          € {offer.salary}
        </span>
        <span
          className="inline-flex items-center h-[22px] px-2 rounded-[4px] font-semibold text-[11px]"
          style={CONTRACT_STYLE[offer.contract]}
        >
          {offer.contract}
        </span>
        <span className="w-[3px] h-[3px] rounded-full" style={{ background: "var(--text-dim)" }} />
        <span>{offer.exp}</span>
        <time className="ml-auto text-[11px]" style={{ color: "var(--text-dim)" }}>
          {offer.posted}
        </time>
      </div>
    </article>
  );
}
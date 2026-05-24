export interface JobOffer {
  id: number;
  title: string;
  company: string;
  logo: string;
  logoBg: string;
  location: string;
  flag: string;
  remote: "full" | "partial" | "onsite";
  contract: "CDI" | "Stage" | "Alternance";
  salary: string;
  stack: readonly string[];
  summary: string;
  posted: string;
  euPermit: "free" | "required";
}

function RemoteBadge({ type }: { type: JobOffer["remote"] }) {
  if (type === "full")
    return (
      <span className="inline-flex h-5.5 items-center rounded bg-(--success-light) px-2 text-[11px] font-semibold text-[#065F46]">
        Full remote
      </span>
    );
  if (type === "partial")
    return (
      <span className="inline-flex h-5.5 items-center rounded bg-(--warning-light) px-2 text-[11px] font-semibold text-[#92400E]">
        Hybrid
      </span>
    );
  return (
    <span className="inline-flex h-5.5 items-center rounded bg-(--bg-alt) px-2 text-[11px] font-semibold text-muted">
      On-site
    </span>
  );
}

function ContractBadge({ type }: { type: JobOffer["contract"] }) {
  if (type === "CDI")
    return (
      <span className="inline-flex h-5.5 items-center rounded bg-[#DBEAFE] px-2 text-[11px] font-semibold text-[#1E40AF]">
        CDI
      </span>
    );
  if (type === "Stage")
    return (
      <span className="inline-flex h-5.5 items-center rounded bg-accent-light px-2 text-[11px] font-semibold text-accent">
        Internship
      </span>
    );
  return (
    <span className="inline-flex h-5.5 items-center rounded bg-[#FCE7F3] px-2 text-[11px] font-semibold text-[#9D174D]">
      Apprenticeship
    </span>
  );
}

function Dot() {
  return <span className="size-0.75 shrink-0 rounded-full bg-(--text-dim)" />;
}

export default function JobCard({
  offer,
  saved,
  onToggleSave,
  href,
}: {
  offer: JobOffer;
  saved: boolean;
  onToggleSave: () => void;
  href?: string;
}) {
  const handleClick = href
    ? () => { window.location.href = href; }
    : undefined;

  return (
    <article
      onClick={handleClick}
      className="group relative flex cursor-pointer flex-col gap-4 rounded-lg border border-border bg-surface p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-l-[3px] hover:border-l-accent hover:pl-4.5 hover:shadow-(--sh-card-hover)"
    >
      {/* Bookmark */}
      <button
        type="button"
        aria-label={saved ? "Remove bookmark" : "Save job"}
        onClick={(e) => {
          e.stopPropagation();
          onToggleSave();
        }}
        className={`absolute top-4 right-4 flex h-8 w-8 items-center justify-center rounded-md border-none bg-transparent transition-colors hover:bg-accent-light ${
          saved ? "text-accent" : "text-(--text-dim)"
        }`}
      >
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill={saved ? "currentColor" : "none"}
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
        </svg>
      </button>

      {/* Company row */}
      <div className="flex items-center gap-3">
        <div
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg font-display text-[15px] font-bold text-white"
          style={{ background: offer.logoBg }}
        >
          {offer.logo}
        </div>
        <div className="flex min-w-0 flex-col gap-0.5">
          <span className="font-sans text-[13px] font-semibold text-foreground">
            {offer.company}
          </span>
          <span className="flex items-center gap-1.5 font-sans text-[12px] text-muted">
            <span className={`fi fi-${offer.flag}`} /> {offer.location}
          </span>
        </div>
      </div>

      {/* Title */}
      <div className="pr-9 font-display text-[18px] font-bold tracking-[-0.01em] text-foreground">
        {offer.title}
      </div>

      {/* AI summary */}
      <div
        title="AI-generated summary"
        className="line-clamp-2 font-sans text-[13px] leading-normal italic text-muted"
      >
        <span className="mr-1.5 not-italic text-accent">✦</span>
        {offer.summary}
      </div>

      {/* Stack tags */}
      <div className="flex flex-wrap gap-1.5">
        {offer.stack.map((tech) => (
          <span
            key={tech}
            className="inline-flex h-5.5 items-center rounded bg-accent-light px-2 font-mono text-[11px] font-medium tracking-[-0.01em] text-accent"
          >
            {tech}
          </span>
        ))}
      </div>

      {/* Meta row */}
      <div className="flex flex-wrap items-center gap-2 border-t border-dashed border-border pt-3.5 font-sans text-[12px] text-muted">
        <span className="inline-flex h-5.5 items-center rounded bg-(--warning-light) px-2 text-[11px] font-semibold text-[#92400E]">
          {offer.salary}
        </span>
        <Dot />
        <RemoteBadge type={offer.remote} />
        <Dot />
        <ContractBadge type={offer.contract} />
        {offer.euPermit === "free" && (
          <>
            <Dot />
            <span className="inline-flex h-5.5 items-center rounded-full border border-[#16A34A] bg-[#DCFCE7] px-2 text-[11px] font-medium text-[#166534]">
              EU permit not required
            </span>
          </>
        )}
        <time className="ml-auto text-[11px] text-(--text-dim)">{offer.posted}</time>
      </div>
    </article>
  );
}

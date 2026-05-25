"use client";

import React, { useState, useEffect, useCallback } from "react";
import JobCard, { JobOffer } from "@/components/JobCard";
import LiveDot from "@/components/LiveDot";
import { offersApi, type OffersParams } from "@/lib/api";
import type { Offer } from "@/lib/types";

// ── Map API Offer → JobOffer for JobCard rendering ───────────────
const LOGO_COLORS = [
  "#6366F1","#F45D48","#0061FF","#A238FF","#1DB954",
  "#FF6900","#003580","#34D399","#00AAFF","#C8A96E",
];

function getLogoBg(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + hash * 31;
  return LOGO_COLORS[Math.abs(hash) % LOGO_COLORS.length];
}

function formatPostedAt(dateStr?: string): string {
  if (!dateStr) return "Recently";
  const diff = Date.now() - new Date(dateStr).getTime();
  const hours = Math.floor(diff / 3_600_000);
  if (hours < 1) return "Just now";
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days} day${days > 1 ? "s" : ""} ago`;
  return `${Math.floor(days / 7)} week${Math.floor(days / 7) > 1 ? "s" : ""} ago`;
}

function formatSalary(offer: Offer): string {
  if (!offer.salary_min_eur && !offer.salary_max_eur) return "Undisclosed";
  const min = offer.salary_min_eur ? `${Math.round(offer.salary_min_eur / 1000)}k` : "";
  const max = offer.salary_max_eur ? `${Math.round(offer.salary_max_eur / 1000)}k` : "";
  return min && max ? `${min}-${max} €` : `${min || max} €`;
}

const REMOTE_MAP: Record<string, JobOffer["remote"]> = {
  FULL: "full",
  PARTIAL: "partial",
  ON_SITE: "onsite",
};

const CONTRACT_MAP: Record<string, JobOffer["contract"]> = {
  PERMANENT: "CDI",
  FIXED_TERM: "CDI",
  INTERNSHIP: "Stage",
  APPRENTICESHIP: "Alternance",
  FREELANCE: "CDI",
};

function toJobOffer(o: Offer): JobOffer & { _apiId: string } {
  const company = o.company_name ?? "Unknown";
  return {
    _apiId: o.id,
    id: 0, // not used for API offers
    title: o.title,
    company,
    logo: company.slice(0, 2).toUpperCase(),
    logoBg: getLogoBg(company),
    location: o.city ?? o.location_display ?? o.country ?? "Europe",
    flag: (o.country ?? "eu").toLowerCase(),
    remote: REMOTE_MAP[o.remote_type ?? ""] ?? "onsite",
    contract: CONTRACT_MAP[o.contract_type_unified ?? ""] ?? "CDI",
    salary: formatSalary(o),
    stack: o.tech_stack ?? [],
    summary: o.ai_summary ?? o.description?.slice(0, 120) ?? "",
    posted: formatPostedAt(o.posted_at),
    euPermit: o.eu_work_permit_required === true ? "required" : "free",
  };
}

// ── Static filter counts still use the 18 mock offers ────────────
const SALARY_MAX_BOUND = 140;

const COUNTRIES = [
  { flag: "fr", name: "France" },
  { flag: "de", name: "Germany" },
  { flag: "nl", name: "Netherlands" },
  { flag: "gb", name: "United Kingdom" },
  { flag: "se", name: "Sweden" },
  { flag: "fi", name: "Finland" },
];

const STACK_CHIPS = [
  "React", "TypeScript", "Python", "Go", "Java", "Rust", "Kotlin",
  "Swift", "AWS", "Kubernetes", "PostgreSQL", "GraphQL", "Node.js",
  "Kafka", "Terraform", "Docker",
];

type ViewMode = "grid" | "list";

// ── Icon components ───────────────────────────────────────────────

function GridIcon({ active }: { active: boolean }) {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill={active ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.5">
      <rect x="1" y="1" width="6" height="6" rx="1" />
      <rect x="9" y="1" width="6" height="6" rx="1" />
      <rect x="1" y="9" width="6" height="6" rx="1" />
      <rect x="9" y="9" width="6" height="6" rx="1" />
    </svg>
  );
}

function ListIcon({ active }: { active: boolean }) {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
      <line x1="5" y1="4" x2="15" y2="4" strokeLinecap="round" />
      <line x1="5" y1="8" x2="15" y2="8" strokeLinecap="round" />
      <line x1="5" y1="12" x2="15" y2="12" strokeLinecap="round" />
      {active ? (
        <>
          <circle cx="2" cy="4" r="1" fill="currentColor" stroke="none" />
          <circle cx="2" cy="8" r="1" fill="currentColor" stroke="none" />
          <circle cx="2" cy="12" r="1" fill="currentColor" stroke="none" />
        </>
      ) : (
        <>
          <circle cx="2" cy="4" r="1" />
          <circle cx="2" cy="8" r="1" />
          <circle cx="2" cy="12" r="1" />
        </>
      )}
    </svg>
  );
}

function SearchIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="shrink-0 text-muted">
      <circle cx="11" cy="11" r="8" />
      <path d="m21 21-4.35-4.35" />
    </svg>
  );
}

function FilterCheck({
  label,
  checked,
  onChange,
}: {
  label: React.ReactNode;
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <label className="flex cursor-pointer items-center py-1.5">
      <span className="flex items-center gap-2">
        <input type="checkbox" checked={checked} onChange={onChange} className="accent-accent" />
        <span className="font-sans text-[13px] text-foreground">{label}</span>
      </span>
    </label>
  );
}

// ── Page ─────────────────────────────────────────────────────────

export default function JobsPage() {
  const [q, setQ] = useState("");
  const [contracts, setContracts] = useState<Set<string>>(new Set());
  const [remotes, setRemotes] = useState<Set<string>>(new Set());
  const [countries, setCountries] = useState<Set<string>>(new Set());
  const [euPermitFree, setEuPermitFree] = useState(false);
  const [selectedStack, setSelectedStack] = useState<Set<string>>(new Set());
  const [salaryMin, setSalaryMin] = useState(0);
  const [salaryMax, setSalaryMax] = useState(SALARY_MAX_BOUND);
  const [sort, setSort] = useState("recent");
  const [view, setView] = useState<ViewMode>("grid");

  const [apiOffers, setApiOffers] = useState<(JobOffer & { _apiId: string })[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const PAGE_SIZE = 50;

  const toggleSet = (set: Set<string>, value: string): Set<string> => {
    const next = new Set(set);
    next.has(value) ? next.delete(value) : next.add(value);
    return next;
  };

  const resetFilters = () => {
    setContracts(new Set());
    setRemotes(new Set());
    setCountries(new Set());
    setEuPermitFree(false);
    setSelectedStack(new Set());
    setSalaryMin(0);
    setSalaryMax(SALARY_MAX_BOUND);
    setQ("");
    setPage(0);
  };

  const hasFilters =
    contracts.size > 0 || remotes.size > 0 || countries.size > 0 ||
    euPermitFree || selectedStack.size > 0 ||
    salaryMin > 0 || salaryMax < SALARY_MAX_BOUND;

  // ── API fetch on filter change ──────────────────────────────────
  const fetchOffers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params: OffersParams = { size: PAGE_SIZE, page };
      if (q.trim()) params.q = q.trim();
      if (countries.size > 0) params.countries = [...countries].map(f => f.toUpperCase()).join(",");
      if (contracts.size > 0) {
        // Map display values to API values
        const apiContracts = [...contracts].map(c => {
          if (c === "CDI") return "PERMANENT";
          if (c === "Stage") return "INTERNSHIP";
          if (c === "Alternance") return "APPRENTICESHIP";
          return c;
        });
        params.contract = apiContracts[0];
      }
      if (remotes.size > 0) {
        const apiRemote = [...remotes].map(r => {
          if (r === "full") return "FULL";
          if (r === "partial") return "PARTIAL";
          if (r === "onsite") return "ON_SITE";
          return r;
        });
        params.remote = apiRemote[0];
      }
      if (salaryMin > 0) params.min_salary = salaryMin * 1000;
      if (salaryMax < SALARY_MAX_BOUND) params.max_salary = salaryMax * 1000;
      if (selectedStack.size > 0) params.stack = [...selectedStack].join(",");

      const data = await offersApi.list(params);
      let mapped = data.offers.map(toJobOffer);

      if (sort === "salary") {
        mapped = mapped.sort((a, b) => {
          const aVal = parseInt(a.salary) || 0;
          const bVal = parseInt(b.salary) || 0;
          return bVal - aVal;
        });
      } else if (sort === "company") {
        mapped = mapped.sort((a, b) => a.company.localeCompare(b.company));
      }

      setApiOffers(mapped);
      setTotal(data.total);
    } catch {
      setError("Could not load offers. Check that the API is running.");
      setApiOffers([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  }, [q, contracts, remotes, countries, euPermitFree, selectedStack, salaryMin, salaryMax, sort, page, PAGE_SIZE]);

  useEffect(() => { setPage(0); }, [q, contracts, remotes, countries, euPermitFree, selectedStack, salaryMin, salaryMax, sort]);

  useEffect(() => {
    fetchOffers();
  }, [fetchOffers]);

  return (
    <div className="min-h-screen bg-background">
      {/* ── Top search bar ───────────────────────────────────────── */}
      <div className="border-b border-border bg-surface">
        <div className="mx-auto max-w-7xl px-8 py-4">
          <div className="flex items-center gap-3">
            <div className="flex flex-1 items-center gap-2.5 rounded-full border border-border bg-surface px-4.5 py-2.5 shadow-(--sh-card) focus-within:border-accent focus-within:ring-3 focus-within:ring-accent/10 transition-all">
              <SearchIcon />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Job title, skill, company, city…"
                className="w-full border-none bg-transparent font-sans text-[14px] font-medium text-foreground outline-none placeholder:text-muted"
              />
              {q && (
                <button onClick={() => setQ("")} className="shrink-0 text-muted transition-colors hover:text-foreground">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <path d="M18 6 6 18M6 6l12 12" />
                  </svg>
                </button>
              )}
            </div>
            <div className="hidden items-center gap-2 rounded-full border border-border bg-surface px-3.5 py-2.5 font-sans text-[12px] font-medium text-muted sm:flex">
              <LiveDot />
              {loading ? "Loading…" : `${total} offers`}
            </div>
          </div>
        </div>
      </div>

      {/* ── Layout: sidebar + results ─────────────────────────────── */}
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-8 py-6 lg:grid-cols-[280px_1fr]">

        {/* ── Filter sidebar ─────────────────────────────────────── */}
        <aside>
          <div className="rounded-lg border border-border bg-surface p-5">
            <div className="mb-4.5 flex items-center justify-between">
              <h3 className="m-0 font-display text-[16px] font-bold text-foreground">Filters</h3>
              {hasFilters && (
                <button onClick={resetFilters} className="border-none bg-transparent p-0 font-sans text-[12px] font-medium text-accent hover:text-accent-hover">
                  Reset
                </button>
              )}
            </div>

            {/* Contract type */}
            <div className="border-t border-border py-3.5">
              <span className="mb-2.5 block font-sans text-[12px] font-semibold tracking-[0.06em] text-muted uppercase">Contract</span>
              <FilterCheck label="CDI" checked={contracts.has("CDI")} onChange={() => setContracts(toggleSet(contracts, "CDI"))} />
              <FilterCheck label="Internship" checked={contracts.has("Stage")} onChange={() => setContracts(toggleSet(contracts, "Stage"))} />
              <FilterCheck label="Apprenticeship" checked={contracts.has("Alternance")} onChange={() => setContracts(toggleSet(contracts, "Alternance"))} />
            </div>

            {/* Remote */}
            <div className="border-t border-border py-3.5">
              <span className="mb-2.5 block font-sans text-[12px] font-semibold tracking-[0.06em] text-muted uppercase">Remote</span>
              <FilterCheck label="Full remote" checked={remotes.has("full")} onChange={() => setRemotes(toggleSet(remotes, "full"))} />
              <FilterCheck label="Hybrid" checked={remotes.has("partial")} onChange={() => setRemotes(toggleSet(remotes, "partial"))} />
              <FilterCheck label="On-site" checked={remotes.has("onsite")} onChange={() => setRemotes(toggleSet(remotes, "onsite"))} />
            </div>

            {/* Salary range */}
            <div className="border-t border-border py-3.5">
              <span className="mb-2.5 block font-sans text-[12px] font-semibold tracking-[0.06em] text-muted uppercase">Salary (k€ / year)</span>
              <div className="relative mt-5 mb-2 h-4">
                <div className="pointer-events-none absolute left-0 right-0 rounded-full bg-(--bg-alt)" style={{ top: "6px", height: "4px" }}>
                  <div
                    className="absolute inset-y-0 rounded-full bg-accent"
                    style={{
                      left: `${(salaryMin / SALARY_MAX_BOUND) * 100}%`,
                      right: `${100 - (salaryMax / SALARY_MAX_BOUND) * 100}%`,
                    }}
                  />
                </div>
                <input type="range" min={0} max={SALARY_MAX_BOUND} step={5} value={salaryMin}
                  onChange={(e) => { const v = Number(e.target.value); if (v < salaryMax) setSalaryMin(v); }}
                  className="range-input" style={{ zIndex: salaryMin > SALARY_MAX_BOUND * 0.9 ? 5 : 3 }}
                />
                <input type="range" min={0} max={SALARY_MAX_BOUND} step={5} value={salaryMax}
                  onChange={(e) => { const v = Number(e.target.value); if (v > salaryMin) setSalaryMax(v); }}
                  className="range-input" style={{ zIndex: 4 }}
                />
              </div>
              <div className="flex justify-between font-mono text-[11px] text-muted">
                <span>{salaryMin === 0 ? "0" : `${salaryMin}k`}</span>
                <span>{salaryMax === SALARY_MAX_BOUND ? "140k+" : `${salaryMax}k`}</span>
              </div>
            </div>

            {/* Country */}
            <div className="border-t border-border py-3.5">
              <span className="mb-2.5 block font-sans text-[12px] font-semibold tracking-[0.06em] text-muted uppercase">Country</span>
              {COUNTRIES.map((c) => (
                <FilterCheck
                  key={c.flag}
                  label={<span className="flex items-center gap-2"><span className={`fi fi-${c.flag}`} />{c.name}</span>}
                  checked={countries.has(c.flag)}
                  onChange={() => setCountries(toggleSet(countries, c.flag))}
                />
              ))}
            </div>

            {/* EU Permit */}
            <div className="border-t border-border py-3.5">
              <span className="mb-2.5 block font-sans text-[12px] font-semibold tracking-[0.06em] text-muted uppercase">EU Work Permit</span>
              <FilterCheck label="Not required" checked={euPermitFree} onChange={() => setEuPermitFree((v) => !v)} />
            </div>

            {/* Tech stack chips */}
            <div className="border-t border-border py-3.5">
              <span className="mb-2.5 block font-sans text-[12px] font-semibold tracking-[0.06em] text-muted uppercase">Tech stack</span>
              <div className="flex flex-wrap gap-1.5">
                {STACK_CHIPS.map((tech) => {
                  const active = selectedStack.has(tech);
                  return (
                    <button
                      key={tech}
                      onClick={() => setSelectedStack(toggleSet(selectedStack, tech))}
                      className={`inline-flex h-7 items-center rounded-full border px-2.5 font-sans text-[12px] font-medium transition-colors ${
                        active ? "border-accent bg-accent text-white" : "border-border bg-surface text-muted hover:border-accent hover:text-accent"
                      }`}
                    >
                      {tech}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </aside>

        {/* ── Results ───────────────────────────────────────────── */}
        <div className="min-w-0">
          {/* Results bar */}
          <div className="mb-5 flex items-center justify-between">
            <p className="m-0 font-sans text-[13px] text-muted">
              <strong className="font-bold text-foreground">{loading ? "…" : total}</strong>{" "}
              offer{total !== 1 ? "s" : ""} found
            </p>
            <div className="flex items-center gap-2.5">
              <select value={sort} onChange={(e) => setSort(e.target.value)}
                className="h-9 rounded-full border border-border bg-surface px-3 font-sans text-[12px] font-medium text-foreground outline-none">
                <option value="recent">Most recent</option>
                <option value="salary">Salary (high → low)</option>
                <option value="company">Company A → Z</option>
              </select>
              <div className="flex rounded-full border border-border bg-surface p-0.75">
                <button onClick={() => setView("grid")} aria-label="Grid view"
                  className={`flex h-7.5 w-8 items-center justify-center rounded-full transition-colors ${view === "grid" ? "bg-accent-light text-accent" : "text-muted hover:text-foreground"}`}>
                  <GridIcon active={view === "grid"} />
                </button>
                <button onClick={() => setView("list")} aria-label="List view"
                  className={`flex h-7.5 w-8 items-center justify-center rounded-full transition-colors ${view === "list" ? "bg-accent-light text-accent" : "text-muted hover:text-foreground"}`}>
                  <ListIcon active={view === "list"} />
                </button>
              </div>
            </div>
          </div>

          {/* Loading */}
          {loading && (
            <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="animate-pulse rounded-lg border border-border bg-surface p-5 h-48" />
              ))}
            </div>
          )}

          {/* Error */}
          {!loading && error && (
            <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border py-20 text-center">
              <p className="font-sans text-[14px] text-muted">{error}</p>
              <button onClick={fetchOffers} className="mt-4 rounded-full bg-accent px-5 py-2.5 font-sans text-[13px] font-semibold text-white hover:bg-accent-hover">
                Retry
              </button>
            </div>
          )}

          {/* Empty state */}
          {!loading && !error && apiOffers.length === 0 && (
            <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border py-20 text-center">
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-accent-light text-accent">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
                </svg>
              </div>
              <p className="m-0 font-display text-[20px] font-bold text-foreground">No offers found</p>
              <p className="mt-2 mb-5 font-sans text-[14px] text-muted">Try broadening your search or adjusting the filters.</p>
              <button onClick={resetFilters} className="rounded-full bg-accent px-5 py-2.5 font-sans text-[13px] font-semibold text-white transition-colors hover:bg-accent-hover">
                Reset filters
              </button>
            </div>
          )}

          {/* Cards */}
          {!loading && !error && apiOffers.length > 0 && (
            <>
              <div className={view === "grid" ? "grid grid-cols-1 gap-5 xl:grid-cols-2" : "flex flex-col gap-4"}>
                {apiOffers.map((offer) => (
                  <JobCard
                    key={offer._apiId}
                    offer={offer}
                    saved={false}
                    onToggleSave={() => {}}
                    href={`/jobs/${offer._apiId}`}
                  />
                ))}
              </div>

              {/* Pagination */}
              <div className="mt-8 flex items-center justify-between">
                <button
                  onClick={() => setPage(p => Math.max(0, p - 1))}
                  disabled={page === 0}
                  className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-5 py-2.5 font-sans text-[13px] font-semibold text-foreground transition-colors hover:bg-background disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  ← Previous
                </button>
                <span className="font-sans text-[13px] text-muted">
                  Page <strong className="text-foreground">{page + 1}</strong> / {Math.ceil(total / PAGE_SIZE) || 1}
                </span>
                <button
                  onClick={() => setPage(p => p + 1)}
                  disabled={(page + 1) * PAGE_SIZE >= total}
                  className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-5 py-2.5 font-sans text-[13px] font-semibold text-foreground transition-colors hover:bg-background disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  Next →
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

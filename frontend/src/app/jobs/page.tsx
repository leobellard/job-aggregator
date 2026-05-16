"use client";

import React, { useState, useMemo } from "react";
import JobCard, { JobOffer } from "@/components/JobCard";
import LiveDot from "@/components/LiveDot";

const ALL_OFFERS: JobOffer[] = [
  {
    id: 1,
    title: "Senior Backend Engineer",
    company: "Doctolib",
    logo: "DT",
    logoBg: "#0061FF",
    location: "Paris",
    flag: "fr",
    remote: "partial",
    contract: "CDI",
    salary: "65k-85k €",
    stack: ["Go", "PostgreSQL", "Kubernetes", "gRPC"],
    summary: "Scale appointment infra serving 80M monthly users. Strong autonomy on architecture.",
    posted: "2 days ago",
    euPermit: "free",
  },
  {
    id: 2,
    title: "Frontend Developer · React",
    company: "Alan",
    logo: "AL",
    logoBg: "#F45D48",
    location: "Paris",
    flag: "fr",
    remote: "full",
    contract: "CDI",
    salary: "55k-70k €",
    stack: ["TypeScript", "React", "GraphQL"],
    summary: "Build the member portal used by 500k+ insured. Design-system-first culture.",
    posted: "5 hours ago",
    euPermit: "free",
  },
  {
    id: 3,
    title: "Data Engineer · Streaming",
    company: "Deezer",
    logo: "DZ",
    logoBg: "#A238FF",
    location: "Paris",
    flag: "fr",
    remote: "full",
    contract: "CDI",
    salary: "65k-80k €",
    stack: ["Python", "Kafka", "Spark"],
    summary: "Build real-time streaming pipelines for music recommendation at 9.6B events/day.",
    posted: "1 day ago",
    euPermit: "free",
  },
  {
    id: 4,
    title: "Backend Engineering Intern",
    company: "Zalando",
    logo: "ZA",
    logoBg: "#FF6900",
    location: "Berlin",
    flag: "de",
    remote: "partial",
    contract: "Stage",
    salary: "1 200 €/mo",
    stack: ["Java", "Spring", "PostgreSQL"],
    summary: "Join the platform team working on order management services across 25 markets.",
    posted: "3 hours ago",
    euPermit: "required",
  },
  {
    id: 5,
    title: "Data Analyst",
    company: "Monzo",
    logo: "MZ",
    logoBg: "#FF4F40",
    location: "London",
    flag: "gb",
    remote: "full",
    contract: "CDI",
    salary: "£45k-£65k",
    stack: ["Python", "SQL", "Looker"],
    summary: "Analyse user transaction patterns to improve product decisions across the bank.",
    posted: "12 hours ago",
    euPermit: "required",
  },
  {
    id: 6,
    title: "Frontend Developer Intern",
    company: "Booking.com",
    logo: "BK",
    logoBg: "#003580",
    location: "Amsterdam",
    flag: "nl",
    remote: "onsite",
    contract: "Stage",
    salary: "800 €/mo",
    stack: ["React", "TypeScript", "GraphQL"],
    summary: "Work on the accommodation discovery experience used by 100M+ travellers.",
    posted: "5 hours ago",
    euPermit: "required",
  },
  {
    id: 7,
    title: "Staff Software Engineer",
    company: "Spotify",
    logo: "SP",
    logoBg: "#1DB954",
    location: "Stockholm",
    flag: "se",
    remote: "partial",
    contract: "CDI",
    salary: "90k-120k €",
    stack: ["Java", "Python", "GCP", "Kubernetes"],
    summary: "Lead infrastructure decisions for the creator platform team shipping to 600M listeners.",
    posted: "4 hours ago",
    euPermit: "free",
  },
  {
    id: 8,
    title: "DevOps Engineer",
    company: "N26",
    logo: "N2",
    logoBg: "#34D399",
    location: "Berlin",
    flag: "de",
    remote: "full",
    contract: "CDI",
    salary: "70k-90k €",
    stack: ["Terraform", "AWS", "Kubernetes", "Python"],
    summary: "Own the cloud infra for a neobank with 8M customers across Europe.",
    posted: "2 days ago",
    euPermit: "free",
  },
  {
    id: 9,
    title: "Machine Learning Engineer",
    company: "BlaBlaCar",
    logo: "BB",
    logoBg: "#00AAFF",
    location: "Paris",
    flag: "fr",
    remote: "partial",
    contract: "CDI",
    salary: "60k-80k €",
    stack: ["Python", "PyTorch", "MLflow", "GCP"],
    summary: "Build recommendation models for carpooling matches across 22 European countries.",
    posted: "6 hours ago",
    euPermit: "free",
  },
  {
    id: 10,
    title: "iOS Developer · Swift",
    company: "Vestiaire Collective",
    logo: "VC",
    logoBg: "#C8A96E",
    location: "Paris",
    flag: "fr",
    remote: "partial",
    contract: "CDI",
    salary: "55k-72k €",
    stack: ["Swift", "SwiftUI", "Combine"],
    summary: "Craft the pre-loved luxury shopping experience on iOS for 23M members worldwide.",
    posted: "1 day ago",
    euPermit: "free",
  },
  {
    id: 11,
    title: "Fullstack Developer Apprentice",
    company: "Contentsquare",
    logo: "CS",
    logoBg: "#7C3AED",
    location: "Paris",
    flag: "fr",
    remote: "partial",
    contract: "Alternance",
    salary: "1 400 €/mo",
    stack: ["Vue", "Node.js", "PostgreSQL"],
    summary: "Contribute to the analytics platform trusted by 1M+ websites for UX insights.",
    posted: "3 days ago",
    euPermit: "free",
  },
  {
    id: 12,
    title: "Backend Engineer · Rust",
    company: "Ledger",
    logo: "LG",
    logoBg: "#121212",
    location: "Paris",
    flag: "fr",
    remote: "partial",
    contract: "CDI",
    salary: "70k-95k €",
    stack: ["Rust", "Bitcoin", "Ethereum", "Postgres"],
    summary: "Build crypto wallet firmware and cloud APIs for hardware securing $10B+ in assets.",
    posted: "8 hours ago",
    euPermit: "free",
  },
  {
    id: 13,
    title: "Android Developer",
    company: "Wolt",
    logo: "WL",
    logoBg: "#009DE0",
    location: "Helsinki",
    flag: "fi",
    remote: "partial",
    contract: "CDI",
    salary: "65k-80k €",
    stack: ["Kotlin", "Jetpack Compose", "Coroutines"],
    summary: "Shape the delivery experience for 25M customers across 27 countries.",
    posted: "1 day ago",
    euPermit: "required",
  },
  {
    id: 14,
    title: "Data Science Intern",
    company: "OVHcloud",
    logo: "OV",
    logoBg: "#123F6D",
    location: "Lille",
    flag: "fr",
    remote: "partial",
    contract: "Stage",
    salary: "1 100 €/mo",
    stack: ["Python", "Scikit-learn", "SQL", "Docker"],
    summary: "Develop predictive models to optimise infrastructure capacity across 33 data centres.",
    posted: "2 days ago",
    euPermit: "free",
  },
  {
    id: 15,
    title: "Platform Engineer",
    company: "Adyen",
    logo: "AD",
    logoBg: "#0ABF53",
    location: "Amsterdam",
    flag: "nl",
    remote: "partial",
    contract: "CDI",
    salary: "75k-100k €",
    stack: ["Java", "AWS", "Terraform", "Kafka"],
    summary: "Scale the payment processing platform handling $1T+ in annual transaction volume.",
    posted: "9 hours ago",
    euPermit: "free",
  },
  {
    id: 16,
    title: "Security Engineer",
    company: "Criteo",
    logo: "CR",
    logoBg: "#F05A28",
    location: "Paris",
    flag: "fr",
    remote: "full",
    contract: "CDI",
    salary: "65k-85k €",
    stack: ["Python", "Golang", "AWS", "SIEM"],
    summary: "Protect ad-tech infrastructure processing 4T+ events monthly from threats.",
    posted: "3 days ago",
    euPermit: "free",
  },
  {
    id: 17,
    title: "Frontend Apprentice · React",
    company: "Decathlon",
    logo: "DC",
    logoBg: "#0082C3",
    location: "Lille",
    flag: "fr",
    remote: "onsite",
    contract: "Alternance",
    salary: "1 300 €/mo",
    stack: ["React", "TypeScript", "Storybook"],
    summary: "Build the e-commerce interface serving 85M sports enthusiasts worldwide.",
    posted: "4 days ago",
    euPermit: "free",
  },
  {
    id: 18,
    title: "Cloud Architect",
    company: "SAP",
    logo: "SA",
    logoBg: "#0070C0",
    location: "Berlin",
    flag: "de",
    remote: "partial",
    contract: "CDI",
    salary: "95k-130k €",
    stack: ["AWS", "Azure", "Kubernetes", "Terraform"],
    summary: "Design cloud-native migration strategies for enterprise clients across Europe.",
    posted: "5 hours ago",
    euPermit: "required",
  },
] as const;

/* Rough annual salary midpoint in k€ per offer id — used for range filter */
const SALARY_MID: Record<number, number> = {
  1: 75, 2: 62, 3: 72, 4: 14, 5: 55,
  6: 10, 7: 105, 8: 80, 9: 70, 10: 63,
  11: 17, 12: 82, 13: 72, 14: 13, 15: 87,
  16: 75, 17: 16, 18: 112,
};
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
  count,
  onChange,
}: {
  label: React.ReactNode;
  checked: boolean;
  count: number;
  onChange: () => void;
}) {
  return (
    <label className="flex cursor-pointer items-center justify-between py-1.5">
      <span className="flex items-center gap-2">
        <input
          type="checkbox"
          checked={checked}
          onChange={onChange}
          className="accent-accent"
        />
        <span className="font-sans text-[13px] text-foreground">{label}</span>
      </span>
      <span className="rounded bg-(--bg-alt) px-1.5 py-0.5 font-mono text-[11px] text-muted">
        {count}
      </span>
    </label>
  );
}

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
  const [saved, setSaved] = useState(new Set<number>([2]));

  const toggleSave = (id: number) =>
    setSaved((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });

  const toggleSet = (set: Set<string>, value: string): Set<string> => {
    const next = new Set(set);
    next.has(value) ? next.delete(value) : next.add(value);
    return next;
  };

  const filteredOffers = useMemo(() => {
    let result = [...ALL_OFFERS] as JobOffer[];

    if (q.trim()) {
      const lq = q.toLowerCase();
      result = result.filter(
        (o) =>
          o.title.toLowerCase().includes(lq) ||
          o.company.toLowerCase().includes(lq) ||
          o.location.toLowerCase().includes(lq) ||
          o.stack.some((s) => s.toLowerCase().includes(lq))
      );
    }

    if (contracts.size > 0) {
      result = result.filter((o) => contracts.has(o.contract));
    }

    if (remotes.size > 0) {
      result = result.filter((o) => remotes.has(o.remote));
    }

    if (countries.size > 0) {
      result = result.filter((o) => countries.has(o.flag));
    }

    if (euPermitFree) {
      result = result.filter((o) => o.euPermit === "free");
    }

    if (selectedStack.size > 0) {
      result = result.filter((o) =>
        [...selectedStack].every((tech) =>
          o.stack.some((s) => s.toLowerCase() === tech.toLowerCase())
        )
      );
    }

    if (salaryMin > 0 || salaryMax < SALARY_MAX_BOUND) {
      result = result.filter((o) => {
        const mid = SALARY_MID[o.id] ?? 50;
        return mid >= salaryMin && mid <= salaryMax;
      });
    }

    if (sort === "salary") {
      result.sort((a, b) => (SALARY_MID[b.id] ?? 50) - (SALARY_MID[a.id] ?? 50));
    } else if (sort === "company") {
      result.sort((a, b) => a.company.localeCompare(b.company));
    }

    return result;
  }, [q, contracts, remotes, countries, euPermitFree, selectedStack, salaryMin, salaryMax, sort]);

  const countFor = (offers: typeof ALL_OFFERS, key: string, value: string) => {
    if (key === "contract") return offers.filter((o) => o.contract === value).length;
    if (key === "remote") return offers.filter((o) => o.remote === value).length;
    if (key === "country") return offers.filter((o) => o.flag === value).length;
    if (key === "euPermit") return offers.filter((o) => o.euPermit === "free").length;
    return 0;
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
  };

  const hasFilters =
    contracts.size > 0 ||
    remotes.size > 0 ||
    countries.size > 0 ||
    euPermitFree ||
    selectedStack.size > 0 ||
    salaryMin > 0 ||
    salaryMax < SALARY_MAX_BOUND;

  return (
    <div className="min-h-screen bg-background">
      {/* ── Top search bar ─────────────────────────────────────────── */}
      <div className="border-b border-border bg-surface">
        <div className="mx-auto max-w-7xl px-8 py-4">
          <div className="flex items-center gap-3">
            {/* Search pill */}
            <div className="flex flex-1 items-center gap-2.5 rounded-full border border-border bg-surface px-4.5 py-2.5 shadow-(--sh-card) focus-within:border-accent focus-within:ring-3 focus-within:ring-accent/10 transition-all">
              <SearchIcon />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Job title, skill, company, city…"
                className="w-full border-none bg-transparent font-sans text-[14px] font-medium text-foreground outline-none placeholder:text-muted"
              />
              {q && (
                <button
                  onClick={() => setQ("")}
                  className="shrink-0 text-muted transition-colors hover:text-foreground"
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <path d="M18 6 6 18M6 6l12 12" />
                  </svg>
                </button>
              )}
            </div>

            {/* Live badge */}
            <div className="hidden items-center gap-2 rounded-full border border-border bg-surface px-3.5 py-2.5 font-sans text-[12px] font-medium text-muted sm:flex">
              <LiveDot />
              Updated 2h ago · {ALL_OFFERS.length} offers
            </div>
          </div>
        </div>
      </div>

      {/* ── Layout: sidebar + results ──────────────────────────────── */}
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-8 py-6 lg:grid-cols-[280px_1fr]">

        {/* ── Filter sidebar ──────────────────────────────────────── */}
        <aside>
          <div className="rounded-lg border border-border bg-surface p-5">
            {/* Sidebar header */}
            <div className="mb-4.5 flex items-center justify-between">
              <h3 className="m-0 font-display text-[16px] font-bold text-foreground">
                Filters
              </h3>
              {hasFilters && (
                <button
                  onClick={resetFilters}
                  className="border-none bg-transparent p-0 font-sans text-[12px] font-medium text-accent hover:text-accent-hover"
                >
                  Reset
                </button>
              )}
            </div>

            {/* Contract type */}
            <div className="border-t border-border py-3.5">
              <span className="mb-2.5 block font-sans text-[12px] font-semibold tracking-[0.06em] text-muted uppercase">
                Contract
              </span>
              <FilterCheck
                label="CDI"
                checked={contracts.has("CDI")}
                count={countFor(ALL_OFFERS, "contract", "CDI")}
                onChange={() => setContracts(toggleSet(contracts, "CDI"))}
              />
              <FilterCheck
                label="Internship"
                checked={contracts.has("Stage")}
                count={countFor(ALL_OFFERS, "contract", "Stage")}
                onChange={() => setContracts(toggleSet(contracts, "Stage"))}
              />
              <FilterCheck
                label="Apprenticeship"
                checked={contracts.has("Alternance")}
                count={countFor(ALL_OFFERS, "contract", "Alternance")}
                onChange={() => setContracts(toggleSet(contracts, "Alternance"))}
              />
            </div>

            {/* Remote */}
            <div className="border-t border-border py-3.5">
              <span className="mb-2.5 block font-sans text-[12px] font-semibold tracking-[0.06em] text-muted uppercase">
                Remote
              </span>
              <FilterCheck
                label="Full remote"
                checked={remotes.has("full")}
                count={countFor(ALL_OFFERS, "remote", "full")}
                onChange={() => setRemotes(toggleSet(remotes, "full"))}
              />
              <FilterCheck
                label="Hybrid"
                checked={remotes.has("partial")}
                count={countFor(ALL_OFFERS, "remote", "partial")}
                onChange={() => setRemotes(toggleSet(remotes, "partial"))}
              />
              <FilterCheck
                label="On-site"
                checked={remotes.has("onsite")}
                count={countFor(ALL_OFFERS, "remote", "onsite")}
                onChange={() => setRemotes(toggleSet(remotes, "onsite"))}
              />
            </div>

            {/* Salary range */}
            <div className="border-t border-border py-3.5">
              <span className="mb-2.5 block font-sans text-[12px] font-semibold tracking-[0.06em] text-muted uppercase">
                Salary (k€ / year)
              </span>
              {/* Dual-handle track — container must be thumb-height (16px) */}
              <div className="relative mt-5 mb-2 h-4">
                {/* Gray base track, centered vertically in the 16px container */}
                <div
                  className="pointer-events-none absolute left-0 right-0 rounded-full bg-(--bg-alt)"
                  style={{ top: "6px", height: "4px" }}
                >
                  {/* Accent fill between the two thumbs */}
                  <div
                    className="absolute inset-y-0 rounded-full bg-accent"
                    style={{
                      left: `${(salaryMin / SALARY_MAX_BOUND) * 100}%`,
                      right: `${100 - (salaryMax / SALARY_MAX_BOUND) * 100}%`,
                    }}
                  />
                </div>

                {/* Min thumb — sits below max thumb in z-order */}
                <input
                  type="range"
                  min={0}
                  max={SALARY_MAX_BOUND}
                  step={5}
                  value={salaryMin}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    if (v < salaryMax) setSalaryMin(v);
                  }}
                  className="range-input"
                  style={{ zIndex: salaryMin > SALARY_MAX_BOUND * 0.9 ? 5 : 3 }}
                />
                {/* Max thumb */}
                <input
                  type="range"
                  min={0}
                  max={SALARY_MAX_BOUND}
                  step={5}
                  value={salaryMax}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    if (v > salaryMin) setSalaryMax(v);
                  }}
                  className="range-input"
                  style={{ zIndex: 4 }}
                />
              </div>
              {/* Labels */}
              <div className="flex justify-between font-mono text-[11px] text-muted">
                <span>{salaryMin === 0 ? "0" : `${salaryMin}k`}</span>
                <span>{salaryMax === SALARY_MAX_BOUND ? "140k+" : `${salaryMax}k`}</span>
              </div>
            </div>

            {/* Country */}
            <div className="border-t border-border py-3.5">
              <span className="mb-2.5 block font-sans text-[12px] font-semibold tracking-[0.06em] text-muted uppercase">
                Country
              </span>
              {COUNTRIES.map((c) => (
                <FilterCheck
                  key={c.flag}
                  label={
                    <span className="flex items-center gap-2">
                      <span className={`fi fi-${c.flag}`} />
                      {c.name}
                    </span>
                  }
                  checked={countries.has(c.flag)}
                  count={countFor(ALL_OFFERS, "country", c.flag)}
                  onChange={() => setCountries(toggleSet(countries, c.flag))}
                />
              ))}
            </div>

            {/* EU Permit */}
            <div className="border-t border-border py-3.5">
              <span className="mb-2.5 block font-sans text-[12px] font-semibold tracking-[0.06em] text-muted uppercase">
                EU Work Permit
              </span>
              <FilterCheck
                label="Not required"
                checked={euPermitFree}
                count={countFor(ALL_OFFERS, "euPermit", "free")}
                onChange={() => setEuPermitFree((v) => !v)}
              />
            </div>

            {/* Tech stack chips */}
            <div className="border-t border-border py-3.5">
              <span className="mb-2.5 block font-sans text-[12px] font-semibold tracking-[0.06em] text-muted uppercase">
                Tech stack
              </span>
              <div className="flex flex-wrap gap-1.5">
                {STACK_CHIPS.map((tech) => {
                  const active = selectedStack.has(tech);
                  return (
                    <button
                      key={tech}
                      onClick={() => setSelectedStack(toggleSet(selectedStack, tech))}
                      className={`inline-flex h-7 items-center rounded-full border px-2.5 font-sans text-[12px] font-medium transition-colors ${
                        active
                          ? "border-accent bg-accent text-white"
                          : "border-border bg-surface text-muted hover:border-accent hover:text-accent"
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

        {/* ── Results ─────────────────────────────────────────────── */}
        <div className="min-w-0">
          {/* Results bar */}
          <div className="mb-5 flex items-center justify-between">
            <p className="m-0 font-sans text-[13px] text-muted">
              <strong className="font-bold text-foreground">{filteredOffers.length}</strong>{" "}
              offer{filteredOffers.length !== 1 ? "s" : ""} found
            </p>

            <div className="flex items-center gap-2.5">
              {/* Sort select */}
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="h-9 rounded-full border border-border bg-surface px-3 font-sans text-[12px] font-medium text-foreground outline-none"
              >
                <option value="recent">Most recent</option>
                <option value="salary">Salary (high → low)</option>
                <option value="company">Company A → Z</option>
              </select>

              {/* View toggle */}
              <div className="flex rounded-full border border-border bg-surface p-0.75">
                <button
                  onClick={() => setView("grid")}
                  aria-label="Grid view"
                  className={`flex h-7.5 w-8 items-center justify-center rounded-full transition-colors ${
                    view === "grid"
                      ? "bg-accent-light text-accent"
                      : "text-muted hover:text-foreground"
                  }`}
                >
                  <GridIcon active={view === "grid"} />
                </button>
                <button
                  onClick={() => setView("list")}
                  aria-label="List view"
                  className={`flex h-7.5 w-8 items-center justify-center rounded-full transition-colors ${
                    view === "list"
                      ? "bg-accent-light text-accent"
                      : "text-muted hover:text-foreground"
                  }`}
                >
                  <ListIcon active={view === "list"} />
                </button>
              </div>
            </div>
          </div>

          {/* Cards */}
          {filteredOffers.length > 0 ? (
            <div
              className={
                view === "grid"
                  ? "grid grid-cols-1 gap-5 xl:grid-cols-2"
                  : "flex flex-col gap-4"
              }
            >
              {filteredOffers.map((offer) => (
                <JobCard
                  key={offer.id}
                  offer={offer}
                  saved={saved.has(offer.id)}
                  onToggleSave={() => toggleSave(offer.id)}
                />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border py-20 text-center">
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-accent-light text-accent">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="11" cy="11" r="8" />
                  <path d="m21 21-4.35-4.35" />
                </svg>
              </div>
              <p className="m-0 font-display text-[20px] font-bold text-foreground">
                No offers found
              </p>
              <p className="mt-2 mb-5 font-sans text-[14px] text-muted">
                Try broadening your search or adjusting the filters.
              </p>
              <button
                onClick={resetFilters}
                className="rounded-full bg-accent px-5 py-2.5 font-sans text-[13px] font-semibold text-white transition-colors hover:bg-accent-hover"
              >
                Reset filters
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

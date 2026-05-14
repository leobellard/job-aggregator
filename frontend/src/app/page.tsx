"use client";

import { useState } from "react";
import Link from "next/link";
import JobCard from "@/components/JobCard";
import LiveDot from "@/components/LiveDot";

const FEATURED_OFFERS = [
  {
    id: 1,
    title: "Senior Backend Engineer",
    company: "Doctolib",
    logo: "DT",
    logoBg: "#0061FF",
    location: "Paris",
    flag: "🇫🇷",
    remote: "partial",
    contract: "CDI",
    salary: "65k-85k €",
    stack: ["Go", "PostgreSQL", "Kubernetes", "gRPC"],
    summary:
      "Scale appointment infra serving 80M monthly users. Strong autonomy on architecture.",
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
    flag: "🇫🇷",
    remote: "full",
    contract: "CDI",
    salary: "55k-70k €",
    stack: ["TypeScript", "React", "GraphQL"],
    summary:
      "Build the member portal used by 500k+ insured. Design-system-first culture.",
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
    flag: "🇫🇷",
    remote: "full",
    contract: "CDI",
    salary: "65k-80k €",
    stack: ["Python", "Kafka", "Spark"],
    summary:
      "Build real-time streaming pipelines for music recommendation at 9.6B events/day.",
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
    flag: "🇩🇪",
    remote: "partial",
    contract: "Stage",
    salary: "1 200€/mo",
    stack: ["Java", "Spring", "PostgreSQL"],
    summary:
      "Join the platform team working on order management services across 25 markets.",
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
    flag: "🇬🇧",
    remote: "full",
    contract: "CDI",
    salary: "£45k-£65k",
    stack: ["Python", "SQL", "Looker"],
    summary:
      "Analyse user transaction patterns to improve product decisions across the bank.",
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
    flag: "🇳🇱",
    remote: "onsite",
    contract: "Stage",
    salary: "800€/mo",
    stack: ["React", "TypeScript", "GraphQL"],
    summary:
      "Work on the accommodation discovery experience used by 100M+ travellers.",
    posted: "5 hours ago",
    euPermit: "required",
  },
] as const;

const EU_COUNTRIES = [
  { code: "FR", flag: "🇫🇷", name: "France" },
  { code: "DE", flag: "🇩🇪", name: "Germany" },
  { code: "NL", flag: "🇳🇱", name: "Netherlands" },
  { code: "BE", flag: "🇧🇪", name: "Belgium" },
  { code: "ES", flag: "🇪🇸", name: "Spain" },
  { code: "PT", flag: "🇵🇹", name: "Portugal" },
  { code: "PL", flag: "🇵🇱", name: "Poland" },
  { code: "GB", flag: "🇬🇧", name: "United Kingdom" },
  { code: "SE", flag: "🇸🇪", name: "Sweden" },
  { code: "IT", flag: "🇮🇹", name: "Italy" },
  { code: "CH", flag: "🇨🇭", name: "Switzerland" },
  { code: "IE", flag: "🇮🇪", name: "Ireland" },
  { code: "DK", flag: "🇩🇰", name: "Denmark" },
  { code: "FI", flag: "🇫🇮", name: "Finland" },
  { code: "NO", flag: "🇳🇴", name: "Norway" },
  { code: "AT", flag: "🇦🇹", name: "Austria" },
  { code: "CZ", flag: "🇨🇿", name: "Czechia" },
  { code: "RO", flag: "🇷🇴", name: "Romania" },
];

const WHY_ITEMS = [
  {
    n: "01",
    title: "Salary, always.",
    desc: "Every card. Never behind a click.",
  },
  {
    n: "02",
    title: "Stack, upfront.",
    desc: "See the tech before you read the description.",
  },
  {
    n: "03",
    title: "AI summary.",
    desc: "Two honest lines per offer. Decide faster.",
  },
];

export default function Home() {
  const [saved, setSaved] = useState(new Set<number>([2]));
  const [q, setQ] = useState("");

  const toggleSave = (id: number) => {
    setSaved((prev) => {
      const next = new Set(prev);

      next.has(id) ? next.delete(id) : next.add(id);

      return next;
    });
  };

  return (
    <>
      {/* ── Hero ───────────────────────────────────────────────────── */}
      <section className="mx-auto max-w-245 px-8 pt-15 pb-14 text-center">
        {/* Eyebrow pill */}
        <div className="mb-5.5 inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3.5 py-1.5 font-sans text-[12px] font-medium text-muted">
          <LiveDot />
          Updated 2 hours ago · 1 243 offers
        </div>

        {/* Title */}
        <h1 className="mt-0 mb-4.5 font-display text-4xl font-bold leading-[1.05] tracking-tight text-foreground md:text-[56px]">
          The tech job board built for{" "}
          <em className="not-italic text-accent">Europe.</em>
        </h1>

        {/* Subtitle */}
        <p className="mt-0 mb-8 font-sans text-[18px] leading-normal text-muted">
          Verified offers. Real salaries. Across 18 countries — in one search.
        </p>

        {/* EU flags */}
        <div className="mb-8 flex flex-wrap items-center justify-center gap-1.5">
          {EU_COUNTRIES.map((country) => (
            <span
              key={country.code}
              title={country.name}
              className="text-[22px] leading-none"
              style={{ filter: "saturate(1.1)" }}
            >
              {country.flag}
            </span>
          ))}

          <span className="ml-2.5 rounded-full bg-accent-light px-2.5 py-1 font-mono text-[12px] font-medium text-accent">
            18 countries covered
          </span>
        </div>

        {/* Search bar */}
        <form
          onSubmit={(e) => e.preventDefault()}
          className="mx-auto mb-6 flex max-w-195 flex-col gap-2 rounded-2xl border border-border bg-surface p-3 shadow-(--sh-card) md:flex-row md:gap-0 md:rounded-[28px] md:p-1.5"
        >
          {/* Search input */}
          <div className="flex min-h-14 min-w-0 w-full items-center gap-2 rounded-xl border border-border px-4.5 md:h-12 md:min-h-0 md:w-auto md:flex-1 md:rounded-none md:border-0 md:border-r md:border-solid md:border-border">
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="shrink-0 text-muted"
            >
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.35-4.35" />
            </svg>

            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Job title, skill, company…"
              className="w-full border-none bg-transparent font-sans text-[14px] font-medium text-foreground outline-none placeholder:text-muted"
            />
          </div>

          {/* Location select */}
          <div className="flex min-h-14 min-w-0 w-full items-center gap-2 rounded-xl border border-border px-4.5 md:h-12 md:min-h-0 md:w-auto md:flex-1 md:rounded-none md:border-0 md:border-l md:border-solid md:border-border">
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="shrink-0 text-muted"
            >
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
              <circle cx="12" cy="10" r="3" />
            </svg>

            <select className="w-full border-none bg-transparent font-sans text-[14px] font-medium text-foreground outline-none">
              <option>All cities</option>
              <option>Paris</option>
              <option>Berlin</option>
              <option>Amsterdam</option>
              <option>London</option>
            </select>
          </div>

          {/* Submit button */}
          <button
            type="submit"
            className="h-14 w-full shrink-0 rounded-xl border-none bg-accent px-7 font-sans text-[14px] font-semibold text-white transition-colors hover:bg-accent-hover md:h-12 md:w-auto md:rounded-full"
          >
            Search
          </button>
        </form>

        {/* Stats strip */}
        <div className="flex flex-wrap items-center justify-center gap-4 font-sans text-[13px] font-medium text-muted">
          <span>
            <strong className="font-bold text-foreground">1 263</strong> offers
          </span>

          <span className="text-(--border-strong)">·</span>

          <span>
            <strong className="font-bold text-foreground">18</strong> EU
            countries
          </span>

          <span className="text-(--border-strong)">·</span>

          <span className="flex items-center gap-1.5">
            <LiveDot />
            Updated 2h
          </span>

          <span className="text-(--border-strong)">·</span>

          <span>
            <strong className="font-bold text-foreground">87</strong> companies
          </span>
        </div>
      </section>

      {/* ── Featured this week ─────────────────────────────────────── */}
      <section className="mx-auto max-w-7xl px-8 py-12">
        <div className="mb-6 flex items-end justify-between">
          <h2 className="m-0 font-display text-[30px] font-bold leading-[1.1] tracking-[-0.02em] text-foreground">
            Featured this week
          </h2>

          <Link
            href="/jobs"
            className="font-sans text-[13px] font-medium text-accent no-underline"
          >
            See all →
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {FEATURED_OFFERS.map((offer) => (
            <JobCard
              key={offer.id}
              offer={offer}
              saved={saved.has(offer.id)}
              onToggleSave={() => toggleSave(offer.id)}
            />
          ))}
        </div>
      </section>

      {/* ── Why we're different ────────────────────────────────────── */}
      <section className="border-t border-b border-border bg-surface">
        <div className="mx-auto max-w-7xl px-8 py-16">
          <h2 className="mb-10 m-0 font-display text-[30px] font-bold leading-[1.1] tracking-[-0.02em] text-foreground">
            Why we&apos;re different
          </h2>

          <div className="grid grid-cols-1 gap-12 md:grid-cols-3">
            {WHY_ITEMS.map((item) => (
              <div key={item.n}>
                <span className="mb-3.5 block font-mono text-[12px] font-bold tracking-widest text-accent">
                  {item.n}
                </span>

                <h4 className="mt-0 mb-2 font-display text-[22px] font-bold leading-[1.2] tracking-[-0.01em] text-foreground">
                  {item.title}
                </h4>

                <p className="m-0 font-sans text-[14px] leading-normal text-muted">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Footer ─────────────────────────────────────────────────── */}
      <footer className="bg-primary px-8 py-10">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4">
          <span className="font-display text-[20px] font-extrabold text-white">
            EuroTech
          </span>

          <p className="m-0 flex-1 text-center font-sans text-[13px] text-[#94A3B8]">
            Aggregating verified tech offers from 18 European countries,
            powered by WeLoveDevs.
          </p>

          <div className="flex gap-6 font-sans text-[13px] font-medium text-[#94A3B8]">
            {["API", "WeLoveDevs", "Legal", "RSS"].map((label) => (
              <a
                key={label}
                href="#"
                className="text-inherit no-underline transition-colors hover:text-white"
              >
                {label}
              </a>
            ))}
          </div>
        </div>
      </footer>
    </>
  );
}

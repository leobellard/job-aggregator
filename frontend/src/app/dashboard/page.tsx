"use client";

import { useEffect, useState } from "react";
import { MetricCard } from "@/components/dashboard/MetricCard";
import { CompactJobCard, type CompactOffer } from "@/components/dashboard/CompactJobCard";
import { LineChart } from '@mui/x-charts/LineChart';
import { TrendingUp, Sparkles } from "lucide-react";
import { authApi } from "@/lib/api";

const data = [12, 18, 24, 38, 45, 52, 68, 85, 102];

const METRICS = [
  { value: "1 263", label: "Total EU offers", trend: "+8.2%" },
  { value: "+47",   label: "New since last visit", trend: "this week" },
  { value: "€ 64k", label: "Avg salary · your stack", trend: "+12%" },
  { value: "France", label: "Top hiring country", trend: "24.7%" },
];

const COUNTRY_COUNTS = [
  { name: "France", count: 312 },
  { name: "Germany", count: 241 },
  { name: "United Kingdom", count: 198 },
  { name: "Netherlands", count: 134 },
  { name: "Spain", count: 98  },
  { name: "Belgium", count: 76  },
  { name: "Poland", count: 71  },
  { name: "Sweden", count: 54  },
  { name: "Switzerland", count: 43  },
  { name: "Portugal", count: 36  },
];
const MAX_COUNT = 312;

const SAVED_OFFERS: CompactOffer[] = [
  {
    id: 2, company: "Alan", logo: "A", logoBg: "#F45D48",
    location: "Paris", remote: "full",
    contract: "CDI", exp: "3y", salary: "55k–70k",
    stack: ["TypeScript", "React", "GraphQL"],
    title: "Frontend Developer · React", posted: "5 hours ago",
  },
];

const RECOMMENDED_OFFERS: CompactOffer[] = [
  {
    id: 1, company: "Doctolib", logo: "D", logoBg: "#0061FF",
    location: "Paris", remote: "partial",
    contract: "CDI", exp: "5y", salary: "65k–85k",
    stack: ["Go", "PostgreSQL", "Kubernetes"], extra: 1,
    title: "Senior Backend Engineer", posted: "2 days ago",
  },
  {
    id: 7, company: "Qonto", logo: "Q", logoBg: "#191919",
    location: "Paris", remote: "full",
    contract: "CDI", exp: "4y", salary: "60k–80k",
    stack: ["Terraform", "AWS", "Rust"], extra: 3,
    title: "DevOps · Platform", posted: "3 days ago",
  },
  {
    id: 9, company: "Spendesk", logo: "S", logoBg: "#7B61FF",
    location: "Barcelona", remote: "full",
    contract: "CDI", exp: "3y", salary: "55k–70k",
    stack: ["Python", "PyTorch", "Ray"],
    title: "ML Engineer", posted: "1 week ago",
  },
];

export default function Dashboard() {
  const [firstName, setFirstName] = useState<string | null>(null);

  useEffect(() => {
    authApi.me().then(u => setFirstName(u.first_name ?? u.email)).catch(() => {});
  }, []);

  return (
    <main className="flex-1 bg-background">
      <div className="px-10 py-8 max-w-[1580px] mx-auto flex flex-col gap-5">

        <div
          className="rounded-xl flex justify-between items-center flex-wrap gap-5 text-white bg-primary"
          style={{
            padding: "32px 40px",
          }}
        >
          <div>
            <h2 className="text-display-s m-0 mb-1.5">Hello {firstName ?? "…"} !</h2>
            <p className="text-body m-0" style={{ opacity: 0.85 }}>
              Here's a snapshot of the market matching your profile.
            </p>
          </div>
          <div
            className="font-display font-bold text-[28px] leading-none text-accent bg-white flex items-baseline gap-1.5 shrink-0"
            style={{ padding: "14px 22px", borderRadius: 10 }}
          >
            145
            <small className="font-mono font-medium text-[11px] text-muted uppercase tracking-wider">
              new offers match your profile
            </small>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-[14px]">
          {METRICS.map((m) => (
            <MetricCard key={m.label} icon={<TrendingUp />} {...m} />
          ))}
        </div>

        <div
          className="rounded-[10px] flex gap-[14px] items-center"
          style={{
            background: "var(--accent-tint)",
            border: "1px solid var(--accent-light)",
            padding: "20px 28px",
          }}
        >
          <div
            className="w-9 h-9 rounded-full flex items-center justify-center shrink-0 text-white"
            style={{ background: "var(--accent)" }}
          >
            <Sparkles />
          </div>
          <div>
            <small
              className="font-mono font-semibold text-[11px] uppercase tracking-wider block mb-1"
              style={{ color: "var(--accent)" }}
            >
              AI insight
            </small>
            <p className="text-body font-medium m-0">
              AI-driven hiring trends in Paris show that developers combining Python, FastAPI, and cloud deployment skills are receiving noticeably higher offers this month. Companies scaling internal AI tools and automation platforms are especially targeting backend engineers capable of building fast, production-ready APIs, with average salary ranges trending around 12% above standard full-stack roles.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-[18px]">

          <div className="bg-surface border border-border rounded-[10px] p-[26px]">
          </div>

          <div className="bg-surface border border-border rounded-[10px] p-[26px]">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-display font-bold text-[16px]">
                New offers · last 8 weeks
              </h3>
              <span
                className="text-[12px] font-medium text-accent"
              >
                +23%
              </span>
            </div>

            <LineChart
              xAxis={[
                {
                  data: ["Week-8","Week-7", "Week-6","Week-5", "Week-4","Week-3", "Week-2", "Week-1", "Now"],
                  scaleType: "point",
                },
              ]}
              yAxis={[
                {
                  min: 0,
                  max: Math.max(...data),
                },
              ]}
              series={[
                {
                  data: data,
                  color: "var(--accent)",
                  area: true,
                  curve: "natural",
                },
              ]}
              height={200}
            />
          </div>
        </div>

        <div className="bg-surface border border-border rounded-[10px] p-[26px]">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-display font-bold text-[16px] m-0">Offers by Country</h3>
            <span className="text-[12px] font-medium" style={{ color: "var(--accent)" }}>
              1 263 total · 18 countries
            </span>
          </div>
          <div className="flex flex-col gap-[10px] mt-2">
            {COUNTRY_COUNTS.map((c) => {
              const pct = (c.count / MAX_COUNT) * 100;
              const barColor =
                pct > 70
                  ? "var(--accent)"
                  : pct > 40
                  ? "rgba(99,102,241,0.65)"
                  : "rgba(99,102,241,0.35)";
              return (
                <div
                  key={c.name}
                  className="grid items-center gap-[14px] text-[12px] font-medium"
                  style={{ gridTemplateColumns: "200px 1fr 72px" }}
                >
                  <span className="flex items-center text-foreground font-medium">
                    {c.name}
                  </span>
                  <div
                    className="relative h-[14px] rounded-[3px] overflow-hidden"
                    style={{ background: "var(--bg-alt)" }}
                  >
                    <div
                      className="h-full rounded-[3px]"
                      style={{ width: `${pct}%`, background: barColor }}
                    />
                  </div>
                  <span className="font-mono text-[11px] text-right" style={{ color: "var(--text-muted)" }}>
                    {c.count}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* ── Saved + Recommended ─────────────────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-[18px] pb-8">

          <div className="bg-surface border border-border rounded-[10px] p-[26px]">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-display font-bold text-[16px] m-0">Your saved offers</h3>
              <span className="text-[12px] font-medium cursor-pointer" style={{ color: "var(--accent)" }}>
                {SAVED_OFFERS.length} →
              </span>
            </div>
            {SAVED_OFFERS.length === 0 ? (
              <div
                className="p-7 text-center rounded-[8px] border border-dashed border-border"
                style={{ background: "var(--bg-alt)" }}
              >
                <p className="text-body text-muted m-0">
                  No saved offers yet. Click the bookmark on any card to save it.
                </p>
              </div>
            ) : (
              <div className="flex flex-col gap-2.5">
                {SAVED_OFFERS.map((o) => (
                  <CompactJobCard key={o.id} offer={o} saved />
                ))}
              </div>
            )}
          </div>

          <div className="bg-surface border border-border rounded-[10px] p-[26px]">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-display font-bold text-[16px] m-0">Recommended for you</h3>
              <span className="text-[12px] font-medium cursor-pointer" style={{ color: "var(--accent)" }}>
                See all
              </span>
            </div>
            <div className="flex flex-col gap-2.5">
              {RECOMMENDED_OFFERS.map((o) => (
                <CompactJobCard key={o.id} offer={o} />
              ))}
            </div>
          </div>

        </div>
      </div>
    </main>
  );
}

"use client";

import { useState, useRef, useEffect } from "react";
import LiveDot from "@/components/LiveDot";

type Tab = "dashboard" | "offers" | "users" | "ingestion" | "logs";

interface LogEntry {
  ts: string;
  lvl: "INFO" | "WARN" | "ERROR";
  msg: string;
}

const OFFERS = [
  { id: 1,  title: "Senior Backend Engineer",    company: "Doctolib",    stack: "Go",        posted: "2 days ago"  },
  { id: 2,  title: "Frontend Developer · React", company: "Alan",        stack: "TypeScript", posted: "5 hours ago" },
  { id: 3,  title: "Data Engineer · Streaming",  company: "Deezer",      stack: "Python",    posted: "1 day ago"   },
  { id: 4,  title: "Backend Engineering Intern",  company: "Zalando",     stack: "Java",      posted: "3 hours ago" },
  { id: 5,  title: "Data Analyst",               company: "Monzo",       stack: "Python",    posted: "12 hours ago"},
  { id: 6,  title: "Frontend Developer Intern",  company: "Booking.com", stack: "React",     posted: "5 hours ago" },
  { id: 7,  title: "DevOps · Platform",          company: "Qonto",       stack: "Terraform", posted: "3 days ago"  },
  { id: 8,  title: "Senior Software Engineer",   company: "Spotify",     stack: "Java",      posted: "2 days ago"  },
  { id: 9,  title: "ML Engineer",                company: "Spendesk",    stack: "Python",    posted: "1 week ago"  },
  { id: 10, title: "Apprenticeship · Fullstack", company: "Aircall",     stack: "Ruby",      posted: "4 hours ago" },
  { id: 11, title: "Senior Backend Engineer",    company: "Adyen",       stack: "Java",      posted: "6 days ago"  },
  { id: 12, title: "iOS Developer",              company: "Revolut",     stack: "Swift",     posted: "6 days ago"  },
];

const USERS = [
  { name: "Marc Dupont",   email: "marc@epitech.eu",  stack: "Python, Go",        joined: "2 days ago",  status: "Active"   },
  { name: "Léa Martin",   email: "lea.m@42.fr",       stack: "TypeScript, React", joined: "1 week ago",  status: "Active"   },
  { name: "Théo Bernard", email: "theo@gmail.com",    stack: "Rust",              joined: "3 weeks ago", status: "Active"   },
  { name: "Sara Bel",     email: "s.bel@estia.fr",    stack: "Swift, Kotlin",     joined: "1 month ago", status: "Inactive" },
];

const INITIAL_LOGS: LogEntry[] = [
  { ts: "14:23:08", lvl: "INFO", msg: "ingestion.start source=welovedevs" },
  { ts: "14:23:09", lvl: "INFO", msg: "auth.token refresh ok" },
  { ts: "14:23:11", lvl: "INFO", msg: "fetch.page=1 received=50 elapsed=1.8s" },
  { ts: "14:23:14", lvl: "INFO", msg: "fetch.page=2 received=50 elapsed=2.1s" },
  { ts: "14:23:18", lvl: "WARN", msg: "dedupe.skip id=wd_8821 reason=already_seen" },
  { ts: "14:23:22", lvl: "INFO", msg: "ai.summarize batch=24 model=haiku-4.5" },
  { ts: "14:23:38", lvl: "INFO", msg: "db.upsert affected=243 inserted=47" },
  { ts: "14:27:20", lvl: "INFO", msg: "ingestion.complete total=1243 new=47 updated=196" },
];

const NAV_ITEMS: [Tab, string, string][] = [
  ["dashboard", "📊", "Dashboard"],
  ["offers",    "📋", "Offers"],
  ["users",     "👥", "Users"],
  ["ingestion", "⚙",  "Ingestion"],
  ["logs",      "📜", "Logs"],
];

const TAB_LABELS: Record<Tab, string> = {
  dashboard: "Dashboard",
  offers:    "Offers",
  users:     "Users",
  ingestion: "Ingestion",
  logs:      "Logs",
};

// ── Atoms ──────────────────────────────────────────────────────────────────

function Tag({ label }: { label: string }) {
  return (
    <span className="inline-flex items-center h-5.5 px-2 rounded font-mono text-[10px] font-medium leading-none tracking-[-0.01em] bg-accent-light text-accent">
      {label}
    </span>
  );
}

function StatusBadge({ status }: { status: string }) {
  const active = status === "Active" || status === "approved" || status === "SUCCESS";
  return (
    <span
      className={`inline-flex items-center h-5.5 px-2 rounded font-sans text-[11px] font-semibold leading-none tracking-[0.01em] ${
        active
          ? "bg-(--success-light) text-[#065F46]"
          : "bg-(--bg-alt) text-muted"
      }`}
    >
      {status}
    </span>
  );
}

function RunningBadge({ running }: { running: boolean }) {
  return (
    <span
      className={`inline-flex items-center h-5.5 px-2 rounded font-sans text-[11px] font-semibold leading-none ${
        running
          ? "bg-(--warning-light) text-[#92400E]"
          : "bg-(--success-light) text-[#065F46]"
      }`}
    >
      {running ? "RUNNING" : "SUCCESS"}
    </span>
  );
}

function LiveBadge() {
  return (
    <span className="inline-flex items-center h-5.5 px-2 rounded font-sans text-[11px] font-semibold leading-none bg-(--success-light) text-[#065F46]">
      live
    </span>
  );
}


// ── Terminal ───────────────────────────────────────────────────────────────

function Terminal({ logs, heightClass = "h-[220px]" }: { logs: LogEntry[]; heightClass?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (ref.current) ref.current.scrollTop = ref.current.scrollHeight;
  }, [logs]);

  return (
    <div
      ref={ref}
      className={`rounded-lg px-5 py-4 overflow-y-auto font-mono text-[12px] leading-[1.7] text-[#A5B4FC] bg-[#0B1220] ${heightClass}`}
    >
      {logs.map((l, i) => (
        <div key={i}>
          <span className="text-[#64748B]">{l.ts}</span>{" "}
          <span className={l.lvl === "WARN" ? "text-warning" : "text-success"}>
            [{l.lvl}]
          </span>{" "}
          {l.msg}
        </div>
      ))}
    </div>
  );
}

// ── Table helpers ──────────────────────────────────────────────────────────

function Th({ children }: { children?: React.ReactNode }) {
  return (
    <th className="text-left px-4 py-3 font-mono text-[11px] font-semibold uppercase tracking-[0.06em] text-muted bg-(--bg-alt) border-b border-border">
      {children}
    </th>
  );
}

function Td({ children, className = "" }: { children?: React.ReactNode; className?: string }) {
  return (
    <td className={`px-4 py-3.5 font-sans text-[13px] leading-normal ${className}`}>
      {children}
    </td>
  );
}

// ── Tab content ────────────────────────────────────────────────────────────

function OffersTable() {
  return (
    <div className="overflow-x-auto rounded-xl border border-border overflow-hidden">
      <table className="w-full border-collapse bg-surface">
        <thead>
          <tr>
            <Th />
            <Th>Title</Th>
            <Th>Company</Th>
            <Th>Stack</Th>
            <Th>Posted</Th>
            <Th>Status</Th>
            <Th />
          </tr>
        </thead>
        <tbody>
          {OFFERS.map((o, idx) => (
            <tr
              key={o.id}
              className={`hover:bg-(--bg-alt) transition-colors ${idx < OFFERS.length - 1 ? "border-b border-border" : ""}`}
            >
              <Td>
                <input type="checkbox" className="accent-accent" />
              </Td>
              <Td className="font-semibold text-foreground">{o.title}</Td>
              <Td className="text-foreground">{o.company}</Td>
              <Td><Tag label={o.stack} /></Td>
              <Td className="text-muted">{o.posted}</Td>
              <Td><StatusBadge status="approved" /></Td>
              <Td className="text-right text-muted cursor-pointer">⋯</Td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function UsersTable() {
  return (
    <div className="overflow-x-auto rounded-xl border border-border overflow-hidden">
      <table className="w-full border-collapse bg-surface">
        <thead>
          <tr>
            <Th>Name</Th>
            <Th>Email</Th>
            <Th>Stack</Th>
            <Th>Joined</Th>
            <Th>Status</Th>
          </tr>
        </thead>
        <tbody>
          {USERS.map((u, idx) => (
            <tr
              key={idx}
              className={`hover:bg-(--bg-alt) transition-colors ${idx < USERS.length - 1 ? "border-b border-border" : ""}`}
            >
              <Td className="font-semibold text-foreground">{u.name}</Td>
              <Td className="text-muted">{u.email}</Td>
              <Td><Tag label={u.stack} /></Td>
              <Td className="text-muted">{u.joined}</Td>
              <Td><StatusBadge status={u.status} /></Td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function IngestionTab({
  logs,
  setLogs,
}: {
  logs: LogEntry[];
  setLogs: React.Dispatch<React.SetStateAction<LogEntry[]>>;
}) {
  const [running, setRunning] = useState(false);

  const fmt = (d: Date) => d.toTimeString().slice(0, 8);

  const triggerIngestion = async () => {
    if (running) return;
    setRunning(true);
    setLogs((prev) => [
      ...prev,
      { ts: fmt(new Date()), lvl: "INFO", msg: "ingestion.start source=welovedevs trigger=manual" },
    ]);

    try {
      const BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";
      const res = await fetch(`${BASE_URL}/admin/ingest`, {
        method: "POST",
        credentials: "include",
      });

      if (res.ok) {
        const data = await res.json();
        setLogs((prev) => [
          ...prev,
          { ts: fmt(new Date()), lvl: "INFO", msg: `ingestion.accepted status=${data.status} max_pages=${data.max_pages}` },
          { ts: fmt(new Date()), lvl: "INFO", msg: "pipeline running in background — check logs for progress" },
        ]);
      } else {
        setLogs((prev) => [
          ...prev,
          { ts: fmt(new Date()), lvl: "ERROR", msg: `ingestion.failed http=${res.status} — are you logged in as admin?` },
        ]);
      }
    } catch (err) {
      setLogs((prev) => [
        ...prev,
        { ts: fmt(new Date()), lvl: "ERROR", msg: `ingestion.error — ${err instanceof Error ? err.message : "network error"}` },
      ]);
    } finally {
      setRunning(false);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Status panel */}
      <div className="bg-surface border border-border rounded-xl p-5.5 grid grid-cols-[1fr_auto] gap-6 items-center">
        <div className="flex items-center gap-3.5">
          <LiveDot />
          <div>
            <h4 className="m-0 mb-1 font-sans text-[14px] font-semibold text-foreground flex items-center gap-2">
              {running ? "Running…" : "Pipeline healthy"}
              <RunningBadge running={running} />
            </h4>
            <span className="font-sans text-[12px] font-medium text-muted">
              Last run: 2026-04-27 14:23:08 UTC · 1&nbsp;243 offers synced · 4m 12s
            </span>
          </div>
        </div>
        <button
          onClick={triggerIngestion}
          disabled={running}
          className={`inline-flex items-center justify-center gap-2 h-11 px-5 rounded-full border-none font-sans text-[14px] font-semibold transition-all ${
            running
              ? "bg-border text-muted cursor-not-allowed"
              : "bg-accent text-white cursor-pointer hover:bg-accent-hover"
          }`}
        >
          {running ? "⏳" : "▶"} Trigger ingestion
        </button>
      </div>

      {/* Log stream */}
      <div className="bg-surface border border-border rounded-xl p-5.5">
        <div className="flex justify-between items-center mb-3.5">
          <h4 className="m-0 font-sans text-[13px] font-semibold text-foreground">
            Log stream
          </h4>
          <LiveBadge />
        </div>
        <Terminal logs={logs} heightClass="h-[220px]" />
      </div>
    </div>
  );
}

// ── Page ───────────────────────────────────────────────────────────────────

export default function AdminPage() {
  const [tab, setTab] = useState<Tab>("ingestion");
  const [logs, setLogs] = useState<LogEntry[]>(INITIAL_LOGS);

  return (
    <div className="grid grid-cols-[220px_1fr] min-h-[calc(100vh-73px)]">
      {/* Sidebar */}
      <aside className="bg-surface border-r border-border flex flex-col pt-6">
        {/* Brand */}
        <div className="px-5 pb-5 flex items-center gap-2 font-display text-[16px] font-extrabold text-foreground leading-none">
          devjobs
          <span className="font-mono text-[9px] font-medium bg-(--bg-alt) px-1.75 py-1 rounded text-muted uppercase tracking-[0.06em]">
            admin
          </span>
        </div>

        {/* Nav */}
        <nav className="flex flex-col gap-0.5">
          {NAV_ITEMS.map(([key, icon, label]) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              className={`flex items-center gap-2.5 px-5 py-2.5 text-[13px] font-sans border-none border-r-2 text-left w-full cursor-pointer transition-colors ${
                tab === key
                  ? "bg-accent-light text-accent font-semibold border-r-accent"
                  : "bg-transparent text-muted font-medium border-r-transparent hover:bg-(--bg-alt) hover:text-foreground"
              }`}
            >
              <span>{icon}</span>
              {label}
            </button>
          ))}
        </nav>
      </aside>

      {/* Main */}
      <main className="bg-background px-8 py-7">
        <h1 className="m-0 mb-6 font-display text-[28px] font-bold leading-[1.1] tracking-[-0.02em] text-foreground">
          {TAB_LABELS[tab]}
        </h1>

        {(tab === "dashboard" || tab === "offers") && <OffersTable />}
        {tab === "users" && <UsersTable />}
        {tab === "ingestion" && <IngestionTab logs={logs} setLogs={setLogs} />}
        {tab === "logs" && <Terminal logs={logs} heightClass="h-[400px]" />}
      </main>
    </div>
  );
}

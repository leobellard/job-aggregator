"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import LiveDot from "@/components/LiveDot";
import { authApi } from "@/lib/api";

type Tab = "offers" | "users" | "ingestion" | "logs";

interface LogEntry {
  ts: string;
  lvl: "INFO" | "WARN" | "ERROR";
  msg: string;
}

interface ApiOffer {
  id: string;
  title: string;
  company_name: string;
  country?: string;
  contract_type_unified?: string;
  tech_stack?: string[];
  posted_at?: string;
  is_active: boolean;
}

interface ApiUser {
  id: string;
  email: string;
  role: string;
  first_name?: string;
  last_name?: string;
  created_at?: string;
}

const INITIAL_LOGS: LogEntry[] = [
  { ts: "—", lvl: "INFO", msg: "No ingestion run yet. Click 'Trigger ingestion' to start." },
];

const NAV_ITEMS: [Tab, string, string][] = [
  ["offers",    "📋", "Offers"],
  ["users",     "👥", "Users"],
  ["ingestion", "⚙",  "Ingestion"],
  ["logs",      "📜", "Logs"],
];

const TAB_LABELS: Record<Tab, string> = {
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
  const [offers, setOffers] = useState<ApiOffer[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const size = 20;

  useEffect(() => {
    setLoading(true);
    const BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";
    fetch(`${BASE_URL}/admin/offers?page=${page}&size=${size}`, { credentials: "include" })
      .then(r => r.json())
      .then(data => { setOffers(data.offers ?? []); setTotal(data.total ?? 0); })
      .finally(() => setLoading(false));
  }, [page]);

  const toggleActive = async (id: string, current: boolean) => {
    const BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";
    await fetch(`${BASE_URL}/admin/offers/${id}?is_active=${!current}`, {
      method: "PATCH",
      credentials: "include",
    });
    setOffers(prev => prev.map(o => o.id === id ? { ...o, is_active: !current } : o));
  };

  if (loading) return <p className="text-muted text-[13px]">Loading offers…</p>;

  return (
    <div className="flex flex-col gap-4">
      <div className="overflow-x-auto rounded-xl border border-border overflow-hidden">
        <table className="w-full border-collapse bg-surface">
          <thead>
            <tr>
              <Th>Title</Th>
              <Th>Company</Th>
              <Th>Country</Th>
              <Th>Contract</Th>
              <Th>Stack</Th>
              <Th>Status</Th>
              <Th>Action</Th>
            </tr>
          </thead>
          <tbody>
            {offers.map((o, idx) => (
              <tr
                key={o.id}
                className={`hover:bg-(--bg-alt) transition-colors ${idx < offers.length - 1 ? "border-b border-border" : ""}`}
              >
                <Td className="font-semibold text-foreground">{o.title}</Td>
                <Td className="text-foreground">{o.company_name}</Td>
                <Td className="text-muted">{o.country ?? "—"}</Td>
                <Td className="text-muted">{o.contract_type_unified ?? "—"}</Td>
                <Td>{o.tech_stack?.slice(0, 2).map(s => <Tag key={s} label={s} />)}</Td>
                <Td><StatusBadge status={o.is_active ? "Active" : "Inactive"} /></Td>
                <Td>
                  <button
                    onClick={() => toggleActive(o.id, o.is_active)}
                    className="text-[12px] font-semibold px-3 py-1 rounded-full border border-border bg-transparent cursor-pointer hover:bg-(--bg-alt) transition-colors text-foreground"
                  >
                    {o.is_active ? "Deactivate" : "Activate"}
                  </button>
                </Td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex items-center justify-between text-[13px] text-muted">
        <span>{total} offers total</span>
        <div className="flex gap-2">
          <button
            onClick={() => setPage(p => Math.max(0, p - 1))}
            disabled={page === 0}
            className="px-3 py-1 rounded border border-border bg-transparent cursor-pointer disabled:opacity-40"
          >← Prev</button>
          <span className="px-2 py-1">Page {page + 1} / {Math.ceil(total / size) || 1}</span>
          <button
            onClick={() => setPage(p => p + 1)}
            disabled={(page + 1) * size >= total}
            className="px-3 py-1 rounded border border-border bg-transparent cursor-pointer disabled:opacity-40"
          >Next →</button>
        </div>
      </div>
    </div>
  );
}

function UsersTable() {
  const [users, setUsers] = useState<ApiUser[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const size = 50;

  useEffect(() => {
    setLoading(true);
    const BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";
    fetch(`${BASE_URL}/admin/users?page=${page}&size=${size}`, { credentials: "include" })
      .then(r => r.json())
      .then(data => { setUsers(data.users ?? []); setTotal(data.total ?? 0); })
      .finally(() => setLoading(false));
  }, [page]);

  if (loading) return <p className="text-muted text-[13px]">Loading users…</p>;

  return (
    <div className="flex flex-col gap-4">
      <div className="overflow-x-auto rounded-xl border border-border overflow-hidden">
        <table className="w-full border-collapse bg-surface">
          <thead>
            <tr>
              <Th>Name</Th>
              <Th>Email</Th>
              <Th>Role</Th>
              <Th>Joined</Th>
            </tr>
          </thead>
          <tbody>
            {users.map((u, idx) => (
              <tr
                key={u.id}
                className={`hover:bg-(--bg-alt) transition-colors ${idx < users.length - 1 ? "border-b border-border" : ""}`}
              >
                <Td className="font-semibold text-foreground">
                  {u.first_name || u.last_name ? `${u.first_name ?? ""} ${u.last_name ?? ""}`.trim() : "—"}
                </Td>
                <Td className="text-muted">{u.email}</Td>
                <Td>
                  <span className={`inline-flex items-center h-5.5 px-2 rounded font-sans text-[11px] font-semibold leading-none tracking-[0.01em] ${
                    u.role === "admin"
                      ? "bg-(--success-light) text-[#065F46]"
                      : "bg-(--bg-alt) text-muted"
                  }`}>
                    {u.role}
                  </span>
                </Td>
                <Td className="text-muted">
                  {u.created_at ? new Date(u.created_at).toLocaleDateString() : "—"}
                </Td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex items-center justify-between text-[13px] text-muted">
        <span>{total} users total</span>
        <div className="flex gap-2">
          <button
            onClick={() => setPage(p => Math.max(0, p - 1))}
            disabled={page === 0}
            className="px-3 py-1 rounded border border-border bg-transparent cursor-pointer disabled:opacity-40"
          >← Prev</button>
          <span className="px-2 py-1">Page {page + 1} / {Math.ceil(total / size) || 1}</span>
          <button
            onClick={() => setPage(p => p + 1)}
            disabled={(page + 1) * size >= total}
            className="px-3 py-1 rounded border border-border bg-transparent cursor-pointer disabled:opacity-40"
          >Next →</button>
        </div>
      </div>
    </div>
  );
}

interface IngestionStatus {
  running: boolean;
  logs: LogEntry[];
  last_run_at: string | null;
  last_duration_s: number | null;
  last_summary: {
    raw_fetched: number;
    eu_kept: number;
    eu_rejected: number;
    db_inserted: number;
    db_updated: number;
  } | null;
}

function IngestionTab() {
  const BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";
  const [status, setStatus] = useState<IngestionStatus>({
    running: false,
    logs: [],
    last_run_at: null,
    last_duration_s: null,
    last_summary: null,
  });

  const fetchStatus = async () => {
    try {
      const res = await fetch(`${BASE_URL}/admin/ingestion/status`, { credentials: "include" });
      if (res.ok) setStatus(await res.json());
    } catch { /* ignore */ }
  };

  useEffect(() => {
    fetchStatus();
  }, []);

  useEffect(() => {
    if (!status.running) return;
    const id = setInterval(fetchStatus, 2000);
    return () => clearInterval(id);
  }, [status.running]);

  const triggerIngestion = async () => {
    if (status.running) return;
    await fetch(`${BASE_URL}/admin/ingest`, { method: "POST", credentials: "include" });
    setTimeout(fetchStatus, 500);
  };

  const lastRunLabel = status.last_run_at
    ? new Date(status.last_run_at).toLocaleString()
    : "Never";

  const summaryLabel = status.last_summary
    ? `${status.last_summary.eu_kept} offers synced · ${status.last_summary.db_inserted} inserted · ${status.last_summary.db_updated} updated · ${status.last_duration_s}s`
    : "No run yet";

  return (
    <div className="flex flex-col gap-4">
      {/* Status panel */}
      <div className="bg-surface border border-border rounded-xl p-5.5 grid grid-cols-[1fr_auto] gap-6 items-center">
        <div className="flex items-center gap-3.5">
          <LiveDot />
          <div>
            <h4 className="m-0 mb-1 font-sans text-[14px] font-semibold text-foreground flex items-center gap-2">
              {status.running ? "Running…" : "Pipeline ready"}
              <RunningBadge running={status.running} />
            </h4>
            <span className="font-sans text-[12px] font-medium text-muted">
              Last run: {lastRunLabel} · {summaryLabel}
            </span>
          </div>
        </div>
        <button
          onClick={triggerIngestion}
          disabled={status.running}
          className={`inline-flex items-center justify-center gap-2 h-11 px-5 rounded-full border-none font-sans text-[14px] font-semibold transition-all ${
            status.running
              ? "bg-border text-muted cursor-not-allowed"
              : "bg-accent text-white cursor-pointer hover:bg-accent-hover"
          }`}
        >
          {status.running ? "⏳" : "▶"} Trigger ingestion
        </button>
      </div>

      {/* Log stream */}
      <div className="bg-surface border border-border rounded-xl p-5.5">
        <div className="flex justify-between items-center mb-3.5">
          <h4 className="m-0 font-sans text-[13px] font-semibold text-foreground">
            Log stream
          </h4>
          {status.running && <LiveBadge />}
        </div>
        <Terminal logs={status.logs.length > 0 ? status.logs : INITIAL_LOGS} heightClass="h-[220px]" />
      </div>
    </div>
  );
}

// ── Page ───────────────────────────────────────────────────────────────────

export default function AdminPage() {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("offers");
  const [authorized, setAuthorized] = useState(false);

  useEffect(() => {
    authApi.me()
      .then(user => {
        if (user.role !== "admin") {
          router.replace("/jobs");
        } else {
          setAuthorized(true);
        }
      })
      .catch(() => router.replace("/login"));
  }, [router]);

  if (!authorized) return null;

  return (
    <div className="grid grid-cols-[220px_1fr] min-h-[calc(100vh-73px)]">
      {/* Sidebar */}
      <aside className="bg-surface border-r border-border flex flex-col pt-6">
        {/* Brand */}
        <div className="px-5 pb-5">
          <span className="inline-flex items-center px-3 py-1.5 rounded-full bg-accent text-white font-sans text-[12px] font-bold uppercase tracking-[0.08em]">
            Admin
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

        {tab === "offers" && <OffersTable />}
        {tab === "users" && <UsersTable />}
        {tab === "ingestion" && <IngestionTab />}
        {tab === "logs" && <Terminal logs={INITIAL_LOGS} heightClass="h-[400px]" />}
      </main>
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { offersApi } from "@/lib/api";
import type { Offer } from "@/lib/types";

function formatSalary(offer: Offer): string {
  if (!offer.salary_min_eur && !offer.salary_max_eur) return "Salary undisclosed";
  const min = offer.salary_min_eur ? `€${offer.salary_min_eur.toLocaleString()}` : "";
  const max = offer.salary_max_eur ? `€${offer.salary_max_eur.toLocaleString()}` : "";
  if (min && max) return `${min} – ${max} / year`;
  return min || max;
}

function formatDate(dateString?: string): string {
  if (!dateString) return "Unknown date";
  return new Date(dateString).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function RemoteBadge({ type }: { type?: string }) {
  const config: Record<string, { label: string; className: string }> = {
    FULL: { label: "Full Remote", className: "bg-green-100 text-green-800" },
    PARTIAL: { label: "Hybrid", className: "bg-yellow-100 text-yellow-800" },
    ON_SITE: { label: "On-site", className: "bg-gray-100 text-gray-700" },
  };
  const c = config[type ?? ""] ?? config.ON_SITE;
  return (
    <span className={`text-xs font-medium px-3 py-1 rounded-full ${c.className}`}>
      {c.label}
    </span>
  );
}

function ContractBadge({ type }: { type?: string }) {
  const labels: Record<string, string> = {
    PERMANENT: "CDI / Permanent",
    FIXED_TERM: "CDD / Fixed-term",
    INTERNSHIP: "Stage / Internship",
    APPRENTICESHIP: "Alternance / Apprenticeship",
    FREELANCE: "Freelance",
  };
  return (
    <span className="text-xs font-medium px-3 py-1 rounded-full bg-indigo-100 text-indigo-700">
      {labels[type ?? ""] ?? type ?? "Unknown contract"}
    </span>
  );
}

export default function OfferDetailPage() {
  const params = useParams();
  const router = useRouter();
  const offerId = params.id as string;

  const [offer, setOffer] = useState<Offer | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!offerId) return;
    offersApi
      .get(offerId)
      .then(setOffer)
      .catch(() => setError("Offer not found or no longer available."))
      .finally(() => setLoading(false));
  }, [offerId]);

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-6 py-12">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-3/4" />
          <div className="h-4 bg-gray-200 rounded w-1/2" />
          <div className="h-64 bg-gray-200 rounded" />
        </div>
      </div>
    );
  }

  if (error || !offer) {
    return (
      <div className="max-w-4xl mx-auto px-6 py-12 text-center">
        <h1 className="text-2xl font-semibold text-gray-800 mb-2">Offer not found</h1>
        <p className="text-gray-500 mb-6">{error ?? "This offer may have been removed."}</p>
        <button
          onClick={() => router.push("/jobs")}
          className="px-6 py-2 bg-indigo-600 text-white rounded-full hover:bg-indigo-700 transition-colors"
        >
          ← Back to offers
        </button>
      </div>
    );
  }

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      <button
        onClick={() => router.back()}
        className="text-sm text-indigo-600 hover:text-indigo-800 mb-6 flex items-center gap-1 transition-colors"
      >
        ← Back to results
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-8">

        {/* Left column — main content */}
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">{offer.title}</h1>
            <p className="text-lg text-gray-600 font-medium">{offer.company_name}</p>
            <p className="text-gray-500 mt-1">
              📍 {offer.location_display ?? [offer.city, offer.country].filter(Boolean).join(", ")}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <ContractBadge type={offer.contract_type_unified} />
            <RemoteBadge type={offer.remote_type} />
            {offer.eu_work_permit_required === false && (
              <span className="text-xs font-medium px-3 py-1 rounded-full bg-emerald-100 text-emerald-800">
                🇪🇺 EU permit not required
              </span>
            )}
            {offer.eu_work_permit_required === true && (
              <span className="text-xs font-medium px-3 py-1 rounded-full bg-amber-100 text-amber-800">
                🇪🇺 EU permit required
              </span>
            )}
          </div>

          {offer.ai_summary && (
            <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-4">
              <p className="text-xs font-medium text-indigo-500 mb-1">✦ AI Summary</p>
              <p className="text-sm text-indigo-900 italic leading-relaxed">{offer.ai_summary}</p>
            </div>
          )}

          <div>
            <h2 className="text-lg font-semibold text-gray-800 mb-3">Job Description</h2>
            <div className="prose prose-sm max-w-none text-gray-600 leading-relaxed whitespace-pre-wrap">
              {offer.description ?? "No description available."}
            </div>
          </div>

          {offer.tech_stack && offer.tech_stack.length > 0 && (
            <div>
              <h2 className="text-lg font-semibold text-gray-800 mb-3">Tech Stack</h2>
              <div className="flex flex-wrap gap-2">
                {offer.tech_stack.map((tech) => (
                  <span
                    key={tech}
                    className="font-mono text-xs px-3 py-1 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-100"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right column — sticky sidebar */}
        <aside className="space-y-4">
          <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm sticky top-6">
            <div className="mb-4">
              <p className="text-xs text-gray-400 uppercase tracking-wide mb-1">Salary</p>
              <p className="text-xl font-bold text-amber-600">{formatSalary(offer)}</p>
              {offer.original_currency && offer.original_currency !== "EUR" && (
                <p className="text-xs text-gray-400 mt-1">
                  Original: {offer.original_currency}
                  {offer.salary_min_original ? ` ${offer.salary_min_original.toLocaleString()}` : ""}
                  {offer.salary_max_original ? ` – ${offer.salary_max_original.toLocaleString()}` : ""}
                </p>
              )}
            </div>

            <div className="space-y-2 mb-6 text-sm text-gray-600">
              <div className="flex justify-between">
                <span>Posted</span>
                <span className="font-medium">{formatDate(offer.posted_at)}</span>
              </div>
              {offer.experience_years != null && (
                <div className="flex justify-between">
                  <span>Experience</span>
                  <span className="font-medium">
                    {offer.experience_years === 0 ? "No experience required" : `${offer.experience_years}+ years`}
                  </span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Source</span>
                <span className="font-medium capitalize">{offer.source}</span>
              </div>
            </div>

            <a
              href="https://welovedevs.com"
              target="_blank"
              rel="noopener noreferrer"
              className="block w-full text-center bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-3 px-6 rounded-xl transition-colors"
            >
              Apply on WeLoveDevs →
            </a>
          </div>
        </aside>
      </div>
    </main>
  );
}

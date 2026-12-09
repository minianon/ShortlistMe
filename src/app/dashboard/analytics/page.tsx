"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

interface AnalyticsData {
  metrics: {
    totalViews: number;
    uniqueVisitors: number;
    linkClicks: number;
    totalTime: string;
    avgTime: string;
    growth: {
      views: number;
      visitors: number;
      clicks: number;
      time: number;
      avgTime: number;
    };
  };
  chartData: {
    date: string;
    views: number;
    clicks: number;
  }[];
  referrers: {
    name: string;
    visits: number;
  }[];
  platforms: {
    name: string;
    pct: number;
    icon: string;
  }[];
}

const card = "bg-background border border-border rounded-xl";
const CLICKS_COLOUR = "var(--text-muted)";

/** "https://www.linkedin.com/feed/" -> "linkedin.com"; the API calls a missing referrer "Direct Traffic". */
function sourceName(raw: string) {
  if (raw === "Direct Traffic") return "Direct, or no referrer";
  try {
    return new URL(raw).hostname.replace(/^www\./, "");
  } catch {
    return raw;
  }
}

function Skeleton() {
  return (
    <div className="max-w-5xl mx-auto pb-16 animate-pulse">
      <div className="py-4 space-y-2">
        <div className="h-8 w-40 skeleton rounded" />
        <div className="h-4 w-72 skeleton rounded" />
      </div>
      <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {[...Array(5)].map((_, i) => <div key={i} className="h-24 skeleton rounded-xl" />)}
      </div>
      <div className="mt-6 h-[380px] skeleton rounded-xl" />
    </div>
  );
}

export default function AnalyticsPage() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [days, setDays] = useState(30);

  useEffect(() => {
    async function fetchStats() {
      try {
        setLoading(true);
        setError(null);
        const res = await fetch(`/api/analytics/stats?days=${days}`);
        if (!res.ok) throw new Error("Couldn't load your analytics. Try again in a minute.");
        setData(await res.json());
      } catch (err) {
        setError(err instanceof Error ? err.message : "Couldn't load your analytics.");
      } finally {
        setLoading(false);
      }
    }
    fetchStats();
  }, [days]);

  if (loading && !data) return <Skeleton />;

  const m = data?.metrics;
  const numbers = [
    { label: "Views", value: (m?.totalViews ?? 0).toLocaleString(), growth: m?.growth?.views ?? 0 },
    { label: "Unique visitors", value: (m?.uniqueVisitors ?? 0).toLocaleString(), growth: m?.growth?.visitors ?? 0 },
    { label: "Link clicks", value: (m?.linkClicks ?? 0).toLocaleString(), growth: m?.growth?.clicks ?? 0 },
    { label: "Average time per view", value: m?.avgTime ?? "0m 0s", growth: m?.growth?.avgTime ?? 0 },
    { label: "Total time on page", value: m?.totalTime ?? "0m 0s", growth: m?.growth?.time ?? 0 },
  ];

  return (
    <div className="max-w-5xl mx-auto pb-16">
      <div className="py-4 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-text">Analytics</h1>
          <p className="mt-1 text-text-secondary">Who has looked at your page, and what they clicked.</p>
        </div>
        <div className="flex items-center gap-3">
          {loading && <Loader2 className="w-4 h-4 text-text-muted animate-spin" aria-label="Loading" />}
          <select
            value={days}
            onChange={(e) => setDays(Number(e.target.value))}
            aria-label="Date range"
            className="bg-background border border-border text-sm text-text rounded-lg px-3 h-9 cursor-pointer"
          >
            <option value={7}>Last 7 days</option>
            <option value={14}>Last 14 days</option>
            <option value={30}>Last 30 days</option>
            <option value={90}>Last 90 days</option>
          </select>
        </div>
      </div>

      {error && (
        <p role="alert" className={`${card} mt-4 p-4 text-sm text-text-secondary`}>{error}</p>
      )}

      <div id="tour-insights-metrics" className="mt-4 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {numbers.map((n) => (
          <div key={n.label} className={`${card} p-4`}>
            <p className="text-sm text-text-secondary">{n.label}</p>
            <p className="mt-1 font-display text-2xl font-bold tracking-tight text-text tabular-nums">{n.value}</p>
            {n.growth !== 0 && (
              <p className="mt-1 text-xs text-text-muted" title={`Compared with the ${days} days before`}>
                {n.growth > 0 ? "Up" : "Down"} {Math.abs(n.growth)}%
              </p>
            )}
          </div>
        ))}
      </div>

      <section id="tour-insights-graph" className={`${card} mt-6 p-6`}>
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="font-semibold text-text">By day</h2>
          <div className="flex items-center gap-4 text-sm text-text-secondary">
            <span className="flex items-center gap-1.5"><span className="w-3 h-0.5 bg-primary" />Views</span>
            <span className="flex items-center gap-1.5"><span className="w-3 h-0.5" style={{ background: CLICKS_COLOUR }} />Link clicks</span>
          </div>
        </div>

        <div className={`mt-6 h-[300px] transition-opacity ${loading ? "opacity-50" : ""}`}>
          {data?.chartData && data.chartData.some((d) => d.views || d.clicks) ? (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.chartData} margin={{ top: 4, right: 4, left: -24, bottom: 0 }}>
                <CartesianGrid vertical={false} stroke="var(--border)" />
                <XAxis
                  dataKey="date"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 12, fill: "var(--text-muted)" }}
                  tickFormatter={(str) => new Date(str).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                  minTickGap={30}
                />
                <YAxis axisLine={false} tickLine={false} allowDecimals={false} tick={{ fontSize: 12, fill: "var(--text-muted)" }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "var(--bg)",
                    borderRadius: "8px",
                    border: "1px solid var(--border)",
                    fontSize: "13px",
                    color: "var(--text)",
                  }}
                  labelStyle={{ color: "var(--text-secondary)" }}
                  labelFormatter={(str) => new Date(str).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                />
                <Line type="linear" dataKey="views" name="Views" stroke="var(--primary)" strokeWidth={2} dot={false} isAnimationActive={false} />
                <Line type="linear" dataKey="clicks" name="Link clicks" stroke={CLICKS_COLOUR} strokeWidth={2} dot={false} isAnimationActive={false} />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full flex items-center justify-center text-center rounded-lg border border-dashed border-border px-6">
              <p className="text-sm text-text-secondary">No visits in this range yet. Share your link and they&apos;ll show up here.</p>
            </div>
          )}
        </div>
      </section>

      <div className="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <section className={card}>
          <h2 className="px-6 py-4 border-b border-border font-semibold text-text">Where visitors came from</h2>
          {data?.referrers && data.referrers.length > 0 ? (
            <ul>
              {data.referrers.map((r, i) => (
                <li key={i} className="px-6 py-3 flex justify-between gap-4 text-sm border-b border-border last:border-0">
                  <span className="text-text truncate" title={r.name}>{sourceName(r.name)}</span>
                  <span className="text-text-secondary tabular-nums">{r.visits.toLocaleString()}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="px-6 py-5 text-sm text-text-secondary">Nothing yet.</p>
          )}
        </section>

        <section className={card}>
          <h2 className="px-6 py-4 border-b border-border font-semibold text-text">Browser and device</h2>
          {data?.platforms && data.platforms.length > 0 ? (
            <ul className="px-6 py-4 space-y-4">
              {data.platforms.map((p) => (
                <li key={p.name}>
                  <div className="flex justify-between text-sm">
                    <span className="text-text">{p.name}</span>
                    <span className="text-text-secondary tabular-nums">{p.pct}%</span>
                  </div>
                  <div className="mt-1.5 h-1.5 bg-background-tertiary rounded-full overflow-hidden">
                    <div className="h-full bg-primary rounded-full" style={{ width: `${p.pct}%` }} />
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="px-6 py-5 text-sm text-text-secondary">Nothing yet.</p>
          )}
        </section>
      </div>
    </div>
  );
}

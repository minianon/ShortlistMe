"use client";

import { useUser } from "@clerk/nextjs";
import { useEffect, useRef, useState, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  UploadCloud, CheckCircle2, Circle, Globe, Zap, X, Loader2,
  ExternalLink, MousePointer2, TrendingUp, Trophy, Star, ArrowRight,
} from "lucide-react";

// ── Types ──────────────────────────────────────────────

interface PortfolioStatus {
  id: string;
  slug: string;
  publishedVersionId: string | null;
  updatedAt: string;
  _count: { versions: number };
}

interface Notification {
  id: string;
  title: string;
  message: string;
  type: string;
  icon: string;
  isRead: boolean;
  createdAt: string;
}

// Matches the renderIcon in layout.tsx
function renderNotifIcon(iconName: string) {
  const cls = "w-4 h-4";
  if (iconName === "MousePointer2") return <MousePointer2 className={cls} />;
  if (iconName === "TrendingUp") return <TrendingUp className={cls} />;
  if (iconName === "Globe") return <Globe className={cls} />;
  if (iconName === "Zap") return <Zap className={cls} />;
  if (iconName === "Trophy") return <Trophy className={cls} />;
  if (iconName === "Star") return <Star className={cls} />;
  return <CheckCircle2 className={cls} />;
}

type Stage = "idle" | "uploading" | "generating" | "done" | "error";

function timeAgo(dateString: string) {
  const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
  const diffMs = new Date(dateString).getTime() - Date.now();
  const diffMins = Math.round(diffMs / 60000);
  const diffHours = Math.round(diffMs / 3600000);
  const diffDays = Math.round(diffMs / 86400000);
  if (Math.abs(diffMs) < 60000) return "just now";
  if (Math.abs(diffMins) < 60) return rtf.format(diffMins, "minute");
  if (Math.abs(diffHours) < 24) return rtf.format(diffHours, "hour");
  return rtf.format(diffDays, "day");
}

const card = "bg-background border border-border rounded-xl";

function Stat({ label, value, growth, loading }: { label: string; value: number; growth: number; loading: boolean }) {
  return (
    <div className={`${card} p-4 sm:p-5`}>
      <p className="text-sm text-text-secondary">{label}</p>
      {loading ? (
        <div className="mt-2 h-8 w-16 skeleton rounded" />
      ) : (
        <p className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight text-text tabular-nums">{value.toLocaleString()}</p>
      )}
      {!loading && growth !== 0 && (
        <p className="mt-1 text-xs text-text-muted hidden sm:block">
          {growth > 0 ? "+" : ""}{growth}% on the 30 days before
        </p>
      )}
    </div>
  );
}

// ── Main ───────────────────────────────────────────────
export default function DashboardHome() {
  const router = useRouter();
  const { user } = useUser();

  const [portfolio, setPortfolio] = useState<PortfolioStatus | null>(null);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [analytics, setAnalytics] = useState<any>(null);

  const [isPortfolioLoading, setIsPortfolioLoading] = useState(true);
  const [isNotificationsLoading, setIsNotificationsLoading] = useState(true);
  const [isAnalyticsLoading, setIsAnalyticsLoading] = useState(true);

  const [stage, setStage] = useState<Stage>("idle");
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (stage === "done") {
      const t = setTimeout(() => router.push("/dashboard/portfolio?edit=true"), 3000);
      return () => clearTimeout(t);
    }
  }, [stage, router]);

  const fetchPortfolio = useCallback(async () => {
    setIsPortfolioLoading(true);
    try {
      const res = await fetch("/api/portfolio/status");
      if (res.ok) {
        const d = await res.json();
        setPortfolio(d.portfolio ?? null);
        if (d.clerkUpdated) {
          user?.reload();
        }
      }
    } finally {
      setIsPortfolioLoading(false);
    }
  }, [user]);

  const fetchNotifications = useCallback(async () => {
    setIsNotificationsLoading(true);
    try {
      const res = await fetch("/api/notifications");
      if (res.ok) {
        const d = await res.json();
        setNotifications(Array.isArray(d) ? d : d.notifications ?? []);
      }
    } finally {
      setIsNotificationsLoading(false);
    }
  }, []);

  const fetchAnalytics = useCallback(async () => {
    setIsAnalyticsLoading(true);
    try {
      const res = await fetch("/api/analytics/stats");
      if (res.ok) setAnalytics(await res.json());
    } finally {
      setIsAnalyticsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPortfolio();
    fetchNotifications();
    fetchAnalytics();
  }, [fetchPortfolio, fetchNotifications, fetchAnalytics]);

  const runPipeline = useCallback(async (file: File) => {
    setError(null);
    setStage("uploading");
    try {
      const fd = new FormData();
      fd.append("file", file);
      const r = await fetch("/api/resume/upload", { method: "POST", body: fd });
      if (!r.ok) {
        const contentType = r.headers.get("content-type") || "";
        if (contentType.includes("application/json")) {
          const j = await r.json();
          throw new Error(j.error ?? "Upload failed");
        }
        if (r.status === 413) throw new Error("File too large (max 4.5MB).");
        throw new Error(`Upload failed (${r.status}): Server returned invalid response.`);
      }
    } catch (e: unknown) { setError(e instanceof Error ? e.message : String(e)); setStage("error"); return; }
    setStage("generating");
    try {
      const r = await fetch("/api/portfolio/generate", { method: "POST" });
      if (!r.ok) {
        const contentType = r.headers.get("content-type") || "";
        if (contentType.includes("application/json")) {
          const j = await r.json();
          throw new Error(j.error ?? "Generation failed");
        }
        if (r.status === 504) throw new Error("Reading your resume took too long. Please try again.");
        throw new Error(`Generation failed (${r.status}): Server returned invalid response.`);
      }
      setStage("done");
      fetchPortfolio();
    } catch (e: unknown) { setError(e instanceof Error ? e.message : String(e)); setStage("error"); }
  }, [fetchPortfolio]);

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) runPipeline(f);
    e.target.value = "";
  };

  const isProcessing = stage === "uploading" || stage === "generating";

  // Name fallback when Clerk has no first name
  const emailPrefix = user?.primaryEmailAddress?.emailAddress?.split("@")[0] || "";
  const derivedFirstName = emailPrefix.split(/[._-]/)[0];
  const firstName = user?.firstName || (derivedFirstName ? derivedFirstName.charAt(0).toUpperCase() + derivedFirstName.slice(1) : "");

  const hasPortfolio = !!portfolio;
  const isPublished = !!portfolio?.publishedVersionId;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const portfolioData = (portfolio as any)?.versions?.[0]?.data ?? (portfolio as any)?.publishedVersion?.data ?? {};

  const [appUrl, setAppUrl] = useState("");
  useEffect(() => {
    setAppUrl(window.location.host + "/");
  }, []);

  const edit = "/dashboard/portfolio?edit=true";
  const checklist = [
    { label: "A short bio", done: !!portfolioData.bio, href: edit },
    { label: "At least one job", done: (portfolioData.experience?.length || 0) > 0, href: edit },
    { label: "Your skills", done: (portfolioData.skills?.length || 0) > 0, href: edit },
    { label: "Contact email", done: !!portfolioData.email, href: edit },
    { label: "Education", done: (portfolioData.education?.length || 0) > 0, href: edit },
    { label: "A project", done: (portfolioData.projects?.length || 0) > 0, href: edit },
    { label: "Profile photo", done: !!portfolioData.photoUrl, href: edit },
    { label: "LinkedIn link", done: !!portfolioData.linkedin, href: edit },
    { label: "GitHub link", done: !!portfolioData.github, href: edit },
    // Generated addresses start with user_ or run long; a chosen one doesn't.
    {
      label: "Your own address",
      done: !!portfolio?.slug && !portfolio.slug.startsWith("user_") && portfolio.slug.length <= 20,
      href: "/dashboard/settings?tab=General",
    },
  ];
  const doneCount = checklist.filter((i) => i.done).length;
  const todo = checklist.filter((i) => !i.done);

  const m = analytics?.metrics;

  return (
    <div className="max-w-5xl mx-auto pb-16">
      <div className="py-4">
        <h1 className="font-display text-3xl font-extrabold tracking-tight text-text">
          {firstName ? `Hi, ${firstName}` : "Overview"}
        </h1>
        <p className="mt-1 text-text-secondary">
          {isPortfolioLoading ? (
            <span className="inline-block h-4 w-64 skeleton rounded align-middle" />
          ) : isPublished ? (
            "Your page is live. Here's how it's doing."
          ) : hasPortfolio ? (
            "Your portfolio isn't published yet."
          ) : (
            "Upload your resume to make your portfolio."
          )}
        </p>
      </div>

      {hasPortfolio && stage === "idle" && (
        <div className={`${card} mt-4 p-5 flex flex-col sm:flex-row sm:items-center gap-4`}>
          <div className="flex-1 min-w-0">
            <p className="text-sm text-text-secondary">{isPublished ? "Live at" : "Not published"}</p>
            <p className="font-semibold text-text truncate">{appUrl}{portfolio?.slug}</p>
          </div>
          <div className="flex gap-2">
            <Link href={edit} className="px-4 h-9 inline-flex items-center rounded-lg border border-border text-sm font-semibold text-text hover:bg-background-tertiary transition-colors">
              Edit
            </Link>
            {isPublished && (
              <a
                href={`/${portfolio?.slug}`}
                target="_blank"
                rel="noreferrer"
                className="px-4 h-9 inline-flex items-center gap-1.5 rounded-lg bg-primary hover:bg-primary-dark text-white text-sm font-semibold transition-colors"
              >
                View page <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
          </div>
        </div>
      )}

      {hasPortfolio && (
        <>
        <p className="mt-6 mb-2 text-sm text-text-muted">Last 30 days</p>
        <div className="grid grid-cols-3 gap-3 sm:gap-4">
          <Stat label="Views" value={m?.totalViews ?? 0} growth={m?.growth?.views ?? 0} loading={isAnalyticsLoading} />
          <Stat label="Visitors" value={m?.uniqueVisitors ?? 0} growth={m?.growth?.visitors ?? 0} loading={isAnalyticsLoading} />
          <Stat label="Clicks" value={m?.linkClicks ?? 0} growth={m?.growth?.clicks ?? 0} loading={isAnalyticsLoading} />
        </div>
        </>
      )}

      <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <div className="space-y-6">
          {/* Upload */}
          <section id="tour-sync-resume" className={`${card} p-6`}>
            {stage === "done" ? (
              <div className="flex items-center gap-3">
                <CheckCircle2 className="w-5 h-5 text-primary shrink-0" />
                <div className="flex-1">
                  <h2 className="font-semibold text-text">Your portfolio is ready</h2>
                  <p className="text-sm text-text-secondary">Opening the editor so you can check it…</p>
                </div>
              </div>
            ) : isProcessing ? (
              <div className="flex items-center gap-3">
                <Loader2 className="w-5 h-5 text-text-muted animate-spin shrink-0" />
                <div>
                  <h2 className="font-semibold text-text">{stage === "uploading" ? "Uploading your resume…" : "Reading your resume…"}</h2>
                  <p className="text-sm text-text-secondary">Keep this tab open until it finishes.</p>
                </div>
              </div>
            ) : (
              <>
                <h2 className="font-semibold text-text">{hasPortfolio ? "Upload a newer resume" : "Upload your resume"}</h2>
                <p className="mt-1 text-sm text-text-secondary leading-relaxed">
                  {hasPortfolio
                    ? "ShortlistMe rebuilds your portfolio from it and publishes it straight away, replacing what's on your page now."
                    : "ShortlistMe reads it, builds your portfolio and puts it live. You can edit everything after."}
                </p>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="mt-4 inline-flex items-center gap-2 px-4 h-10 rounded-lg bg-primary hover:bg-primary-dark text-white text-sm font-semibold transition-colors"
                >
                  <UploadCloud className="w-4 h-4" /> Choose a file
                </button>
                <p className="mt-2 text-xs text-text-muted">PDF or Word (.docx), up to 4.5 MB.</p>
              </>
            )}
            <input ref={fileInputRef} type="file" className="hidden" onChange={onFileChange} accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document" />
          </section>

          {/* Checklist */}
          {hasPortfolio && (
            <section id="tour-profile-strength" className={card}>
              <div className="px-6 py-4 border-b border-border flex items-baseline justify-between">
                <h2 className="font-semibold text-text">Fill in your page</h2>
                <span className="text-sm text-text-muted">{doneCount} of {checklist.length} done</span>
              </div>
              {todo.length === 0 ? (
                <p className="px-6 py-5 text-sm text-text-secondary">Everything&apos;s filled in.</p>
              ) : (
                <ul>
                  {todo.map((item) => (
                    <li key={item.label} className="border-b border-border last:border-0">
                      <Link href={item.href} className="px-6 py-3 flex items-center gap-3 text-sm text-text hover:bg-background-tertiary transition-colors group">
                        <Circle className="w-4 h-4 text-text-muted shrink-0" />
                        <span className="flex-1">{item.label}</span>
                        <ArrowRight className="w-4 h-4 text-text-muted opacity-0 group-hover:opacity-100 transition-opacity" />
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}
        </div>

        {/* Activity */}
        <section className={card}>
          <div className="px-6 py-4 border-b border-border flex items-baseline justify-between">
            <h2 className="font-semibold text-text">Recent activity</h2>
            {hasPortfolio && (
              <Link href="/dashboard/analytics" className="text-sm text-text-secondary hover:text-text">
                Analytics
              </Link>
            )}
          </div>
          {isNotificationsLoading ? (
            <div className="p-6 space-y-4">
              {[1, 2, 3].map((i) => <div key={i} className="h-10 skeleton rounded" />)}
            </div>
          ) : notifications.length === 0 ? (
            <p className="px-6 py-5 text-sm text-text-secondary">
              Nothing yet. When someone opens your page or clicks a link on it, it shows up here.
            </p>
          ) : (
            <ul>
              {notifications.slice(0, 6).map((n) => (
                <li key={n.id} className="px-6 py-3 flex gap-3 border-b border-border last:border-0">
                  <span className={`mt-0.5 ${n.isRead ? "text-text-muted" : "text-primary"}`}>{renderNotifIcon(n.icon)}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-text">{n.message}</p>
                  </div>
                  <span className="text-xs text-text-muted whitespace-nowrap">{timeAgo(n.createdAt)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {stage === "error" && error && (
        <div role="alert" className={`${card} fixed bottom-24 md:bottom-8 right-4 md:right-8 z-50 max-w-sm p-4 flex gap-3 shadow-lg`}>
          <X className="w-4 h-4 mt-0.5 text-red-500 shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-text">That didn&apos;t work</p>
            <p className="text-sm text-text-secondary">{error}</p>
            <div className="mt-2 flex gap-4 text-sm font-semibold">
              <button onClick={() => { setStage("idle"); setError(null); fileInputRef.current?.click(); }} className="text-primary hover:underline">
                Try again
              </button>
              <button onClick={() => { setStage("idle"); setError(null); }} className="text-text-secondary hover:underline">
                Dismiss
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

"use client";

import { useUser, useClerk } from "@clerk/nextjs";
import { useEffect, useState, useMemo, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2, Copy, Check, ExternalLink } from "lucide-react";
import { useToast } from "@/components/ToastContext";

type Tab = "Profile" | "General" | "Notifications" | "Advanced";

export default function SettingsPage() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center p-20">
        <Loader2 className="w-6 h-6 animate-spin text-text-muted" />
      </div>
    }>
      <SettingsContent />
    </Suspense>
  );
}

function SettingsContent() {
  const { user, isLoaded } = useUser();
  const { signOut } = useClerk();
  const { showToast } = useToast();
  const router = useRouter();
  const searchParams = useSearchParams();
  
  // Tab handling with persistence
  const activeTab = useMemo(() => {
    const t = searchParams.get("tab") as Tab;
    const validTabs: Tab[] = ["Profile", "General", "Notifications", "Advanced"];
    return (validTabs.includes(t) ? t : "Profile") as Tab;
  }, [searchParams]);

  const setTab = (tab: Tab) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("tab", tab);
    router.replace(`?${params.toString()}`);
  };

  // State
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<"idle" | "success" | "error">("idle");

  const [portfolioSlug, setPortfolioSlug] = useState<string | null>(null);
  const [initialSlug, setInitialSlug] = useState<string | null>(null);
  const [slugLoading, setSlugLoading] = useState(true);
  const [savingSlug, setSavingSlug] = useState(false);
  const [saveSlugStatus, setSaveSlugStatus] = useState<"idle" | "success" | "error">("idle");
  const [slugError, setSlugError] = useState<string | null>(null);
  const [slugAvailable, setSlugAvailable] = useState<boolean | null>(null);
  const [checkingSlug, setCheckingSlug] = useState(false);
  const [copied, setCopied] = useState(false);

  // App URL prefix
  const [appUrl, setAppUrl] = useState("");
  useEffect(() => {
    if (typeof window !== "undefined") {
      setAppUrl(window.location.host + "/");
    }
  }, []);

  // Settings State
  const [publicVisibility, setPublicVisibility] = useState(true);
  const [notifPortfolio, setNotifPortfolio] = useState(true);
  
  // Destructive Action States
  const [resetting, setResetting] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (isLoaded && user) {
      setFirstName(user.firstName ?? "");
      setLastName(user.lastName ?? "");
      
      const meta = user.unsafeMetadata;
      if (meta?.publicVisibility !== undefined) setPublicVisibility(meta.publicVisibility as boolean);
      if (meta?.notifPortfolio !== undefined) setNotifPortfolio(meta.notifPortfolio as boolean);
    }
  }, [isLoaded, user]);

  const fetchPortfolio = async () => {
    const r = await fetch("/api/portfolio/status");
    const d = await r.json();
    setPortfolioSlug(d.portfolio?.slug ?? null);
    setInitialSlug(d.portfolio?.slug ?? null);
    if (d.portfolio?.isPublic !== undefined) setPublicVisibility(d.portfolio.isPublic);
  };

  useEffect(() => {
    fetchPortfolio()
      .then(() => {
        // Arriving from an unclaimed address page: suggest that address
        const claim = searchParams.get("claim");
        if (claim) setPortfolioSlug(claim.toLowerCase().replace(/[^a-z0-9-]/g, ""));
      })
      .finally(() => setSlugLoading(false));
  }, [searchParams]);

  useEffect(() => {
    if (!portfolioSlug || portfolioSlug === initialSlug) {
      setSlugAvailable(null);
      setCheckingSlug(false);
      return;
    }
    setCheckingSlug(true);
    setSlugAvailable(null);
    const timeout = setTimeout(async () => {
      try {
        const res = await fetch(`/api/portfolio/slug?slug=${portfolioSlug}`);
        const data = await res.json();
        setSlugAvailable(data.available);
      } catch {
        setSlugAvailable(false);
      } finally {
        setCheckingSlug(false);
      }
    }, 600);
    return () => clearTimeout(timeout);
  }, [portfolioSlug, initialSlug]);

  const handleSaveProfile = async () => {
    setSaving(true);
    setSaveStatus("idle");
    try {
      const res = await fetch("/api/user/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          firstName, 
          lastName
        }),
      });
      if (!res.ok) throw new Error("Save failed");
      await user?.reload();
      setSaveStatus("success");
    } catch {
      setSaveStatus("error");
    } finally {
      setSaving(false);
      setTimeout(() => setSaveStatus("idle"), 3000);
    }
  };

  const handleToggle = async (key: string, currentValue: boolean, setFn: (val: boolean) => void) => {
    const newValue = !currentValue;
    setFn(newValue);
    try {
      const res = await fetch("/api/user/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ [key]: newValue }),
      });
      if (!res.ok) throw new Error("Toggle sync failed");
      await user?.reload();
    } catch (e) {
      console.error(e);
      setFn(currentValue);
    }
  };

  const handleSaveSlug = async () => {
    if (!portfolioSlug) return;
    setSavingSlug(true);
    setSaveSlugStatus("idle");
    setSlugError(null);
    try {
      const res = await fetch("/api/portfolio/slug", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug: portfolioSlug }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Couldn't change the address.");
      setSaveSlugStatus("success");
      setInitialSlug(portfolioSlug);
    } catch (e) {
      setSlugError(e instanceof Error ? e.message : "Couldn't change the address.");
      setSaveSlugStatus("error");
    } finally {
      setSavingSlug(false);
      setTimeout(() => setSaveSlugStatus("idle"), 3000);
    }
  };

  const handleResetPortfolio = async () => {
    setResetting(true);
    try {
      const res = await fetch("/api/portfolio/reset", { method: "POST" });
      if (!res.ok) throw new Error("Reset failed");
      await fetchPortfolio();
      showToast("Your page has been reset.", "success");
    } catch (e) {
      console.error(e);
      showToast("Couldn't reset your page. Try again.", "error");
    } finally {
      setResetting(false);
      setConfirmReset(false);
    }
  };

  const handleDeleteAccount = async () => {
    setDeleting(true);
    try {
      const res = await fetch("/api/user/delete", { method: "DELETE" });
      if (!res.ok) throw new Error("Deletion failed");
      showToast("Your account has been deleted.", "success");
      await signOut();
      router.push("/");
    } catch (e) {
      console.error(e);
      showToast("Couldn't delete your account. Try again.", "error");
    } finally {
      setDeleting(false);
      setConfirmDelete(false);
    }
  };

  const TABS: { id: Tab; label: string }[] = [
    { id: "Profile", label: "Profile" },
    { id: "General", label: "Your page" },
    { id: "Notifications", label: "Notifications" },
    { id: "Advanced", label: "Account" },
  ];

  if (!isLoaded) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-6 h-6 animate-spin text-text-muted" />
      </div>
    );
  }

  const slugChanged = !!portfolioSlug && portfolioSlug !== initialSlug;

  return (
    <div className="max-w-5xl mx-auto pb-16">
      <div className="py-4">
        <h1 className="font-display text-3xl font-extrabold tracking-tight text-text">Settings</h1>
      </div>

      <nav className="mt-2 max-w-2xl flex gap-6 border-b border-border overflow-x-auto no-scrollbar" aria-label="Settings sections">
        {TABS.map(({ id, label }) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            aria-current={activeTab === id ? "page" : undefined}
            className={`-mb-px py-3 text-sm font-semibold whitespace-nowrap border-b-2 transition-colors ${activeTab === id ? "border-primary text-text" : "border-transparent text-text-secondary hover:text-text"}`}
          >
            {label}
          </button>
        ))}
      </nav>

      <div className="mt-6 max-w-2xl flex flex-col gap-4">
        {activeTab === "Profile" && (
          <section className={`${card} p-6`}>
            <div className="flex items-center gap-4 mb-6">
              <div className="w-14 h-14 rounded-full bg-background-tertiary overflow-hidden flex items-center justify-center flex-shrink-0">
                {user?.imageUrl
                  ? <img src={user.imageUrl} alt="" className="w-full h-full object-cover" />
                  : <span className="text-xl font-bold text-text-secondary">{user?.firstName?.charAt(0) || "?"}</span>}
              </div>
              <div className="min-w-0">
                <p className="font-semibold text-text truncate">{[user?.firstName, user?.lastName].filter(Boolean).join(" ") || "Your name"}</p>
                <p className="text-sm text-text-secondary truncate">{user?.primaryEmailAddress?.emailAddress}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input label="First name" value={firstName} onChange={setFirstName} />
              <Input label="Last name" value={lastName} onChange={setLastName} />
            </div>
            <p className="mt-3 text-sm text-text-muted">This is the name on your account. To change the name on your page, use the editor.</p>

            <div className="mt-6 flex items-center gap-3">
              <button onClick={handleSaveProfile} disabled={saving} className={primaryBtn}>
                {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                Save
              </button>
              {saveStatus === "success" && <StatusMsg type="success" text="Saved" />}
              {saveStatus === "error" && <StatusMsg type="error" text="Couldn't save. Try again." />}
            </div>
          </section>
        )}

        {activeTab === "General" && (
          <>
            <section className={`${card} p-6`}>
              <h2 className="font-semibold text-text">Address</h2>
              <p className="mt-1 text-sm text-text-secondary">The link you send people. If you change it, links you&apos;ve already sent with the old address will stop working.</p>

              <label htmlFor="slug" className="sr-only">Address</label>
              <div id="tour-settings-brand" className="mt-4 flex items-stretch rounded-lg overflow-hidden border border-border bg-background focus-within:border-primary transition-colors">
                <span className="bg-background-secondary border-r border-border px-3 flex items-center text-sm text-text-muted whitespace-nowrap">{appUrl}</span>
                <input
                  id="slug"
                  type="text"
                  value={slugLoading ? "" : (portfolioSlug ?? "")}
                  disabled={slugLoading}
                  onChange={(e) => setPortfolioSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))}
                  className="flex-1 min-w-0 bg-transparent px-3 h-10 text-sm text-text outline-none"
                  placeholder={slugLoading ? "Loading…" : "your-name"}
                />
              </div>
              <p className="mt-2 text-sm min-h-5" aria-live="polite">
                {checkingSlug && <span className="text-text-muted">Checking…</span>}
                {!checkingSlug && slugChanged && slugAvailable === true && <span className="text-primary">Available</span>}
                {!checkingSlug && slugChanged && slugAvailable === false && <span className="text-red-500">Not available. Use 3 to 48 lowercase letters, numbers or hyphens.</span>}
                {slugError && <span className="text-red-500">{slugError}</span>}
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-3">
                <button onClick={handleSaveSlug} disabled={savingSlug || !slugChanged || !slugAvailable} className={primaryBtn}>
                  {savingSlug && <Loader2 className="w-4 h-4 animate-spin" />}
                  Change address
                </button>
                {saveSlugStatus === "success" && <StatusMsg type="success" text="Address changed" />}
                {initialSlug && (
                  <div className="ml-auto flex items-center gap-1">
                    <button
                      onClick={() => { navigator.clipboard.writeText(`https://${appUrl}${initialSlug}`); setCopied(true); setTimeout(() => setCopied(false), 2000); }}
                      className={ghostBtn}
                    >
                      {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      {copied ? "Copied" : "Copy link"}
                    </button>
                    <a href={`/${initialSlug}`} target="_blank" rel="noreferrer" className={ghostBtn}>
                      View page <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                )}
              </div>
            </section>

            <section id="tour-settings-visibility" className={`${card} p-6 flex items-center justify-between gap-6`}>
              <div>
                <h2 className="font-semibold text-text">Show my page</h2>
                <p className="mt-1 text-sm text-text-secondary">When this is off, people who open your link see a note that the page is private.</p>
              </div>
              <Toggle label="Show my page" enabled={publicVisibility} onChange={() => handleToggle("publicVisibility", publicVisibility, setPublicVisibility)} />
            </section>

            <section className={`${card} p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4`}>
              <div>
                <h2 className="font-semibold text-text">MiniLink</h2>
                <p className="mt-1 text-sm text-text-secondary">A free one-page list of your links, for your social bios. I made it too.</p>
              </div>
              <a href="https://link.minianon.in" target="_blank" rel="noreferrer" className={ghostBtn + " border border-border flex-shrink-0"}>
                Open MiniLink <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </section>
          </>
        )}

        {activeTab === "Notifications" && (
          <section className={`${card} p-6 flex items-center justify-between gap-6`}>
            <div>
              <h2 className="font-semibold text-text">Activity on your page</h2>
              <p className="mt-1 text-sm text-text-secondary">Show a notification under the bell when someone opens your page, clicks a link on it, or stays longer than two minutes.</p>
            </div>
            <Toggle label="Activity on your page" enabled={notifPortfolio} onChange={() => handleToggle("notifPortfolio", notifPortfolio, setNotifPortfolio)} />
          </section>
        )}

        {activeTab === "Advanced" && (
          <section className={`${card} divide-y divide-border`}>
            <div className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="max-w-md">
                <h2 className="font-semibold text-text">Start over</h2>
                <p className="mt-1 text-sm text-text-secondary">Deletes every version of your page, its analytics and your notifications. Your address stays yours, and the page stays hidden until you turn it back on.</p>
              </div>
              {confirmReset ? (
                <div className="flex items-center gap-2 flex-shrink-0">
                  <button onClick={() => setConfirmReset(false)} className={ghostBtn + " border border-border"}>Cancel</button>
                  <button onClick={handleResetPortfolio} disabled={resetting} className={dangerBtn}>
                    {resetting && <Loader2 className="w-4 h-4 animate-spin" />}
                    Yes, start over
                  </button>
                </div>
              ) : (
                <button onClick={() => setConfirmReset(true)} className={ghostBtn + " border border-border flex-shrink-0"}>Start over</button>
              )}
            </div>

            <div className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="max-w-md">
                <h2 className="font-semibold text-text">Delete account</h2>
                <p className="mt-1 text-sm text-text-secondary">Deletes your account, your page, its analytics and the resumes you uploaded. This can&apos;t be undone.</p>
              </div>
              {confirmDelete ? (
                <div className="flex items-center gap-2 flex-shrink-0">
                  <button onClick={() => setConfirmDelete(false)} className={ghostBtn + " border border-border"}>Cancel</button>
                  <button onClick={handleDeleteAccount} disabled={deleting} className={dangerBtn}>
                    {deleting && <Loader2 className="w-4 h-4 animate-spin" />}
                    Yes, delete it
                  </button>
                </div>
              ) : (
                <button onClick={() => setConfirmDelete(true)} className={dangerBtn + " flex-shrink-0"}>Delete account</button>
              )}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

const card = "bg-background border border-border rounded-xl";
const primaryBtn = "px-4 h-9 inline-flex items-center gap-2 rounded-lg bg-primary hover:bg-primary-dark text-white text-sm font-semibold transition-colors disabled:opacity-40 disabled:cursor-not-allowed";
const ghostBtn = "px-3 h-9 inline-flex items-center gap-1.5 rounded-lg text-sm font-semibold text-text hover:bg-background-tertiary transition-colors";
const dangerBtn = "px-4 h-9 inline-flex items-center gap-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm font-semibold transition-colors disabled:opacity-50";

function Input({ label, value, onChange }: { label: string, value: string, onChange: (v: string) => void }) {
  return (
    <label className="block">
      <span className="block text-sm text-text-secondary mb-1.5">{label}</span>
      <input type="text" value={value} onChange={(e) => onChange(e.target.value)} className="w-full bg-background border border-border focus:border-primary rounded-lg px-3 h-10 text-sm text-text outline-none transition-colors" />
    </label>
  );
}

function Toggle({ label, enabled, onChange }: { label: string, enabled: boolean, onChange: () => void }) {
  return (
    <button
      role="switch"
      aria-checked={enabled}
      aria-label={label}
      onClick={onChange}
      className={`w-11 h-6 rounded-full relative flex-shrink-0 transition-colors ${enabled ? "bg-primary" : "bg-border-strong"}`}
    >
      <span className={`w-5 h-5 bg-white rounded-full absolute top-0.5 left-0.5 shadow-sm transition-transform ${enabled ? "translate-x-5" : ""}`} />
    </button>
  );
}

function StatusMsg({ type, text }: { type: "success" | "error", text: string }) {
  return <span role="status" className={`text-sm ${type === "success" ? "text-primary" : "text-red-500"}`}>{text}</span>;
}

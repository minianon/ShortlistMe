"use client";

import Sidebar from "@/components/Sidebar";
import ThemeToggle from "@/components/ThemeToggle";
import dynamic from "next/dynamic";
const OnboardingGuide = dynamic(() => import("@/components/OnboardingGuide"), { ssr: false });
import { useClerk } from "@clerk/nextjs";
import Link from "next/link";
import { Bell, CheckCircle2, Globe, MousePointer2, TrendingUp, Zap, Trophy, Star, Loader2, LogOut } from "lucide-react";
import { useState, useRef, useEffect, useCallback, Suspense } from "react";

interface Notification {
  id: string;
  title: string;
  message: string;
  type: string;
  icon: string;
  isRead: boolean;
  createdAt: string;
}
import PublicFooter from "@/components/PublicFooter";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { signOut } = useClerk();
  const [showNotifications, setShowNotifications] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);

  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const fetchNotifications = useCallback(async () => {
    try {
      const res = await fetch("/api/notifications");
      if (res.ok) {
        const data = await res.json();
        setNotifications(data);
        setUnreadCount(data.filter((n: Notification) => !n.isRead).length);
      }
    } catch (e) {
      console.error("Failed to fetch notifications", e);
    }
  }, []);

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 15000); // refresh every 15 seconds for snappier experience

    function handleClickOutside(event: MouseEvent) {
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setShowNotifications(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      clearInterval(interval);
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [fetchNotifications]);

  const markAsRead = async (id: string) => {
    try {
      // Optimistic UI update
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
      setUnreadCount(prev => Math.max(0, prev - 1));

      await fetch("/api/notifications", { 
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id })
      });
    } catch (e) {
      console.error(e);
    }
  };

  const markAllAsRead = async () => {
    try {
      await fetch("/api/notifications", { method: "PATCH" });
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
      setUnreadCount(0);
      setShowNotifications(false);
    } catch (e) {
      console.error(e);
    }
  };

  const getRelativeTime = (dateString: string) => {
    const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
    const diffMs = new Date(dateString).getTime() - new Date().getTime();
    if (Math.abs(diffMs) < 60000) return "just now";
    if (Math.abs(diffMs) < 3600000) return rtf.format(Math.round(diffMs / 60000), "minute");
    if (Math.abs(diffMs) < 86400000) return rtf.format(Math.round(diffMs / 3600000), "hour");
    return rtf.format(Math.round(diffMs / 86400000), "day");
  };

  const renderIcon = (iconName: string) => {
    const cls = "w-4 h-4";
    if (iconName === 'MousePointer2') return <MousePointer2 className={cls} />;
    if (iconName === 'TrendingUp') return <TrendingUp className={cls} />;
    if (iconName === 'Globe') return <Globe className={cls} />;
    if (iconName === 'Zap') return <Zap className={cls} />;
    if (iconName === 'Trophy') return <Trophy className={cls} />;
    if (iconName === 'Star') return <Star className={cls} />;
    return <CheckCircle2 className={cls} />;
  };

  return (
    <div className="flex min-h-[100dvh] bg-background-secondary">
      <OnboardingGuide />
      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 flex-shrink-0 flex items-center justify-end gap-2 px-6 lg:px-8 bg-background-secondary border-b border-border sticky top-0 z-40">
          <Link href="/dashboard" className="md:hidden mr-auto font-display font-extrabold text-lg tracking-tight text-text">
            Shortlist<span className="text-primary">Me</span>
          </Link>
          <div className="w-9 h-9 flex items-center justify-center">
            <ThemeToggle />
          </div>

          <div className="relative" ref={notifRef}>
            <button
              id="tour-notifications"
              onClick={() => setShowNotifications(!showNotifications)}
              aria-label={unreadCount > 0 ? `Notifications, ${unreadCount} unread` : "Notifications"}
              aria-expanded={showNotifications}
              className={`relative w-9 h-9 rounded-lg flex items-center justify-center transition-colors hover:bg-background-tertiary hover:text-text ${showNotifications ? "bg-background-tertiary text-text" : "text-text-secondary"}`}
            >
              <Bell className="w-[18px] h-[18px]" />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 min-w-4 h-4 px-1 bg-primary rounded-full flex items-center justify-center text-[10px] font-semibold text-white">
                  {unreadCount > 9 ? "9+" : unreadCount}
                </span>
              )}
            </button>

            {showNotifications && (
              <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-background rounded-xl border border-border shadow-lg z-50 overflow-hidden">
                <div className="px-4 h-12 border-b border-border flex items-center justify-between">
                  <h3 className="font-semibold text-sm text-text">Notifications</h3>
                  {unreadCount > 0 && (
                    <button onClick={markAllAsRead} className="text-xs font-medium text-text-secondary hover:text-text">
                      Mark all as read
                    </button>
                  )}
                </div>
                <div className="max-h-[360px] overflow-y-auto">
                  {notifications.length > 0 ? (
                    notifications.map((n) => (
                      <div
                        key={n.id}
                        onClick={() => !n.isRead && markAsRead(n.id)}
                        className={`px-4 py-3 flex gap-3 border-b border-border last:border-0 ${!n.isRead ? "cursor-pointer hover:bg-background-tertiary" : ""}`}
                      >
                        <div className={`mt-0.5 ${!n.isRead ? "text-primary" : "text-text-muted"}`}>{renderIcon(n.icon)}</div>
                        <div className="min-w-0 flex-1">
                          <p className={`text-sm ${!n.isRead ? "font-semibold text-text" : "text-text-secondary"}`}>{n.title}</p>
                          <p className="text-sm text-text-secondary mt-0.5 leading-snug">{n.message}</p>
                          <p className="text-xs text-text-muted mt-1">{getRelativeTime(n.createdAt)}</p>
                        </div>
                        {!n.isRead && <span className="mt-2 w-2 h-2 rounded-full bg-primary shrink-0" aria-label="Unread" />}
                      </div>
                    ))
                  ) : (
                    <p className="p-6 text-center text-sm text-text-muted">Nothing yet. You&apos;ll see a note here when someone visits your page.</p>
                  )}
                </div>
              </div>
            )}
          </div>

          <button
            onClick={() => signOut({ redirectUrl: "/" })}
            className="md:hidden w-9 h-9 rounded-lg flex items-center justify-center text-text-secondary hover:bg-background-tertiary hover:text-text"
            aria-label="Sign out"
          >
            <LogOut className="w-[18px] h-[18px]" />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto flex flex-col">
          <main className="flex-1 p-6 lg:p-8 pb-24 md:pb-8">
            <Suspense
              fallback={
                <div className="flex items-center justify-center min-h-[400px]">
                  <Loader2 className="w-6 h-6 text-text-muted animate-spin" />
                </div>
              }
            >
              {children}
            </Suspense>
          </main>
          <PublicFooter />
        </div>
      </div>
    </div>
  );
}

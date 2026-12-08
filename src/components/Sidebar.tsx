"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useClerk, useUser } from "@clerk/nextjs";
import { LayoutGrid, Briefcase, BarChart2, Settings, LogOut } from "lucide-react";

// `tour` is the class the onboarding guide points at.
const NAV = [
  { href: "/dashboard", Icon: LayoutGrid, label: "Overview", tour: "" },
  { href: "/dashboard/portfolio", Icon: Briefcase, label: "Portfolio", tour: "tour-portfolio-studio" },
  { href: "/dashboard/analytics", Icon: BarChart2, label: "Analytics", tour: "tour-insights" },
  { href: "/dashboard/settings", Icon: Settings, label: "Settings", tour: "tour-settings" },
];

export default function Sidebar() {
  const path = usePathname();
  const { signOut } = useClerk();
  const { user } = useUser();
  const isActive = (href: string) => (href === "/dashboard" ? path === href : path.startsWith(href));

  return (
    <>
      <aside className="hidden md:flex flex-col w-60 h-[100dvh] sticky top-0 flex-shrink-0 border-r border-border bg-background-secondary">
        <div className="h-16 flex items-center px-5">
          <Link href="/dashboard" className="font-display font-extrabold text-lg tracking-tight text-text">
            Shortlist<span className="text-primary">Me</span>
          </Link>
        </div>

        <nav aria-label="Dashboard" className="flex-1 px-3 space-y-0.5">
          {NAV.map(({ href, Icon, label, tour }) => (
            <Link
              key={href}
              href={href}
              aria-current={isActive(href) ? "page" : undefined}
              data-tour-pos="right"
              className={`${tour} flex items-center gap-2.5 px-2.5 h-9 rounded-lg text-sm transition-colors ${
                isActive(href) ? "bg-background-tertiary text-text font-semibold" : "text-text-secondary hover:bg-background-tertiary hover:text-text"
              }`}
            >
              <Icon className={`w-4 h-4 shrink-0 ${isActive(href) ? "text-primary" : ""}`} />
              {label}
            </Link>
          ))}
        </nav>

        <div className="border-t border-border p-3 flex items-center gap-2.5">
          <div className="min-w-0 flex-1 px-2.5">
            <p className="text-sm font-semibold text-text truncate">{[user?.firstName, user?.lastName].filter(Boolean).join(" ")}</p>
            <p className="text-xs text-text-muted truncate">{user?.primaryEmailAddress?.emailAddress}</p>
          </div>
          <button
            onClick={() => signOut({ redirectUrl: "/" })}
            className="p-2 rounded-lg text-text-muted hover:text-text hover:bg-background-tertiary transition-colors"
            title="Sign out"
            aria-label="Sign out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </aside>

      <nav
        aria-label="Dashboard"
        className="md:hidden fixed bottom-0 inset-x-0 z-50 bg-background border-t border-border flex justify-around p-1.5 pb-[calc(0.375rem+env(safe-area-inset-bottom,0px))]"
      >
        {NAV.map(({ href, Icon, label, tour }) => (
          <Link
            key={href}
            href={href}
            aria-current={isActive(href) ? "page" : undefined}
            data-tour-pos="top"
            className={`${tour} flex flex-col items-center gap-1 px-3 py-1.5 text-[11px] font-medium ${isActive(href) ? "text-primary" : "text-text-muted"}`}
          >
            <Icon className="w-5 h-5" />
            {label}
          </Link>
        ))}
      </nav>
    </>
  );
}

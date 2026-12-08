import Link from "next/link";
import ThemeToggle from "@/components/ThemeToggle";

/** The frame around Clerk's sign-in and sign-up forms. */
export default function AuthShell({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <div className="min-h-[100dvh] flex flex-col bg-background-secondary text-text">
      <header className="border-b border-border">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="font-display font-extrabold text-xl tracking-tight text-text">
            Shortlist<span className="text-primary">Me</span>
          </Link>
          <ThemeToggle />
        </div>
      </header>

      <main className="flex-1 flex justify-center px-6 py-16">
        <div className="w-full max-w-sm">
          <h1 className="font-display text-3xl font-extrabold tracking-tight">{title}</h1>
          <p className="mt-2 text-text-secondary">{subtitle}</p>
          <div className="mt-8">{children}</div>
        </div>
      </main>
    </div>
  );
}

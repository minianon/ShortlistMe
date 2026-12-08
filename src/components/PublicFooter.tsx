import Link from "next/link";
import { BigMark } from "@/components/BigMark";

interface PublicFooterProps {
  primaryColor?: string;
  backgroundColor?: string;
  textColor?: string;
  accentTextColor?: string;
  borderColor?: string;
}

type FooterLink = { label: string; href: string; external?: boolean };

/* Grouped like the MiniLink and Revert footers: a brand block and short columns. */
const GROUPS: { title: string; links: FooterLink[] }[] = [
  {
    title: "Product",
    links: [
      { label: "Features", href: "/#features" },
      { label: "See it in action", href: "/#see-it-in-action" },
      { label: "Questions", href: "/#faq" },
      { label: "Blog", href: "/blog" },
      { label: "Make your portfolio", href: "/sign-up" },
    ],
  },
  {
    title: "More tools",
    links: [
      { label: "MiniLink", href: "https://link.minianon.in", external: true },
      { label: "Revert", href: "https://revert.minianon.in", external: true },
      { label: "Clackboard", href: "https://clackboard.minianon.in", external: true },
    ],
  },
  {
    title: "Follow",
    links: [
      { label: "X", href: "https://x.com/minianondev", external: true },
      { label: "LinkedIn", href: "https://www.linkedin.com/in/minianon", external: true },
      { label: "YouTube", href: "https://www.youtube.com/@minianon21", external: true },
      { label: "GitHub", href: "https://github.com/minianon", external: true },
      { label: "Medium", href: "https://medium.com/@minianon", external: true },
      { label: "Portfolio", href: "https://minianon.in", external: true },
    ],
  },
];

const Wordmark = ({ color }: { color?: string }) => (
  <Link href="/" className="font-display text-xl font-extrabold tracking-tighter">
    Shortlist<span className={color ? "" : "text-primary"} style={color ? { color } : undefined}>Me</span>
  </Link>
);

/** Site footer. With theme colours it sits under someone's portfolio, so it shrinks to one line in their colours. */
export default function PublicFooter({ primaryColor, backgroundColor, textColor, borderColor }: PublicFooterProps) {
  const year = new Date().getFullYear();

  if (primaryColor || backgroundColor) {
    return (
      <footer className="border-t py-8" style={{ backgroundColor, color: textColor, borderColor }}>
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-6 text-sm sm:flex-row">
          <Wordmark color={primaryColor || "#10b981"} />
          <p className="opacity-60">© {year} ShortlistMe</p>
        </div>
      </footer>
    );
  }

  const linkClass = "text-[14px] text-text-secondary transition-colors hover:text-text";
  return (
    <footer className="overflow-hidden border-t border-border bg-background-secondary text-text">
      <div className="mx-auto max-w-5xl px-6 pt-14 pb-6">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.4fr)_repeat(3,minmax(0,1fr))] lg:gap-8">
          <div className="max-w-xs">
            <Wordmark />
            <p className="mt-3 text-[14px] leading-relaxed text-text-secondary">
              Turn your resume into a portfolio website, and see who looks at it.
            </p>
          </div>

          {GROUPS.map((g) => (
            <nav key={g.title} aria-label={g.title} className="flex flex-col gap-3">
              <span className="text-[13px] font-semibold text-text">{g.title}</span>
              {g.links.map((l) =>
                l.external ? (
                  <a key={l.label} href={l.href} target="_blank" rel="noopener noreferrer" className={linkClass}>
                    {l.label}
                  </a>
                ) : (
                  <Link key={l.label} href={l.href} className={linkClass}>
                    {l.label}
                  </Link>
                )
              )}
            </nav>
          ))}
        </div>
      </div>
      <BigMark word="ShortlistMe" />
      <div className="relative mx-auto flex max-w-5xl flex-wrap justify-between gap-4 border-t border-border px-6 pt-5 pb-7 text-[13px] text-text-secondary">
        <span>© {year} ShortlistMe</span>
        <a href="mailto:tusharbhardwaj2617@gmail.com" className="transition-colors hover:text-text">
          tusharbhardwaj2617@gmail.com
        </a>
      </div>
    </footer>
  );
}

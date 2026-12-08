import Link from "next/link";
import { BigMark, heartClass } from "@/components/BigMark";

interface PublicFooterProps {
  primaryColor?: string;
  backgroundColor?: string;
  textColor?: string;
  accentTextColor?: string;
  borderColor?: string;
}

type FooterLink = { label: string; href: string; external?: boolean };

/* Same icons and order as Clackboard's footer. */
const SOCIALS = [
  { label: "X", href: "https://x.com/minianondev", path: "M18.9 2H22l-7.6 8.7L23 22h-6.8l-5.3-6.9L4.8 22H1.7l8.1-9.3L1 2h7l4.8 6.3L18.9 2zm-1.2 18h1.9L7.1 3.9H5.1L17.7 20z" },
  { label: "YouTube", href: "https://www.youtube.com/@minianondev", path: "M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8zM9.6 15.6V8.4l6.3 3.6-6.3 3.6z" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/minianon", path: "M20.4 20.5h-3.6v-5.6c0-1.3 0-3-1.8-3s-2.1 1.4-2.1 2.9v5.7H9.3V9h3.4v1.6h.1c.5-.9 1.6-1.8 3.4-1.8 3.6 0 4.3 2.4 4.3 5.5v6.2zM5.3 7.4a2.1 2.1 0 1 1 0-4.2 2.1 2.1 0 0 1 0 4.2zM7.1 20.5H3.5V9h3.6v11.5zM22.2 0H1.8C.8 0 0 .8 0 1.7v20.6c0 .9.8 1.7 1.8 1.7h20.4c1 0 1.8-.8 1.8-1.7V1.7C24 .8 23.2 0 22.2 0z" },
  { label: "GitHub", href: "https://github.com/minianon", path: "M12 .3a12 12 0 0 0-3.8 23.4c.6.1.8-.3.8-.6v-2c-3.3.7-4-1.6-4-1.6-.6-1.4-1.4-1.8-1.4-1.8-1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.8 1.3 3.5 1 0-.8.4-1.3.7-1.6-2.7-.3-5.5-1.3-5.5-6 0-1.2.5-2.3 1.3-3.1-.2-.4-.6-1.6 0-3.2 0 0 1-.3 3.4 1.2a11.5 11.5 0 0 1 6 0c2.3-1.5 3.3-1.2 3.3-1.2.6 1.6.2 2.8.1 3.2.8.8 1.3 1.9 1.3 3.2 0 4.6-2.8 5.6-5.5 5.9.5.4.9 1.1.9 2.2v3.3c0 .3.2.7.8.6A12 12 0 0 0 12 .3" },
];

/* Laid out like Clackboard's footer: a brand block with the maker line and socials, short columns, then the giant wordmark. */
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
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.6fr)_repeat(2,minmax(0,1fr))] lg:gap-8">
          <div className="max-w-xs">
            <Wordmark />
            <p className="mt-3 text-[14px] leading-relaxed text-text-secondary">
              Turn your resume into a portfolio website, and see who looks at it.
            </p>
            <p className="mt-4 text-[14px] text-text-secondary">
              Made with{" "}
              <span className={heartClass} role="img" aria-label="love">
                ♥
              </span>{" "}
              by{" "}
              <a href="https://minianon.in" target="_blank" rel="me noopener" className="text-text hover:underline">
                Tushar Bhardwaj
              </a>
              , for the world.
            </p>
            <div className="mt-4 flex gap-2">
              {SOCIALS.map((x) => (
                <a
                  key={x.label}
                  href={x.href}
                  aria-label={x.label}
                  target="_blank"
                  rel="me noopener"
                  className="grid h-9 w-9 place-items-center rounded-[10px] border border-border-strong text-text-secondary transition hover:-translate-y-0.5 hover:bg-background hover:text-text"
                >
                  <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
                    <path fill="currentColor" d={x.path} />
                  </svg>
                </a>
              ))}
            </div>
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

import Link from "next/link";
import { Fragment } from "react";
import { ArrowLeft } from "lucide-react";
import PublicFooter from "@/components/PublicFooter";

/** Each crumb is [label] or [label, href]; the last one is the current page. */
type Crumb = [string] | [string, string];

/** Frame for blog pages: a Back link with the breadcrumb trail beside it, then the page, then the site footer. */
export function BlogFrame({ back, crumbs, children }: { back: string; crumbs: Crumb[]; children: React.ReactNode }) {
  const trail: Crumb[] = [["ShortlistMe", "/"], ...crumbs];
  return (
    <>
      <main className="mx-auto w-full max-w-2xl flex-1 px-5 py-10 sm:px-6 sm:py-14 lg:max-w-5xl">
        <div className="flex items-center justify-between gap-4">
          <div className="flex min-w-0 items-center gap-4">
            <Link href={back} className="inline-flex shrink-0 items-center gap-1.5 text-[14px] text-text-secondary transition-colors hover:text-text">
              <ArrowLeft className="h-4 w-4" />
              Back
            </Link>
            <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-2 whitespace-nowrap text-[14px] text-text-secondary">
              {trail.map(([label, href], i) => (
                <Fragment key={label}>
                  {i > 0 && (
                    <span aria-hidden="true" className="opacity-50">
                      /
                    </span>
                  )}
                  {href ? (
                    <Link href={href} className="shrink-0 transition-colors hover:text-text">
                      {label}
                    </Link>
                  ) : (
                    <span aria-current="page" className="min-w-0 truncate text-text">
                      {label}
                    </span>
                  )}
                </Fragment>
              ))}
            </nav>
          </div>
          <Link href="/" className="hidden shrink-0 font-display text-xl font-extrabold tracking-tighter sm:block">
            Shortlist<span className="text-primary">Me</span>
          </Link>
        </div>
        {children}
      </main>
      <PublicFooter />
    </>
  );
}

/** Body text styles for a post. */
export const PROSE =
  "space-y-4 text-[16.5px] leading-[1.75] text-text/85 [&_a]:font-semibold [&_a]:text-primary [&_a]:underline [&_a]:underline-offset-4 [&_h2]:scroll-mt-6 [&_h2]:pt-6 [&_h2]:font-display [&_h2]:text-[24px] [&_h2]:font-extrabold [&_h2]:tracking-tight [&_h2]:text-text [&_h3]:pt-3 [&_h3]:font-display [&_h3]:text-[19px] [&_h3]:font-bold [&_h3]:text-text [&_strong]:text-text [&_ul]:space-y-1.5 [&_ul>li]:ml-5 [&_ul>li]:list-disc [&_blockquote]:border-l-2 [&_blockquote]:border-primary [&_blockquote]:pl-4 [&_blockquote]:text-text [&_figure]:my-8 [&_img]:h-auto [&_img]:w-full [&_img]:rounded-2xl [&_img]:border [&_img]:border-border";

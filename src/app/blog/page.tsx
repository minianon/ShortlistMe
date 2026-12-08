import type { Metadata } from "next";
import Link from "next/link";
import { BlogFrame } from "@/components/blog/BlogFrame";
import { POSTS, readMinutes } from "@/lib/blog";

export const metadata: Metadata = {
  title: "Blog",
  description: "Notes from building ShortlistMe, which turns your resume into a portfolio website and shows you who looked at it.",
  alternates: { canonical: "/blog" },
};

export default function BlogIndex() {
  return (
    <BlogFrame back="/" crumbs={[["Blog"]]}>
      <h1 className="mt-10 font-display text-[38px] font-extrabold leading-[1.05] tracking-tighter sm:text-[48px]">Blog</h1>
      <p className="mt-3 text-[17px] text-text-secondary">Notes from building ShortlistMe.</p>
      <div className="mt-10 grid gap-4">
        {POSTS.map((p) => (
          <Link
            key={p.slug}
            href={`/blog/${p.slug}`}
            className="grid items-center gap-5 rounded-3xl border border-border bg-background p-5 transition duration-200 hover:-translate-y-0.5 hover:border-border-strong sm:p-7 md:grid-cols-[minmax(0,1fr)_minmax(0,420px)] md:gap-8"
          >
            <span className="grid gap-2">
              <small className="text-[13px] text-text-secondary">
                <time dateTime={p.published}>{p.date}</time> · {readMinutes(p)} min read
              </small>
              <b className="font-display text-[22px] font-extrabold leading-[1.2] tracking-tight text-text sm:text-[28px]">{p.title}</b>
              <span className="text-[15px] text-text-secondary">{p.summary}</span>
              <span className="mt-1.5 text-[14px] font-semibold text-primary">Read the post →</span>
            </span>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={p.image.src}
              alt=""
              width={p.image.width}
              height={p.image.height}
              loading="lazy"
              className="-order-1 aspect-[16/9] w-full rounded-xl border border-border object-cover object-top md:order-none md:aspect-[16/11]"
            />
          </Link>
        ))}
      </div>
    </BlogFrame>
  );
}

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BlogFrame, PROSE } from "@/components/blog/BlogFrame";
import { BlogToc } from "@/components/blog/BlogToc";
import { POSTS, getPost, readMinutes } from "@/lib/blog";
import { SITE_URL } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => POSTS.map((p) => ({ slug: p.slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = getPost((await params).slug);
  if (!post) return {};
  const path = `/blog/${post.slug}`;
  const image = `${SITE_URL}${post.image.src}`;
  return {
    title: post.title,
    description: post.description,
    alternates: { canonical: path },
    openGraph: {
      type: "article",
      title: post.title,
      description: post.description,
      url: path,
      siteName: "ShortlistMe",
      publishedTime: post.published,
      authors: ["Tushar Bhardwaj"],
      images: [{ url: image, width: post.image.width, height: post.image.height, alt: post.image.alt }],
    },
    twitter: { card: "summary_large_image", title: post.title, description: post.description, images: [image] },
  };
}

export default async function BlogPost({ params }: Props) {
  const post = getPost((await params).slug);
  if (!post) notFound();
  return (
    <BlogFrame back="/blog" crumbs={[["Blog", "/blog"], [post.title]]}>
      <article>
        <p className="mt-10 text-[14px] text-text-secondary">
          <time dateTime={post.published}>{post.date}</time> · {readMinutes(post)} min read
        </p>
        <h1 className="mt-3 max-w-3xl font-display text-[34px] font-extrabold leading-[1.1] tracking-tighter sm:text-[44px]">{post.title}</h1>
        <p className="mt-4 text-[14px] text-text-secondary">
          By Tushar Bhardwaj
          {post.originalUrl && (
            <>
              {" · First published on "}
              <a href={post.originalUrl} className="underline underline-offset-2 hover:text-text">
                Medium
              </a>
            </>
          )}
        </p>
        <div className="mt-8 grid grid-cols-1 gap-12 border-t border-border pt-8 min-[1100px]:grid-cols-[minmax(0,42rem)_220px] min-[1100px]:justify-between">
          <div className={`min-w-0 ${PROSE}`}>{post.body}</div>
          <BlogToc />
        </div>
      </article>
    </BlogFrame>
  );
}

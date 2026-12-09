import { auth } from "@clerk/nextjs/server";
import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/server/db";
import { Lock } from "lucide-react";
import PublicFooter from "@/components/PublicFooter";
import { recordVisit } from "@/lib/analytics";

import PortfolioRenderer from "@/components/portfolio/PortfolioRenderer";
import { PortfolioData, getThemeStyles } from "@/lib/portfolio-utils";
import MadeWithShortlistMe from "@/components/MadeWithShortlistMe";
import { SITE_URL } from "@/lib/site";
import VisibilityToggle from "@/components/portfolio/VisibilityToggle";

// ── Metadata ─────────────────────────────────────────────────────────────────

export async function generateMetadata({
  params,
}: {
  params: Promise<{ username: string }>;
}): Promise<Metadata> {
  const { username } = await params;
  const slug = username.toLowerCase();
  const portfolio = await prisma.portfolio.findUnique({
    where: { slug },
    select: { isPublic: true, publishedVersion: { select: { data: true } } },
  });
  const data = (portfolio?.publishedVersion?.data ?? {}) as unknown as PortfolioData;
  const name = data.name ?? username;
  const icon = data.photoUrl || "/icon.svg";
  const live = Boolean(portfolio?.isPublic && portfolio.publishedVersion);
  const title = data.title ? `${name} — ${data.title}` : `${name} — Portfolio`;
  const description = data.bio ?? `Professional portfolio of ${name} — powered by ShortlistMe`;

  return {
    title,
    description,
    icons: {
      icon: icon,
      apple: icon,
    },
    alternates: { canonical: `/${slug}` },
    /* Unclaimed and private portfolios are not real pages for anyone searching — keep them out of the index. */
    robots: live ? { index: true, follow: true } : { index: false, follow: false },
    openGraph: live
      ? { type: "profile", url: `/${slug}`, title, description, ...(data.photoUrl ? { images: [{ url: data.photoUrl }] } : {}) }
      : undefined,
    twitter: live ? { card: "summary", title, description } : undefined,
  };
}

/** Person structured data for a public portfolio. Only the name, headline and public profile links — never email or phone. */
function personJsonLd(d: PortfolioData, slug: string) {
  const sameAs = [d.linkedin, d.github, d.website, d.twitter].filter((u): u is string => typeof u === "string" && /^https?:\/\//.test(u));
  return {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    url: `${SITE_URL}/${slug}`,
    mainEntity: {
      "@type": "Person",
      name: d.name,
      ...(d.title ? { jobTitle: d.title } : {}),
      ...(d.bio ? { description: d.bio } : {}),
      ...(d.photoUrl ? { image: d.photoUrl } : {}),
      ...(d.skills?.length ? { knowsAbout: d.skills.slice(0, 20) } : {}),
      ...(sameAs.length ? { sameAs } : {}),
    },
  };
}

// ── Page Component ───────────────────────────────────────────────────────────

export default async function PublicPortfolioPage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;
  const { userId } = await auth();

  const portfolio = await prisma.portfolio.findUnique({
    where: { slug: username.toLowerCase() },
    include: { 
      publishedVersion: true,
      user: { select: { clerkUserId: true } }
    },
  });

  // 1. Handle Unclaimed or Non-Existent Portfolios
  if (!portfolio || !portfolio.publishedVersion) {
    return <UnclaimedProfileView username={username} isLoggedIn={!!userId} />;
  }

  // 2. Track visit for existing portfolios
  const visit = await recordVisit(portfolio.id);

  // 4. Prepare Portfolio Data
  const d = portfolio.publishedVersion.data as unknown as PortfolioData;
  const themeStyles = getThemeStyles(d);

  // 5. Hidden pages: the owner gets a way to show it again, everyone else a short note
  if (!portfolio.isPublic) {
    if (userId === portfolio.user.clerkUserId) {
      return <OwnerPrivateView username={username} themeStyles={themeStyles} />;
    }
    return <PrivateProfileView username={username} themeStyles={themeStyles} />;
  }

  // 6. Render Published Portfolio
  return (
    <div 
      className="min-h-screen flex flex-col font-sans transition-colors duration-300"
      style={{ backgroundColor: themeStyles.surface, color: themeStyles.text }}
    >
      {d.name ? (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd(d, username.toLowerCase())) }} />
      ) : null}
      <PortfolioRenderer data={d} portfolioId={portfolio.id} visitId={visit?.id} />
      <PublicFooter 
        primaryColor={themeStyles.primaryHex} 
        backgroundColor={themeStyles.surface}
        textColor={themeStyles.text}
        borderColor={themeStyles.border}
      />
      <MadeWithShortlistMe username={d.name || username} themeStyles={themeStyles} />
    </div>
  );
}

// ── Sub-Views ─────────────────────────────────────────────────────────────

const btnBase = "h-10 px-5 inline-flex items-center justify-center gap-2 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap";

function UnclaimedProfileView({ username, isLoggedIn }: { username: string, isLoggedIn: boolean }) {
  const claimUrl = isLoggedIn
    ? `/dashboard/settings?tab=General&claim=${encodeURIComponent(username)}`
    : `/sign-up?slug=${encodeURIComponent(username)}`;

  return (
    <div className="min-h-screen bg-background text-text flex flex-col">
      <main className="flex-1 flex items-center justify-center px-6 py-24">
        <div className="max-w-md w-full">
          <p className="text-sm text-text-muted">shortlistme.site/{username}</p>
          <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight">Nobody has this address yet</h1>
          <p className="mt-3 text-text-secondary leading-relaxed">
            {isLoggedIn
              ? "If you want it, you can move your page here from settings."
              : "If it's your name, it can be yours. Sign up and upload your resume, and your page will use this address."}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href={claimUrl} className={`${btnBase} bg-primary hover:bg-primary-dark text-white`}>
              {isLoggedIn ? "Use this address" : "Take this address"}
            </Link>
            <Link href="/#how" className={`${btnBase} border border-border text-text hover:bg-background-tertiary`}>
              How it works
            </Link>
          </div>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}

function OwnerPrivateView({ username, themeStyles }: { username: string, themeStyles: any }) {
  const primary = themeStyles.primaryHex || "#10b981";

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: themeStyles.surface, color: themeStyles.text }}>
      <main className="flex-1 flex items-center justify-center px-6 py-24">
        <div className="max-w-md w-full rounded-xl border p-8" style={{ backgroundColor: themeStyles.surfaceSecondary, borderColor: themeStyles.border }}>
          <Lock className="w-5 h-5 opacity-60" />
          <h1 className="mt-4 font-display text-2xl font-extrabold tracking-tight">Your page is hidden</h1>
          <p className="mt-2 leading-relaxed opacity-70">
            Only you can see this. Visitors get a note that the page is private. Show it again when you&apos;re ready to share it.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <VisibilityToggle username={username} primaryColor={primary} accentText={themeStyles.accentText} />
            <Link
              href="/dashboard/portfolio"
              className={`${btnBase} border hover:opacity-80`}
              style={{ borderColor: themeStyles.border, color: themeStyles.text }}
            >
              Edit page
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}

function PrivateProfileView({ username, themeStyles }: { username: string, themeStyles?: any }) {
  const styles = themeStyles || { surface: "var(--bg)", text: "var(--text)", primaryHex: "#10b981" };

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: styles.surface, color: styles.text }}>
      <main className="flex-1 flex items-center justify-center px-6 py-24">
        <div className="max-w-md w-full text-center">
          <Lock className="w-5 h-5 mx-auto opacity-60" />
          <h1 className="mt-4 font-display text-2xl font-extrabold tracking-tight">This page is private</h1>
          <p className="mt-2 leading-relaxed opacity-70">
            {username} has hidden their portfolio for now. Try again later, or ask them for a copy of their resume.
          </p>
          <Link href="/" className="mt-8 inline-block text-sm font-semibold underline underline-offset-4" style={{ color: styles.primaryHex }}>
            Make your own page with ShortlistMe
          </Link>
        </div>
      </main>
      <PublicFooter
        primaryColor={styles.primaryHex}
        backgroundColor={styles.surface}
        textColor={styles.text}
        borderColor={styles.border}
      />
    </div>
  );
}

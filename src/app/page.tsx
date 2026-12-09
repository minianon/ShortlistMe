import Link from "next/link";
import { ArrowRight, Plus } from "lucide-react";
import ThemeToggle from "@/components/ThemeToggle";
import PublicFooter from "@/components/PublicFooter";
import { FAQS } from "@/lib/site";

/** The FAQ below as FAQPage structured data — same questions and answers as the visible section. */
const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQS.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
};

const STEPS = [
  {
    title: "Upload your resume",
    body: "A PDF or Word file up to 4.5 MB. ShortlistMe reads it and pulls out your roles, projects, skills, education and links.",
  },
  {
    title: "Get your page",
    body: "It goes live straight away at an address made from your name, like shortlistme.site/yourname. You can change the address or hide the page in settings.",
  },
  {
    title: "Fix it up",
    body: "Everything it found opens in an editor. Fix anything it got wrong, hide sections you don't want, pick a theme or your own colour, then publish the changes.",
  },
];

const AFTER = [
  {
    title: "See who looked",
    body: "Views, unique visitors, time spent on the page, which links got clicked, where visitors came from and what browser they used.",
  },
  {
    title: "Get told when it happens",
    body: "Your dashboard shows a note when someone opens your page, comes back for another look, clicks a link or stays for more than two minutes.",
  },
];

const H2 = "font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-text [text-wrap:balance]";

export default function HomePage() {
  return (
    <div className="min-h-[100dvh] flex flex-col bg-background-secondary text-text font-sans selection:bg-primary selection:text-white">
      <header className="sticky top-0 z-50 border-b border-border bg-background-secondary/90 backdrop-blur">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between gap-6">
          <Link href="/" className="font-display font-extrabold text-xl tracking-tight text-text">
            Shortlist<span className="text-primary">Me</span>
          </Link>

          <nav className="flex items-center gap-5 text-sm font-medium text-text-secondary">
            <Link href="#how" className="hidden md:inline hover:text-text transition-colors">How it works</Link>
            <Link href="#faq" className="hidden md:inline hover:text-text transition-colors">FAQ</Link>
            <Link href="/blog" className="hidden md:inline hover:text-text transition-colors">Blog</Link>
            <ThemeToggle />
            <Link href="/sign-in" className="hidden sm:inline hover:text-text transition-colors">Sign in</Link>
            <Link href="/sign-up" className="bg-primary hover:bg-primary-dark text-white px-4 py-2 rounded-lg font-semibold transition-colors">
              Get started
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1 w-full">
        <section className="px-6 pt-20 pb-16 sm:pt-28">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="font-display text-4xl sm:text-6xl font-extrabold tracking-tight leading-[1.05] text-text [text-wrap:balance]">
              Turn your resume into a portfolio site
            </h1>
            <p className="mt-6 text-lg sm:text-xl text-text-secondary leading-relaxed max-w-2xl mx-auto">
              Upload your resume and ShortlistMe builds a one-page site from it, with a link you can put on job applications. It&apos;s free.
            </p>
            <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link
                href="/sign-up"
                className="inline-flex items-center gap-2 bg-primary hover:bg-primary-dark text-white px-6 h-12 rounded-lg font-semibold transition-colors"
              >
                Upload your resume <ArrowRight className="w-4 h-4" />
              </Link>
              <Link href="/sign-in" className="inline-flex items-center px-6 h-12 rounded-lg font-semibold text-text-secondary hover:text-text transition-colors">
                I already have an account
              </Link>
            </div>
          </div>

          <div id="see-it-in-action" className="max-w-5xl mx-auto mt-16 scroll-mt-24">
            <div className="aspect-video rounded-xl overflow-hidden border border-border bg-black">
              <iframe
                src="https://player.cloudinary.com/embed/?cloud_name=dkdhdiqy0&public_id=short_lu3hor&autoplay=true&muted=true&loop=true&player[show_logo]=false&player[skin]=minimal&player[controls]=false"
                allow="autoplay; fullscreen; encrypted-media; picture-in-picture"
                allowFullScreen
                className="w-full h-full border-0"
                title="Making a portfolio with ShortlistMe, from upload to published page"
              />
            </div>
          </div>
        </section>

        <section id="how" className="px-6 py-20 scroll-mt-20">
          <div className="max-w-5xl mx-auto">
            <h2 className={`${H2} text-center`}>How it works</h2>
            <ol className="mt-12 grid md:grid-cols-3 border-y border-border">
              {STEPS.map((s, i) => (
                <li key={s.title} className={`py-8 md:px-8 ${i > 0 ? "border-t border-border md:border-t-0 md:border-l" : "md:pl-0"}`}>
                  <span className="font-display text-sm font-bold text-primary">Step {i + 1}</span>
                  <h3 className="mt-2 font-display text-xl font-bold tracking-tight">{s.title}</h3>
                  <p className="mt-2 text-text-secondary leading-relaxed">{s.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="features" className="px-6 py-20 scroll-mt-20">
          <div className="max-w-5xl mx-auto">
            <h2 className={`${H2} text-center`}>After you send it</h2>
            <div className="mt-12 grid md:grid-cols-2 gap-4">
              {AFTER.map((f) => (
                <div key={f.title} className="bg-background border border-border rounded-xl p-8">
                  <h3 className="font-display text-xl font-bold tracking-tight">{f.title}</h3>
                  <p className="mt-2 text-text-secondary leading-relaxed">{f.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="faq" className="px-6 py-20 scroll-mt-20">
          <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
          <div className="max-w-3xl mx-auto">
            <h2 className={`${H2} text-center`}>Questions</h2>
            <div className="mt-12 border-t border-border">
              {FAQS.map((f) => (
                <details key={f.q} className="group border-b border-border">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 font-display text-lg font-bold tracking-tight focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded [&::-webkit-details-marker]:hidden">
                    {f.q}
                    <Plus className="w-5 h-5 shrink-0 text-text-muted transition-transform duration-200 group-open:rotate-45" />
                  </summary>
                  <p className="pb-6 max-w-2xl text-text-secondary leading-relaxed">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="px-6 py-20">
          <div className="max-w-5xl mx-auto bg-background border border-border rounded-xl px-8 py-14 text-center">
            <h2 className={H2}>Send a link instead of an attachment</h2>
            <p className="mt-4 text-lg text-text-secondary">Sign up, upload your resume and check what it made.</p>
            <Link
              href="/sign-up"
              className="mt-8 inline-flex items-center gap-2 bg-primary hover:bg-primary-dark text-white px-6 h-12 rounded-lg font-semibold transition-colors"
            >
              Get started <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}

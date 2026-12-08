import Link from "next/link";
import { Children, isValidElement, type ReactNode } from "react";

export type Post = {
  slug: string;
  title: string;
  /** Meta description. */
  description: string;
  /** One line for the blog index card. */
  summary: string;
  /** ISO date, and the same date as shown on the page. */
  published: string;
  date: string;
  /** Where the post first appeared, if it was written somewhere else first. */
  originalUrl?: string;
  image: Img;
  body: ReactNode;
};

type Img = { src: string; width: number; height: number; alt: string };

const slugify = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** A section heading with an id from its text, so the "On this page" list can link to it. */
const H2 = ({ children }: { children: string }) => <h2 id={slugify(children)}>{children}</h2>;

const Fig = ({ src, width, height, alt }: Img) => (
  <figure>
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img src={src} width={width} height={height} alt={alt} loading="lazy" />
  </figure>
);

/** Closing paragraph on every post: the other apps I make. */
const OtherApps = () => (
  <>
    <p>
      I make a few other small apps too. <a href="https://link.minianon.in">MiniLink</a> is a link-in-bio page with themes and click analytics.{" "}
      <a href="https://clackboard.minianon.in">Clackboard</a> makes any keyboard sound mechanical on Windows and Mac. And{" "}
      <a href="https://revert.minianon.in">Revert</a> is job alerts, questions and referrals for freshers, where you are a username and not a phone number.
    </p>
    <p>Tushar</p>
  </>
);

/** Plain text of a post body, for the reading time. */
function textOf(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return `${node} `;
  if (!isValidElement(node)) return Array.isArray(node) ? node.map(textOf).join("") : "";
  const { type, props } = node as { type: unknown; props: { children?: ReactNode } };
  if (props.children !== undefined) return Children.toArray(props.children).map(textOf).join("");
  // Childless components of this file (Fig, OtherApps) hold their own text; render them to read it.
  return typeof type === "function" ? textOf((type as (p: unknown) => ReactNode)(props)) : "";
}

/** Reading time at 220 words a minute, at least 1. */
export const readMinutes = (post: Post) => Math.max(1, Math.round(textOf(post.body).split(/\s+/).filter(Boolean).length / 220));

const HOMEPAGE = { src: "/blog/homepage.png", width: 1918, height: 956, alt: "The ShortlistMe homepage, headlined Don't manually build a portfolio, with a box to drop your resume and a theme picker beside it" };
const STUDIO = { src: "/blog/portfolio-studio.png", width: 1840, height: 931, alt: "Portfolio Studio: profile fields on the left and a live preview of the portfolio on the right" };
const DASHBOARD = { src: "/blog/dashboard-notifications.png", width: 1847, height: 931, alt: "The ShortlistMe dashboard with profile views, unique visitors, Profile Strength, and a notifications panel showing a High Interest Alert" };
const INSIGHTS = { src: "/blog/insights.png", width: 1850, height: 995, alt: "The Insights page: total views, unique visitors, total and average time, link clicks, and a 30-day visitor trend chart" };
const PORTFOLIO = { src: "/blog/portfolio-page.png", width: 1846, height: 992, alt: "A published ShortlistMe portfolio with a name, contact links, work experience and skills" };

/** Newest first. */
export const POSTS: Post[] = [
  {
    slug: "not-getting-shortlisted",
    title: "You’re Not Getting Shortlisted — And You Don’t Even Know Why",
    description: "Why applications disappear without a reply, and how a portfolio that shows who viewed it, for how long and what they clicked helps you get shortlisted.",
    summary: "Your profile is judged in seconds, and you never find out what happened.",
    published: "2026-04-20",
    date: "20 April 2026",
    originalUrl: "https://medium.com/@minianon/youre-not-getting-shortlisted-and-you-don-t-even-know-why-4eb794e3c677",
    image: HOMEPAGE,
    body: (
      <>
        <p>Applying to jobs today feels like a black box.</p>
        <p>
          You submit your resume.
          <br />
          Maybe attach a portfolio.
        </p>
        <p>Then you wait.</p>
        <p>And most of the time?</p>
        <p>Nothing happens.</p>
        <p>
          No response.
          <br />
          No feedback.
          <br />
          No clue what went wrong.
        </p>

        <H2>The Harsh Reality of Modern Hiring</H2>
        <p>For a single role, recruiters go through hundreds of applications.</p>
        <p>They don’t have time to deeply analyze every profile.</p>
        <p>So instead, they:</p>
        <ul>
          <li>Scan quickly</li>
          <li>Click a few links</li>
          <li>Make fast decisions</li>
        </ul>
        <p>This means your entire profile is judged in seconds.</p>
        <p>And if it’s not instantly clear?</p>
        <p>You’re skipped.</p>

        <H2>The Problem Isn’t Just Your Resume</H2>
        <p>Most candidates assume:</p>
        <blockquote>
          <em>“If I had better skills, I’d get shortlisted.”</em>
        </blockquote>
        <p>But that’s only part of the story.</p>
        <p>The real problem is:</p>
        <p>
          <strong>How your information is presented</strong>
          <br />
          <strong>How quickly it can be understood</strong>
        </p>
        <p>
          A resume alone is often not enough.
          <br />A random portfolio link isn’t much better.
        </p>
        <p>Everything is scattered.</p>
        <ul>
          <li>Resume in one place</li>
          <li>Projects in another</li>
          <li>Links somewhere else</li>
        </ul>
        <p>From a recruiter’s perspective, it’s effort.</p>
        <p>And when something requires effort, it usually gets ignored.</p>

        <H2>So You Build a Portfolio… Now What?</H2>
        <p>Many candidates try to fix this by creating a portfolio.</p>
        <p>Sounds like the right move.</p>
        <p>But here’s what actually happens:</p>
        <ul>
          <li>You spend hours designing it</li>
          <li>You write everything from scratch</li>
          <li>You add projects and links</li>
        </ul>
        <p>And then…</p>
        <p>You still don’t get shortlisted.</p>

        <H2>The Missing Piece Nobody Talks About</H2>
        <p>Here’s the real issue:</p>
        <blockquote>
          <strong>
            <em>You have no idea if your portfolio is working.</em>
          </strong>
        </blockquote>
        <p>Think about it:</p>
        <ul>
          <li>Did anyone even open it?</li>
          <li>How long did they stay?</li>
          <li>Which project did they check?</li>
          <li>Did they click anything at all?</li>
        </ul>
        <p>You don’t know.</p>
        <p>
          There’s no data.
          <br />
          No feedback.
          <br />
          No direction.
        </p>
        <p>You’re just guessing.</p>

        <H2>Why This Keeps You Stuck</H2>
        <p>Without insights, improving your profile becomes impossible.</p>
        <p>You don’t know:</p>
        <ul>
          <li>What’s impressive</li>
          <li>What’s being ignored</li>
          <li>What needs improvement</li>
        </ul>
        <p>So you keep applying with the same approach…</p>
        <p>…and expecting different results.</p>

        <H2>What Actually Helps You Get Shortlisted</H2>
        <p>To stand out, you need two things:</p>
        <h3>1. Clear, Structured Presentation</h3>
        <p>Everything about you should be:</p>
        <ul>
          <li>Easy to scan</li>
          <li>Well-organized</li>
          <li>Instantly understandable</li>
        </ul>
        <h3>2. Feedback on What’s Working</h3>
        <p>You should be able to:</p>
        <ul>
          <li>Track engagement</li>
          <li>Measure interest</li>
          <li>Improve based on real data</li>
        </ul>
        <p>Without these, you’re flying blind.</p>

        <H2>A Smarter Way to Present Yourself</H2>
        <p>Instead of building everything manually, imagine this:</p>
        <ul>
          <li>You upload your resume</li>
          <li>The system understands your data</li>
          <li>It creates a clean, structured portfolio automatically</li>
          <li>You get a shareable link instantly</li>
        </ul>
        <p>
          No design work.
          <br />
          No setup.
          <br />
          No repetition.
        </p>
        <p>But more importantly…</p>
        <p>You know exactly how people interact with your profile.</p>

        <H2>Introducing ShortlistMe</H2>
        <Fig {...HOMEPAGE} />
        <p>
          <Link href="/">ShortlistMe</Link> is built around one simple idea:
        </p>
        <blockquote>
          <em>“You shouldn’t just have a portfolio. You should know if it’s working.”</em>
        </blockquote>
        <p>
          It transforms your resume into a <strong>live, professional portfolio website</strong> — and gives you the insights to improve it.
        </p>

        <H2>What Makes It Different</H2>
        <Fig {...STUDIO} />
        <p>
          With <Link href="/">ShortlistMe</Link>, you can:
        </p>
        <ul>
          <li>Convert your resume into a portfolio in seconds</li>
          <li>Get a unique shareable link (like your personal brand hub)</li>
          <li>Present your projects, experience, and links in a clean format</li>
          <li>Track total views and unique visitors</li>
          <li>Measure how long someone spends on your profile</li>
          <li>See which links and projects get clicks</li>
          <li>Identify where your traffic is coming from</li>
          <li>Get notified when someone shows strong interest</li>
          <li>Receive suggestions to improve your portfolio score</li>
        </ul>
        <p>This isn’t just a portfolio.</p>
        <Fig {...DASHBOARD} />
        <p>
          It’s a <strong>feedback-driven system to help you get shortlisted faster</strong>.
        </p>

        <H2>Why This Changes Everything</H2>
        <Fig {...INSIGHTS} />
        <p>Instead of guessing, you start optimizing.</p>
        <ul>
          <li>Low engagement? Improve clarity</li>
          <li>No clicks? Improve project visibility</li>
          <li>No traffic? Improve distribution</li>
        </ul>
        <p>Your profile evolves based on real behavior.</p>
        <p>And that’s what gives you an edge.</p>

        <H2>Who This Is For</H2>
        <Fig {...PORTFOLIO} />
        <p>This is especially useful for:</p>
        <ul>
          <li>Students applying for internships</li>
          <li>Developers applying to multiple roles</li>
          <li>Candidates without a personal website</li>
          <li>Anyone tired of sending applications without responses</li>
        </ul>

        <H2>Final Thoughts</H2>
        <p>Getting shortlisted isn’t just about having skills.</p>
        <p>
          It’s about making those skills <strong>visible, clear, and measurable</strong>.
        </p>
        <p>Because in today’s hiring process:</p>
        <blockquote>
          <em>If you don’t know what’s working, you can’t improve.</em>
        </blockquote>
        <p>And if you can’t improve, you stay stuck.</p>
        <p>
          If you want to try it yourself, explore ShortlistMe here: <Link href="/">shortlistme.site</Link>
        </p>
        <p>
          Thanks for reading 🤍
          <br />
          <strong>If you’d like to connect, feel free to reach out — </strong>
          <a href="https://link.minianon.in/tusharbhardwaj">
            <strong>Click here</strong>
          </a>
        </p>
        <OtherApps />
      </>
    ),
  },
];

export const getPost = (slug: string) => POSTS.find((p) => p.slug === slug);

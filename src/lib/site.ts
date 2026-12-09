/**
 * Canonical site details, shared by metadata, the sitemap, structured data and llms.txt.
 *
 * A constant, not NEXT_PUBLIC_APP_URL: that variable is set to http://localhost:3000
 * in Vercel, which put localhost into every canonical, sitemap entry and share card.
 */
export const SITE_URL = "https://shortlistme.site";
export const SITE_NAME = "ShortlistMe";

/** Site routes that sit beside /[username], so no portfolio may take them as its slug. */
export const RESERVED_SLUGS = new Set(["blog", "dashboard", "sign-in", "sign-up", "api"]);
export const SITE_TAGLINE = "AI Portfolio Generator";
export const SITE_DESCRIPTION =
  "ShortlistMe turns your resume into a live portfolio website in seconds. Upload your resume as a PDF or Word file, AI extracts your experience, projects and skills, and you get a shareable link with themes, a live editor and visitor analytics. No coding or design skills needed.";

/** The FAQ shown on the home page, also published as FAQPage structured data. */
export const FAQS = [
  {
    q: "How does it build my portfolio?",
    a: "It reads the text and links in your file and sends the text to an AI model, which picks out your name, roles, projects, skills, education and links. Those fill a one-page layout. Every portfolio uses the same layout, and you choose the theme.",
  },
  {
    q: "Can I change what it wrote?",
    a: "Yes. You can edit any text, remove entries, add skills, hide whole sections, and pick one of 14 themes or a colour of your own. Your changes go on your page when you press Publish.",
  },
  {
    q: "What file should I upload?",
    a: "A PDF or a Word .docx file, up to 4.5 MB. If you have an older .doc file, save it as .docx or PDF first.",
  },
  {
    q: "Who can see my resume?",
    a: "Nobody else. The file stays with your account so you can rebuild from it, and it never appears on your page. Your portfolio page is public as soon as it is built, and you can hide it from settings. We don't sell your data.",
  },
  {
    q: "How much does it cost?",
    a: "Nothing. There's no paid plan.",
  },
];

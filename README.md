<p align="center">
  <img src="src/app/icon.svg" width="120" alt="ShortlistMe Logo" />
</p>

<h1 align="center">ShortlistMe</h1>

<p align="center">
  <strong>Transform your resume into a stunning, professional portfolio in seconds.</strong>
</p>

<p align="center">
  <a href="#overview">About</a> •
  <a href="#key-features">Features</a> •
  <a href="#tech-stack">Tech Stack</a> •
  <a href="#getting-started">Getting Started</a> •
  <a href="./docs/HLD.md">Documentation</a>
</p>

---

## Overview

[Live application](https://shortlistme.site) · [Video walkthrough](https://www.youtube.com/watch?v=4nCCIvL8SvQ)

**Imagine having a personal website that builds itself.**

Most people find it hard to create a professional portfolio. You have to worry about design, hosting, and writing the same information over and over again.

**ShortlistMe** solves this by using AI. You simply upload your existing resume (PDF), and within seconds, the system "reads" it and builds a beautiful, live website for you. You get a unique portfolio URL that you can send to recruiters or put on your LinkedIn profile.

**No coding. No design skills. Just your skills, beautifully presented.**

---

## Key Features

### The Experience
- **AI-Powered Extraction**: Upload a PDF, and our AI extracts every detail, from your job history to hidden links.
- **Onboarding Tour**: A guided, premium walkthrough for new users to get them from zero to public portfolio in minutes.
- **Instant Deployment**: Your portfolio is live the moment you click generate.
- **Interactive Analytics**: Track real-time engagement, unique visits, and project link clicks.
- **Smart Notifications**: Get notified of engagement milestones and system updates.

### Customization
- **Theme Selection**: Choose from a library of premium, high-contrast themes optimized for readability.
- **Live Editor**: Fine-tune your details, add new projects, or update your skills with a real-time preview.
- **Brand Consistency**: Automatically ensures your LinkedIn, GitHub, and Portfolio links are synced and active.

---

## Tech Stack

Built with a high-performance modern stack for speed and reliability:

- **Framework**: [Next.js](https://nextjs.org/) (App Router, Turbopack)
- **Authentication**: [Clerk](https://clerk.com/)
- **Database**: [Prisma](https://www.prisma.io/) with [PostgreSQL](https://www.postgresql.org/)
- **AI Intelligence**: [Groq Cloud](https://groq.com/) (Llama 3.1/3.3)
- **PDF Engine**: [PDF.js](https://mozilla.github.io/pdf.js/)
- **Infrastructure**: [Vercel](https://vercel.com/) & [Supabase](https://supabase.com/)

---

## Architecture

```mermaid
flowchart LR
  A[Resume PDF] --> B[PDF extraction]
  B --> C[AI structured extraction]
  C --> D[(PostgreSQL)]
  D --> E[Portfolio editor and public page]
```

## Project Structure
```text
src/
├── app/          # Next.js pages & API routes
├── components/   # UI components & Design System
├── server/       # Database & Logic layer
└── lib/          # Utilities & Shared Types
```

---

## Getting Started

### Prerequisites
- Node.js 18+
- PostgreSQL database (or Supabase URL)
- Clerk API Keys
- Groq API Key

### Installation
1. **Clone the repository**
   ```bash
   git clone https://github.com/minianon/ShortlistMe.git
   cd ShortlistMe
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up Environment Variables**
   Create a `.env` file based on the provided configuration for Clerk, Supabase, and Groq.

4. **Initialize Database**
   ```bash
   npx prisma db push
   npm run prisma:generate
   ```

5. **Run locally**
   ```bash
   npm run dev
   ```

---

## Technical Documentation
For developers looking to contribute or understand the internals:
- [**High-Level Design (HLD)**](./docs/HLD.md)
- [**Low-Level Design (LLD)**](./docs/LLD.md)

---

## Feedback and contributions

Report issues or propose improvements via [GitHub Issues](https://github.com/minianon/ShortlistMe/issues). Please remove personal data from screenshots and sample resumes.

## License

See [LICENSE](LICENSE).

## About the maintainer

I'm [Tushar Bhardwaj](https://minianon.in), known online as Mini Anon. I share developer resources, build products, and mentor developers.

[Portfolio](https://minianon.in) · [LinkedIn](https://www.linkedin.com/in/minianon) · [X](https://x.com/minianondev) · [Medium](https://medium.com/@minianon)

[Learning resources and mentorship](https://topmate.io/tusharbhardwaj) · [GitHub Sponsors](https://github.com/sponsors/minianon) · [Buy me a chai](https://buymeachai.ezee.li/minianon)

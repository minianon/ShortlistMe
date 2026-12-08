"use client";

import { useEffect, useState } from "react";

type Heading = { id: string; label: string };

/** "On this page" for a post: its h2s, with the one being read marked. Shown from 1100px up. */
export function BlogToc() {
  const [heads, setHeads] = useState<Heading[]>([]);
  const [active, setActive] = useState(-1);

  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>("article h2[id]"));
    // eslint-disable-next-line react-hooks/set-state-in-effect -- headings exist only in the DOM, read once after mount
    setHeads(els.map((h) => ({ id: h.id, label: h.textContent ?? "" })));
    const spy = () => {
      let i = els.findLastIndex((h) => h.getBoundingClientRect().top < 120);
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) i = els.length - 1;
      setActive(i);
    };
    spy();
    window.addEventListener("scroll", spy, { passive: true });
    return () => window.removeEventListener("scroll", spy);
  }, []);

  if (heads.length === 0) return null;
  return (
    <nav aria-label="On this page" className="sticky top-8 hidden self-start border-l border-border min-[1100px]:block">
      <p className="mb-2 pl-4 text-[12px] font-semibold uppercase tracking-[0.08em] text-text-secondary">On this page</p>
      {heads.map((h, i) => (
        <a
          key={h.id}
          href={`#${h.id}`}
          aria-current={i === active ? "true" : undefined}
          className={`-ml-px block border-l-2 py-1.5 pl-4 text-[14px] leading-snug transition-colors ${
            i === active ? "border-primary text-text" : "border-transparent text-text-secondary hover:text-text"
          }`}
        >
          {h.label}
        </a>
      ))}
    </nav>
  );
}

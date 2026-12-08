"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import s from "./BigMark.module.css";

export const heartClass = s.heart;

/** The giant footer wordmark: rises in and draws its highlighter stroke the first time it scrolls into view. */
export function BigMark({ word }: { word: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const box = ref.current;
    if (!box) return;
    box.classList.add(s.pre);
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        box.classList.add(s.in);
        setTimeout(() => box.classList.remove(s.pre, s.in), 1800);
      },
      { threshold: 0.4 }
    );
    io.observe(box);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} className={s.mark} aria-hidden="true">
      <div className={s.word}>
        {[...word].map((c, i) => (
          <span key={i} style={{ "--i": i } as CSSProperties}>
            {c}
          </span>
        ))}
      </div>
    </div>
  );
}

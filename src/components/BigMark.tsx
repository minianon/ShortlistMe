"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import s from "./BigMark.module.css";

/** The giant footer wordmark from Clackboard. */
export function BigMark({ word }: { word: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const box = ref.current;
    if (!box) return;
    // Rise in the first time it scrolls into view.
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

    // Typing a letter lights it up.
    const letters = Array.from(box.querySelectorAll<HTMLSpanElement>("span"));
    const timers = new Map<HTMLSpanElement, ReturnType<typeof setTimeout>>();
    const onKey = (e: KeyboardEvent) => {
      if (!/^Key[A-Z]$/.test(e.code)) return;
      const k = e.code[3].toLowerCase();
      for (const l of letters) {
        if (l.textContent?.toLowerCase() !== k) continue;
        l.classList.add(s.lit);
        clearTimeout(timers.get(l));
        timers.set(l, setTimeout(() => l.classList.remove(s.lit), 220));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      io.disconnect();
      window.removeEventListener("keydown", onKey);
    };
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

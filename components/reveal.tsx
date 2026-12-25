"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/** Section that fades in the first time it enters the screen, and then stays visible. */
export function Reveal({ className, children }: { className: string; children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  // State, not a class set by hand: Next.js keeps it while the route is hidden.
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || shown) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setShown(true);
      },
      { threshold: 0.12 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [shown]);

  return (
    <section ref={ref} className={`${className} reveal${shown ? " in" : ""}`}>
      {children}
    </section>
  );
}

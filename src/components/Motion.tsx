"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Keep content visible before hydration and animate its arrival when available. */
export function Reveal({ children, className, delay = 0 }: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [arrived, setArrived] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element || typeof IntersectionObserver === "undefined") return;
    if (element.getBoundingClientRect().top < window.innerHeight) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setArrived(true);
        observer.disconnect();
      }
    }, { threshold: 0.06 });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return <div ref={ref} className={cn(arrived && "reveal-arrival", className)}
    style={{ animationDelay: `${delay}ms` }}>{children}</div>;
}

export function AnimatedCounter({ value, duration = 900, suffix = "", prefix = "" }: {
  value: number;
  duration?: number;
  suffix?: string;
  prefix?: string;
}) {
  const [display, setDisplay] = useState(value);
  useEffect(() => {
    const target = Number.isFinite(value) ? value : 0;
    if (target === 0 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const frame = requestAnimationFrame(() => setDisplay(target));
      return () => cancelAnimationFrame(frame);
    }
    let frame = 0;
    const start = performance.now();
    const step = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      setDisplay(progress === 1 ? target : Math.round(target * (1 - Math.pow(2, -10 * progress))));
      if (progress < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [value, duration]);
  return <span>{prefix}{display.toLocaleString("fr-MA")}{suffix}</span>;
}

"use client";

import { useEffect, useRef, useState } from "react";

type AnimatedCountProps = {
  value: number;
  suffix?: string;
  className?: string;
};

export function AnimatedCount({ value, suffix = "", className }: AnimatedCountProps) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const [count, setCount] = useState(0);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;

        let frame = 0;
        const totalFrames = 42;
        const start = performance.now();

        function tick(now: number) {
          const elapsed = now - start;
          frame = Math.min(totalFrames, Math.floor(elapsed / 24));
          const progress = 1 - Math.pow(1 - frame / totalFrames, 3);
          setCount(Math.round(value * progress));

          if (frame < totalFrames) requestAnimationFrame(tick);
        }

        requestAnimationFrame(tick);
        observer.disconnect();
      },
      { threshold: 0.35 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [value]);

  return (
    <span ref={ref} className={className}>
      {count.toLocaleString("en-PK")}
      {suffix}
    </span>
  );
}

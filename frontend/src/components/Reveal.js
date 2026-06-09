import React, { useEffect, useRef, useState } from "react";
import "./Reveal.css";

/**
 * Reveals its children with a fade/slide-up the first time they scroll into
 * view. Uses IntersectionObserver, so it's cheap and runs off the main thread.
 *
 * Props:
 *   as     - element/tag to render (default "div")
 *   delay  - ms delay before the reveal animation starts
 */
export default function Reveal({ as: Tag = "div", delay = 0, className = "", children, ...rest }) {
  const ref = useRef(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          obs.disconnect();
        }
      },
      { threshold: 0.15, rootMargin: "0px 0px -8% 0px" }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <Tag
      ref={ref}
      className={`reveal ${shown ? "is-shown" : ""} ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
      {...rest}
    >
      {children}
    </Tag>
  );
}

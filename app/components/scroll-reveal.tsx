"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

export function ScrollReveal() {
  const pathname = usePathname();

  useEffect(() => {
    const root = document.documentElement;
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const elements = Array.from(
      document.querySelectorAll<HTMLElement>("[data-aos]")
    );

    if (reducedMotion || elements.length === 0) {
      elements.forEach((el) => el.classList.add("aos-animate"));
      return;
    }

    const revealAboveViewport = () => {
      const limit = window.innerHeight * 0.96;
      elements.forEach((el) => {
        if (el.classList.contains("aos-animate")) return;
        if (el.getBoundingClientRect().top <= limit) {
          el.classList.add("aos-animate");
        }
      });
    };

    // Reveal elements already in or above the viewport before enabling CSS hiding
    elements.forEach((el) => {
      const delay = el.getAttribute("data-aos-delay");
      if (delay) {
        el.style.transitionDelay = `${delay}ms`;
      }
    });
    revealAboveViewport();

    root.classList.add("aos-ready");

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (
            entry.isIntersecting ||
            entry.boundingClientRect.top <= window.innerHeight * 0.96
          ) {
            const target = entry.target as HTMLElement;
            target.classList.add("aos-animate");
            observer.unobserve(target);
          }
        });
      },
      {
        threshold: 0.05,
        rootMargin: "0px 0px -30px 0px",
      }
    );

    elements.forEach((el) => {
      if (!el.classList.contains("aos-animate")) {
        observer.observe(el);
      }
    });

    window.addEventListener("hashchange", revealAboveViewport);

    return () => {
      observer.disconnect();
      window.removeEventListener("hashchange", revealAboveViewport);
    };
  }, [pathname]);

  return null;
}

export default ScrollReveal;

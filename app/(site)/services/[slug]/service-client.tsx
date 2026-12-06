"use client";

import React, { useEffect, useRef } from "react";
import { CtaButton } from "@/components/cta-button";

interface ServiceData {
  slug: string;
  name: string;
  category: string;
  tagline: string;
  image: string;
  revealText: string;
  highlightWords: string[];
}

export default function ServiceDetailClient({ service }: { service: ServiceData }) {
  const paragraphRef = useRef<HTMLParagraphElement | null>(null);
  const imageContainerRef = useRef<HTMLDivElement | null>(null);
  const imageRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    const paragraph = paragraphRef.current;
    if (!paragraph) return;

    const words = paragraph.querySelectorAll<HTMLSpanElement>("span.reveal-word");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduced) {
      words.forEach((word) => {
        word.style.opacity = "1";
      });
      return;
    }

    let isVisible = false;
    let rafId = 0;

    const update = () => {
      if (!paragraph || !isVisible) return;
      const rect = paragraph.getBoundingClientRect();
      const height = window.innerHeight;
      const maxScroll = Math.max(0, document.documentElement.scrollHeight - height);
      const atBottom = window.scrollY >= maxScroll - 16;

      let progress: number;
      if (maxScroll < 80 || (atBottom && rect.top < height * 0.85)) {
        progress = 1;
      } else {
        const startY = height * 0.9;
        const endY = height * 0.3;
        const totalDist = startY - endY + rect.height;
        const currentDist = startY - rect.top;
        progress = Math.max(0, Math.min(1, currentDist / totalDist));
      }
      const total = words.length;

      words.forEach((word, index) => {
        const wordProgress = Math.max(0, Math.min(1, progress * total - index));
        const opacity = 0.2 + wordProgress * 0.8;
        word.style.opacity = opacity.toFixed(3);
      });
    };

    const loop = () => {
      if (isVisible) update();
      rafId = requestAnimationFrame(loop);
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
        if (isVisible) update();
      },
      { rootMargin: "250px 0px 250px 0px" }
    );

    observer.observe(paragraph);
    rafId = requestAnimationFrame(loop);

    const onScrollOrResize = () => {
      if (isVisible) update();
    };

    window.addEventListener("scroll", onScrollOrResize, { passive: true });
    window.addEventListener("resize", onScrollOrResize, { passive: true });

    return () => {
      observer.disconnect();
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScrollOrResize);
      window.removeEventListener("resize", onScrollOrResize);
    };
  }, [service.slug]);

  useEffect(() => {
    const container = imageContainerRef.current;
    const img = imageRef.current;
    if (!container || !img) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    let isVisible = false;
    let rafId = 0;

    const updateParallax = () => {
      if (!container || !img || !isVisible) return;
      const rect = container.getBoundingClientRect();
      const windowHeight = window.innerHeight;
      const progress = (windowHeight - rect.top) / (windowHeight + rect.height);
      const clamped = Math.max(0, Math.min(1, progress));
      const translateY = (clamped - 0.5) * 80;
      img.style.transform = `translate3d(0, ${translateY.toFixed(2)}px, 0) scale(1.08)`;
    };

    const loop = () => {
      if (isVisible) updateParallax();
      rafId = requestAnimationFrame(loop);
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
        if (isVisible) updateParallax();
      },
      { rootMargin: "200px 0px 200px 0px" }
    );

    observer.observe(container);
    rafId = requestAnimationFrame(loop);

    return () => {
      observer.disconnect();
      cancelAnimationFrame(rafId);
    };
  }, [service.slug]);

  const isGreenWord = (word: string) => {
    const clean = word.toLowerCase().replace(/[^a-z0-9]/g, "");
    return service.highlightWords.some(
      (hw) => hw.toLowerCase().replace(/[^a-z0-9]/g, "") === clean
    );
  };

  const words = service.revealText.trim().split(/\s+/);

  return (
    <main className="w-full bg-white text-black min-h-screen pt-20 sm:pt-24 lg:pt-26 pb-14 sm:pb-20">
      <div className="container mx-auto px-3 sm:px-6 lg:px-10">
        {/* Page Header: Subheading & Heading on Left, Tagline on Right */}
        <div className="mb-8 lg:mb-12 flex flex-col justify-between gap-4 md:flex-row md:items-end text-center sm:text-left">
          <div className="text-center sm:text-left">
            <p className="text-xs font-medium uppercase tracking-[0.22em] text-[#059669]">
              {service.category}
            </p>
            <h1 className="mt-2 text-3xl sm:text-5xl lg:text-6xl font-light capitalize tracking-tight text-black">
              {service.name}
            </h1>
          </div>

          <p className="hidden md:block max-w-md text-xs sm:text-sm font-normal text-black/60 leading-relaxed md:text-right">
            {service.tagline}
          </p>
        </div>

        {/* Main Content: Overview Text on Left, Visual Image on Right */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="order-1 lg:col-span-6 flex flex-col items-start text-left">
            {/* <span className="inline-block text-xs font-medium uppercase tracking-[0.22em] text-[#059669] mb-3 sm:mb-4">
              Overview &amp; Philosophy
            </span> */}

            <p
              ref={paragraphRef}
              className="w-full text-lg sm:text-2xl lg:text-[28px] xl:text-[31px] font-normal leading-[1.45] tracking-tight text-neutral-900"
            >
              {words.map((word, index) => {
                const highlighted = isGreenWord(word);
                return (
                  <React.Fragment key={index}>
                    <span
                      className={`reveal-word inline-block transition-opacity duration-150 ease-out ${
                        highlighted
                          ? "text-[#059669] font-medium"
                          : "text-neutral-900"
                      }`}
                      style={{ opacity: 0.2 }}
                    >
                      {word}
                    </span>
                    {index < words.length - 1 && " "}
                  </React.Fragment>
                );
              })}
            </p>

            <div className="mt-7 sm:mt-9 flex flex-wrap items-center justify-start gap-3 sm:gap-4">
              <CtaButton href="/contact">Start a Project</CtaButton>

              <CtaButton href="/services" variant="secondary">
                View All Services
              </CtaButton>
            </div>
          </div>

          <div className="order-2 lg:col-span-6">
            <div
              ref={imageContainerRef}
              className="relative aspect-[16/10] sm:aspect-[16/11] lg:aspect-[5/4] w-full overflow-hidden rounded-xl sm:rounded-2xl border border-black/10 bg-[#f4f4f5] shadow-lg"
            >
              <img
                ref={imageRef}
                src={service.image}
                alt={service.name}
                className="h-full w-full object-cover transition-transform duration-100 ease-out will-change-transform"
                style={{ transform: "scale(1.08)" }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-black/10 pointer-events-none" />
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

"use client";

import React, { useEffect, useRef, useState } from "react";
import { CtaButton } from "@/components/cta-button";

const stats = [
  {
    value: 15,
    suffix: "+",
    label: "Projects Completed",
    description:
      "Modern websites crafted with a focus on design, performance, and results.",
  },
  {
    value: 10,
    suffix: "+",
    label: " Clients Work Completed",
    description:
      "Building strong relationships through reliable service and quality work.",
  },
  {
    value: 1,
    suffix: "+",
    label: "Years of Experience",
    description:
      "Creating modern, reliable digital solutions tailored to real business goals.",
  },
  {
    value: 100,
    suffix: "%",
    label: "Commitment",
    description:
      "Focused on quality, attention to detail, and delivering the best possible experience.",
  },
];

export function About() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const imageRef = useRef<HTMLDivElement | null>(null);
  const statsRef = useRef<HTMLDivElement | null>(null);
  const animatedRef = useRef(false);
  const [counts, setCounts] = useState(stats.map(() => 0));

  useEffect(() => {
    let ticking = false;

    const handleScroll = () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          if (!sectionRef.current || !imageRef.current) {
            ticking = false;
            return;
          }

          const rect = sectionRef.current.getBoundingClientRect();
          const windowHeight = window.innerHeight;

          if (rect.top < windowHeight && rect.bottom > 0) {
            const progress =
              (windowHeight - rect.top) / (windowHeight + rect.height);
            const translateY = (progress - 0.5) * -70;
            imageRef.current.style.transform = `translate3d(0, ${translateY.toFixed(
              2
            )}px, 0)`;
          }

          ticking = false;
        });
        ticking = true;
      }
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
    };
  }, []);

  useEffect(() => {
    const section = statsRef.current;
    if (!section) return;

    let frameId = 0;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || animatedRef.current) return;
        animatedRef.current = true;

        const startTime = performance.now();
        const duration = 1600;

        const animate = (currentTime: number) => {
          const progress = Math.min((currentTime - startTime) / duration, 1);
          const easedProgress = 1 - Math.pow(1 - progress, 4);

          setCounts(
            stats.map((stat) => Math.round(stat.value * easedProgress))
          );

          if (progress < 1) {
            frameId = requestAnimationFrame(animate);
          }
        };

        frameId = requestAnimationFrame(animate);
        observer.disconnect();
      },
      { threshold: 0.2 }
    );

    observer.observe(section);

    return () => {
      observer.disconnect();
      cancelAnimationFrame(frameId);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="about"
      className="w-full bg-white pt-10 sm:pt-20 lg:pt-28 pb-0 sm:pb-20 lg:pb-24 text-black overflow-hidden"
    >
      <div className="container mx-auto px-3 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div
            data-aos="fade-up"
            className="order-1 lg:order-1 sm:col-span-6 flex flex-col"
          >
            <div className="text-center sm:text-left">
              <p className="text-xs font-medium uppercase tracking-[0.22em] text-[#059669]">
                About Us
              </p>

              <h2 className="mt-2 text-[32px] sm:text-4xl lg:text-6xl font-light tracking-tight text-black leading-[1.15]">
                Digital Experiences.
                <br />
                <span className="text-[#059669]">
                  Built to Make an Impact.
                </span>
              </h2>
            </div>

           

            <div className="hidden sm:block mt-4 sm:mt-6 space-y-3 sm:space-y-4 text-sm sm:text-base font-normal leading-relaxed text-black/65 max-w-2xl text-left">
              <p>
                We build modern, high-performance websites that combine thoughtful
                design with powerful technology. From bespoke business websites to
                custom web applications, we engineer digital solutions that elevate
                your brand and captivate your audience.
              </p>
              <p>
                Every detail is purposeful — blending minimalist aesthetics with
                lightning-fast load speeds, intuitive user journeys, and robust search
                engine optimization so your business builds trust, commands authority,
                and scales effortlessly online.
              </p>
            </div>

            <div className="hidden sm:flex mt-6 sm:mt-8 items-center justify-start">
              <CtaButton href="#">More About Us</CtaButton>
            </div>
          </div>

          <div
            data-aos="fade-up"
            data-aos-delay="100"
            className="order-1 lg:order-2 sm:col-span-6 items-center justify-center relative"
          >
            <div
              ref={imageRef}
              className="w-full max-w-3xl flex items-center justify-center transition-transform duration-75 ease-out will-change-transform"
            >
              <img
                src="/img/abt.png"
                alt="Digital Experiences - ZYWEBS"
                className="w-full h-auto object-contain lg:max-h-[520px] select-none pointer-events-none drop-shadow-[0_20px_40px_rgba(5,150,105,0.1)]"
                loading="lazy"
              />
            </div>
          </div>
        </div>

        <div
          ref={statsRef}
          className="mt-8 sm:mt-16 lg:mt-20 grid grid-cols-3 sm:grid-cols-4 gap-2.5 sm:gap-4 lg:gap-6"
        >
          {stats.map((stat, index) => {
            const isCommitment = stat.label === "Commitment";
            return (
              <div
                key={stat.label}
                data-aos="fade-up"
                data-aos-delay={String(index * 70)}
                className={`rounded-md sm:rounded-2xl border border-black/10 bg-black/[0.02] p-3 sm:p-5 lg:p-6 transition-all duration-300 hover:border-[#059669]/40 hover:bg-[#059669]/[0.02] flex flex-col justify-between ${
                  isCommitment ? "hidden sm:flex" : "flex"
                }`}
              >
                <div className="text-xl sm:text-3xl lg:text-4xl font-normal text-black/85">
                  {counts[index]}
                  {stat.suffix}
                </div>

                <div className="mt-1 sm:mt-2 text-[9px] sm:text-xs font-medium uppercase tracking-wider text-[#059669]">
                  {stat.label}
                </div>

                <p className="mt-2 text-xs font-normal leading-5 text-black/55 hidden sm:block">
                  {stat.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default About;
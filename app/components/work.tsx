import React from "react";
import { WORKS } from "@/lib/site-content";
import { CtaButton } from "@/components/cta-button";

export function Work() {
  return (
    <section
      id="work"
      className="w-full pt-12 sm:pt-16 lg:pt-22 pb-12 sm:pb-16 lg:pb-22 bg-white text-black overflow-hidden"
    >
      <div className="container mx-auto px-3 sm:px-6 lg:px-10">
        <div className="mb-8 lg:mb-14 flex flex-col justify-between gap-6 md:flex-row md:items-end text-center sm:text-left">
          <div className="text-center sm:text-left">
            <p className="text-xs font-medium uppercase tracking-[0.22em] text-[#059669]">
              Our Portfolio
            </p>
            <h2 className="mt-2 text-4xl sm:text-5xl lg:text-6xl font-light capitalize tracking-tight text-black">
              Latest Works
            </h2>
          </div>

          <p className="hidden md:block max-w-md text-xs sm:text-sm font-normal text-black/60 leading-relaxed md:text-right">
            Featured client websites and custom web applications engineered across Wayanad and Ernakulam.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 lg:gap-10">
          {WORKS.map((item) => (
            <article key={item.slug} className="group flex flex-col h-full">
              <a
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="relative aspect-[16/10] w-full overflow-hidden rounded-xl sm:rounded-2xl bg-[#f4f4f5] border border-black/10 block cursor-pointer shadow-sm"
              >
                <img
                  src={item.image}
                  alt={`${item.title} — ${item.location}`}
                  className="h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
                />
              </a>

              <div className="mt-4 flex flex-col gap-2.5">
                <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                  {item.tags.map((tag) => (
                    <span
                      key={tag}
                      className="text-[11px] font-normal text-black/65 border border-black/15 bg-black/[0.02] px-2.5 py-0.5 rounded-md"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                <div className="flex items-center justify-between gap-3">
                  <h3 className="text-[19px] sm:text-xl lg:text-2xl font-normal text-black tracking-tight truncate group-hover:text-[#059669] transition-colors min-w-0 pr-1">
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {item.title}
                    </a>
                  </h3>

                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="shrink-0 text-xs sm:text-sm font-medium text-black underline underline-offset-4 decoration-[#059669] hover:text-[#059669] transition-colors"
                  >
                    Visit site
                  </a>
                </div>

                <p className="text-xs sm:text-sm text-black/60 leading-relaxed">
                  {item.summary}
                </p>
              </div>
            </article>
          ))}
        </div>

        <div className="mt-10 lg:mt-12 flex justify-center">
          <CtaButton href="/works" variant="secondary">
            View All Works
          </CtaButton>
        </div>
      </div>
    </section>
  );
}

export default Work;

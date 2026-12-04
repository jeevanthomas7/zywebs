import type { Metadata } from "next";
import { WORKS } from "@/lib/site-content";
import { CtaButton } from "@/components/cta-button";

export const metadata: Metadata = {
  title: "Our Works — Resort & College Web Projects",
  description:
    "Explore ZYWEBS recent web development works including Parudeesa Plantation Pool Villa in Wayanad and the DOT-IN AI Music college project for Ernakulam students.",
  keywords: [
    "ZYWEBS Works",
    "ZYWEBS Portfolio",
    "Parudeesa Wayanad Website",
    "DOT-IN College Project Ernakulam",
    "Wayanad Resort Web Design",
    "Kerala Web Development Portfolio",
  ],
  alternates: {
    canonical: "/works",
  },
  openGraph: {
    type: "website",
    url: "https://zywebs.online/works",
    title: "Our Works | ZYWEBS",
    description:
      "Featured client and student web projects crafted by ZYWEBS across Wayanad and Ernakulam, Kerala.",
    images: [
      {
        url: "/work/parudeesa.png",
        alt: "Parudeesa Plantation Pool Villa website by ZYWEBS",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Our Works | ZYWEBS",
    description:
      "Featured client and student web projects crafted by ZYWEBS across Kerala.",
    images: ["/work/parudeesa.png"],
  },
};

const worksJsonLd = {
  "@context": "https://schema.org",
  "@type": "CollectionPage",
  name: "ZYWEBS Portfolio Works",
  url: "https://zywebs.online/works",
  description:
    "Selected web development projects crafted by ZYWEBS including Parudeesa Plantation Pool Villa (Wayanad) and DOT-IN (Ernakulam College Project).",
  mainEntity: {
    "@type": "ItemList",
    itemListElement: WORKS.map((work, index) => ({
      "@type": "ListItem",
      position: index + 1,
      item: {
        "@type": "CreativeWork",
        name: work.title,
        description: work.summary,
        url: work.url,
        image: `https://zywebs.online${work.image}`,
        creator: { "@id": "https://zywebs.online/#organization" },
      },
    })),
  },
};

export default function WorksPage() {
  return (
    <main className="w-full bg-white text-black min-h-screen pt-20 sm:pt-24 lg:pt-26 pb-14 sm:pb-20">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(worksJsonLd) }}
      />

      <div className="container mx-auto px-3 sm:px-6 lg:px-10">
        {/* Page Header */}
        <div className="mb-8 lg:mb-12 flex flex-col justify-between gap-4 md:flex-row md:items-end text-center sm:text-left">
          <div className="text-center sm:text-left">
            <p className="text-xs font-medium uppercase tracking-[0.22em] text-[#059669]">
              Our Portfolio
            </p>
            <h1 className="mt-2 text-3xl sm:text-5xl lg:text-6xl font-light capitalize tracking-tight text-black">
              Selected Client Works
            </h1>
          </div>

          <p className="hidden md:block max-w-md text-xs sm:text-sm font-normal text-black/60 leading-relaxed md:text-right">
            From hospitality experiences in Wayanad to custom student web
            applications in Ernakulam, explore our featured live builds.
          </p>
        </div>

        {/* 2-Column Works Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 lg:gap-10">
          {WORKS.map((work) => (
            <article
              key={work.slug}
              className="group flex flex-col rounded-2xl border border-black/10 bg-[#fafafa] overflow-hidden shadow-sm hover:border-[#059669]/40 transition-all duration-300"
            >
              <a
                href={work.url}
                target="_blank"
                rel="noopener noreferrer"
                className="relative aspect-[16/10] w-full overflow-hidden bg-neutral-100 border-b border-black/10 block"
              >
                <img
                  src={work.image}
                  alt={`${work.title} — ${work.location}`}
                  className="h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
                />
              </a>

              <div className="p-5 sm:p-7 flex-1 flex flex-col justify-between gap-5">
                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-3">
                    {work.tags.map((tag) => (
                      <span
                        key={tag}
                        className="text-[11px] font-medium text-[#059669] border border-[#059669]/25 bg-[#059669]/8 px-2.5 py-0.5 rounded-md"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  <h2 className="text-xl sm:text-2xl font-normal text-neutral-900 tracking-tight group-hover:text-[#059669] transition-colors">
                    <a
                      href={work.url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {work.title}
                    </a>
                  </h2>

                  <p className="mt-1 text-xs font-medium text-neutral-500">
                    {work.client} · {work.location}
                  </p>

                  <p className="mt-3 text-xs sm:text-sm text-neutral-600 leading-relaxed">
                    {work.summary}
                  </p>
                </div>

                <div className="pt-4 border-t border-black/8 flex items-center justify-between gap-3">
                  <span className="text-[11px] font-mono text-neutral-400 truncate">
                    {work.url.replace(/^https?:\/\//, "").replace(/\/$/, "")}
                  </span>
                  <a
                    href={work.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="shrink-0 inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-neutral-900 underline underline-offset-4 decoration-[#059669] hover:text-[#059669] transition-colors"
                  >
                    Visit Live Site →
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* Bottom CTA */}
        <div className="mt-14 sm:mt-20 rounded-2xl border border-black/10 bg-[#f4f7f5] p-7 sm:p-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#059669]">
              Start Your Build
            </p>
            <h2 className="mt-1.5 text-2xl sm:text-3xl font-light text-neutral-900">
              Have a business website or project in mind?
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <CtaButton href="/contact">Contact Us</CtaButton>
            <CtaButton href="/themes" variant="secondary">
              Browse Themes
            </CtaButton>
          </div>
        </div>
      </div>
    </main>
  );
}

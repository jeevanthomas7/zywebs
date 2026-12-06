import type { Metadata } from "next";
import { THEMES } from "@/lib/site-content";
import { CtaButton } from "@/components/cta-button";

export const metadata: Metadata = {
  title: "Website Themes — Ready-to-Launch Industry Templates",
  description:
    "Browse ready-to-customize Next.js website themes by ZYWEBS for multi-category stores, hardware shops, salons, travel agencies, CCTV security, dental clinics, and tattoo studios.",
  keywords: [
    "ZYWEBS Themes",
    "Ready-made Website Themes Kerala",
    "Salon Website Theme",
    "Dental Clinic Website Theme",
    "Tours and Travels Website Theme",
    "CCTV Website Theme",
    "Hardware Store Website Theme",
    "Tattoo Studio Website Theme",
    "Arcadia Castle Theme",
  ],
  alternates: {
    canonical: "/themes",
  },
  openGraph: {
    type: "website",
    url: "https://zywebs.online/themes",
    title: "Website Themes | ZYWEBS",
    description:
      "Pre-engineered, mobile-fast website themes tailored for local businesses and brands.",
    images: [
      {
        url: "/themes/arcadia(multicategory).png",
        alt: "ZYWEBS Ready-Made Website Themes",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Website Themes | ZYWEBS",
    description:
      "Pre-engineered, mobile-fast website themes tailored for local businesses and brands.",
    images: ["/themes/arcadia(multicategory).png"],
  },
};

const themesJsonLd = {
  "@context": "https://schema.org",
  "@type": "CollectionPage",
  name: "ZYWEBS Ready-to-Launch Website Themes",
  url: "https://zywebs.online/themes",
  description:
    "Curated collection of industry-specific website themes built with Next.js by ZYWEBS.",
  mainEntity: {
    "@type": "ItemList",
    itemListElement: THEMES.map((theme, index) => ({
      "@type": "ListItem",
      position: index + 1,
      item: {
        "@type": "WebSite",
        name: theme.title,
        description: theme.description,
        url: theme.previewUrl,
        image: `https://zywebs.online${theme.image}`,
      },
    })),
  },
};

export default function ThemesPage() {
  return (
    <main className="w-full bg-white text-black min-h-screen pt-20 sm:pt-24 lg:pt-26 pb-14 sm:pb-20">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(themesJsonLd) }}
      />

      <div className="container mx-auto px-3 sm:px-6 lg:px-10">
        {/* Page Header */}
        <div className="mb-8 lg:mb-12 flex flex-col justify-between gap-4 md:flex-row md:items-end text-center sm:text-left">
          <div className="text-center sm:text-left">
            <p className="text-xs font-medium uppercase tracking-[0.22em] text-[#059669]">
              Website Themes
            </p>
            <h1 className="mt-2 text-3xl sm:text-5xl lg:text-6xl font-light capitalize tracking-tight text-black">
              Ready-to-Launch Themes
            </h1>
          </div>

          <p className="hidden md:block max-w-md text-xs sm:text-sm font-normal text-black/60 leading-relaxed md:text-right">
            Preview our live industry mockups below. Pick any theme and
            we&apos;ll customize the branding, content, domain, and SEO for your
            business.
          </p>
        </div>

        {/* 2-Column Themes Mockup Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 lg:gap-10">
          {THEMES.map((theme) => (
            <article
              key={theme.slug}
              className="group flex flex-col rounded-2xl border border-black/10 bg-[#fafafa] overflow-hidden shadow-sm hover:border-[#059669]/45 transition-all duration-300"
            >
              {/* Browser Mockup Frame */}
              <div className="bg-neutral-900/5 p-1 sm:p-2 border-b border-black/8">
                <div className="rounded-xl overflow-hidden border border-black/10 bg-white shadow-sm">
                  <div className="flex items-center justify-between gap-2 px-3 py-2 bg-neutral-100 border-b border-black/8">
                    <div className="flex items-center gap-1.5">
                      <span className="h-2 w-2 rounded-full bg-neutral-300" />
                      <span className="h-2 w-2 rounded-full bg-neutral-300" />
                      <span className="h-2 w-2 rounded-full bg-neutral-300" />
                    </div>
                    <span className="text-[10px] font-mono text-neutral-500 truncate max-w-[200px]">
                      {theme.previewUrl.replace(/^https?:\/\//, "").replace(/\/$/, "")}
                    </span>
                    <span className="text-[10px] font-medium text-[#059669]">
                      Live
                    </span>
                  </div>

                  <a
                    href={theme.previewUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="relative aspect-[14/8] w-full overflow-hidden bg-neutral-100 block"
                  >
                    <img
                      src={theme.image}
                      alt={`${theme.title} mockup preview`}
                      loading="lazy"
                      className="h-full w-full object-contain object-top transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                  </a>
                </div>
              </div>

              {/* Card Details */}
              <div className="p-5 sm:p-7 flex-1 flex flex-col justify-between gap-5">
                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-3">
                    <span className="text-[11px] font-medium text-[#059669] border border-[#059669]/25 bg-[#059669]/8 px-2.5 py-0.5 rounded-md">
                      {theme.category}
                    </span>
                    {theme.highlights.map((tag) => (
                      <span
                        key={tag}
                        className="text-[11px] text-black/60 border border-black/12 bg-white px-2.5 py-0.5 rounded-md"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  <h2 className="text-xl sm:text-2xl font-normal text-neutral-900 tracking-tight group-hover:text-[#059669] transition-colors">
                    <a
                      href={theme.previewUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {theme.title}
                    </a>
                  </h2>

                  <p className="mt-2.5 text-xs sm:text-sm text-neutral-600 leading-relaxed">
                    {theme.description}
                  </p>
                </div>

                <div className="pt-4 border-t border-black/8 flex flex-wrap items-center justify-between gap-3">
                  <a
                    href={theme.previewUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-neutral-900 underline underline-offset-4 decoration-[#059669] hover:text-[#059669] transition-colors"
                  >
                    Live Preview →
                  </a>

                  <CtaButton
                    href={`/contact?theme=${encodeURIComponent(theme.title)}`}
                    size="sm"
                  >
                    Use This Theme
                  </CtaButton>
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* Bottom Custom Build CTA */}
        <div className="mt-14 sm:mt-20 rounded-2xl border border-black/10 bg-[#f4f7f5] p-7 sm:p-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#059669]">
              Need Custom Design?
            </p>
            <h2 className="mt-1.5 text-2xl sm:text-3xl font-light text-neutral-900">
              Want a bespoke design built from scratch?
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <CtaButton href="/contact">Get Custom Quote</CtaButton>
            <CtaButton href="/works" variant="secondary">
              View Works
            </CtaButton>
          </div>
        </div>
      </div>
    </main>
  );
}

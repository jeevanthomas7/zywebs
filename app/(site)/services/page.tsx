import type { Metadata } from "next";
import Link from "next/link";
import { CtaButton } from "@/components/cta-button";

const SERVICES_LIST = [
  {
    slug: "web-development",
    category: "Custom Web Solutions",
    name: "Web Development",
    description:
      "We build fast, responsive websites and scalable web applications using Next.js and modern technologies to deliver exceptional digital experiences.",
    image: "/img/web.png",
    highlights: ["Next.js & React", "Full-Stack APIs", "Scalable Architecture"],
  },
  {
    slug: "web-design",
    category: "Experience Design",
    name: "Web Design & UI/UX",
    description:
      "We craft clean, intuitive interfaces that combine premium aesthetics with seamless user experiences, bringing your brand vision to life.",
    image: "/img/ui.png",
    highlights: ["Custom UI Systems", "Responsive Design", "Conversion Focused"],
  },
  {
    slug: "ecommerce",
    category: "Digital Commerce",
    name: "E-Commerce Solutions",
    description:
      "We develop seamless online shopping experiences with elegant storefronts, intuitive navigation, and streamlined checkout journeys.",
    image: "/img/ecom.png",
    highlights: ["Custom Storefronts", "Smooth Checkout", "Mobile Commerce"],
  },
  {
    slug: "performance-seo",
    category: "Search & Speed Optimization",
    name: "Performance & SEO Optimization",
    description:
      "We optimize website speed, technical SEO, accessibility, and Core Web Vitals to create faster experiences and improve Google visibility.",
    image: "/img/seo.png",
    highlights: ["Core Web Vitals", "Technical SEO", "Schema Markup"],
  },
];

export const metadata: Metadata = {
  title: "Services — Web Development, UI/UX, E-Commerce & SEO",
  description:
    "Explore ZYWEBS web design and development services in Kerala: custom Next.js websites, UI/UX design, e-commerce storefronts, and technical SEO optimization.",
  keywords: [
    "ZYWEBS Services",
    "Web Development Kerala",
    "UI UX Design Thrissur",
    "Ecommerce Website Development",
    "SEO Optimization Kerala",
    "Next.js Development Studio",
  ],
  alternates: {
    canonical: "/services",
  },
  openGraph: {
    type: "website",
    url: "https://zywebs.online/services",
    title: "Services | ZYWEBS",
    description:
      "Custom web development, UI/UX design, e-commerce platforms, and SEO optimization by ZYWEBS.",
    images: [
      {
        url: "/img/web.png",
        alt: "ZYWEBS Web Development Services",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Services | ZYWEBS",
    description:
      "Custom web development, UI/UX design, e-commerce platforms, and SEO optimization by ZYWEBS.",
    images: ["/img/web.png"],
  },
};

const servicesJsonLd = {
  "@context": "https://schema.org",
  "@type": "CollectionPage",
  name: "ZYWEBS Services",
  url: "https://zywebs.online/services",
  description:
    "Web development, UI/UX design, e-commerce solutions, and technical SEO services offered by ZYWEBS.",
  mainEntity: {
    "@type": "ItemList",
    itemListElement: SERVICES_LIST.map((service, index) => ({
      "@type": "ListItem",
      position: index + 1,
      item: {
        "@type": "Service",
        name: service.name,
        description: service.description,
        url: `https://zywebs.online/services/${service.slug}`,
        provider: { "@id": "https://zywebs.online/#organization" },
      },
    })),
  },
};

export default function ServicesPage() {
  return (
    <main className="w-full bg-white text-black min-h-screen pt-20 sm:pt-24 lg:pt-26 pb-14 sm:pb-20">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(servicesJsonLd) }}
      />

      <div className="container mx-auto px-3 sm:px-6 lg:px-10">
        {/* Page Header */}
        <div className="mb-8 lg:mb-12 flex flex-col justify-between gap-4 md:flex-row md:items-end text-center sm:text-left">
          <div className="text-center sm:text-left">
            <p className="text-xs font-medium uppercase tracking-[0.22em] text-[#059669]">
              Our Services
            </p>
            <h1 className="mt-2 text-3xl sm:text-5xl lg:text-6xl font-light capitalize tracking-tight text-black">
              Services We Provide
            </h1>
          </div>

          <p className="hidden md:block max-w-md text-xs sm:text-sm font-normal text-black/60 leading-relaxed md:text-right">
            From first impression to final conversion, we create digital
            experiences that make your business effortless to trust and built to
            scale.
          </p>
        </div>

        {/* 2-Column Services Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 lg:gap-10">
          {SERVICES_LIST.map((service) => (
            <article
              key={service.slug}
              className="group flex flex-col rounded-2xl border border-black/10 bg-[#fafafa] overflow-hidden shadow-sm hover:border-[#059669]/45 transition-all duration-300"
            >
              <Link
                href={`/services/${service.slug}`}
                className="relative aspect-[16/10] w-full overflow-hidden bg-neutral-100 border-b border-black/10 block"
              >
                <img
                  src={service.image}
                  alt={service.name}
                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />
              </Link>

              <div className="p-5 sm:p-7 flex-1 flex flex-col justify-between gap-5">
                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-3">
                    <span className="text-[11px] font-medium text-[#059669] border border-[#059669]/25 bg-[#059669]/8 px-2.5 py-0.5 rounded-md">
                      {service.category}
                    </span>
                    {service.highlights.map((tag) => (
                      <span
                        key={tag}
                        className="text-[11px] text-black/60 border border-black/12 bg-white px-2.5 py-0.5 rounded-md"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  <h2 className="text-xl sm:text-2xl font-normal text-neutral-900 tracking-tight group-hover:text-[#059669] transition-colors">
                    <Link href={`/services/${service.slug}`}>
                      {service.name}
                    </Link>
                  </h2>

                  <p className="mt-2.5 text-xs sm:text-sm text-neutral-600 leading-relaxed">
                    {service.description}
                  </p>
                </div>

                <div className="pt-4 border-t border-black/8 flex items-center justify-between gap-3">
                  <Link
                    href={`/services/${service.slug}`}
                    className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-neutral-900 underline underline-offset-4 decoration-[#059669] hover:text-[#059669] transition-colors"
                  >
                    Explore Service →
                  </Link>

                  <CtaButton href="/contact" size="sm">
                    Get Quote
                  </CtaButton>
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* Bottom CTA */}
        <div className="mt-12 sm:mt-16 rounded-2xl border border-black/10 bg-[#f4f7f5] p-7 sm:p-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#059669]">
              Ready to Launch
            </p>
            <h2 className="mt-1.5 text-2xl sm:text-3xl font-light text-neutral-900">
              Not sure which service fits your project?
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

import type { Metadata } from "next";
import { Suspense } from "react";
import ContactClient from "./contact-client";

export const metadata: Metadata = {
  title: "Contact Us — Start Your Web Project",
  description:
    "Contact ZYWEBS Web Design & Development Studio in Thrissur, Kerala via WhatsApp, phone, email, or our project inquiry form.",
  keywords: [
    "Contact ZYWEBS",
    "Web Design Quote Kerala",
    "Hire Web Developer Thrissur",
    "ZYWEBS WhatsApp",
    "Custom Website Inquiry",
  ],
  alternates: {
    canonical: "/contact",
  },
  openGraph: {
    type: "website",
    url: "https://zywebs.online/contact",
    title: "Contact Us | ZYWEBS",
    description:
      "Get in touch with ZYWEBS to launch your custom website, e-commerce store, or ready-made theme.",
    images: [
      {
        url: "/logo/DP.png",
        width: 1254,
        height: 1254,
        alt: "Contact ZYWEBS Studio",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Contact Us | ZYWEBS",
    description:
      "Get in touch with ZYWEBS to launch your custom website or ready-made theme.",
    images: ["/logo/DP.png"],
  },
};

const contactJsonLd = {
  "@context": "https://schema.org",
  "@type": "ContactPage",
  name: "Contact ZYWEBS",
  url: "https://zywebs.online/contact",
  description:
    "Reach out to ZYWEBS Web Design & Development Studio for custom websites, web apps, themes, and SEO optimization.",
  mainEntity: {
    "@id": "https://zywebs.online/#organization",
  },
};

export default function ContactPage() {
  return (
    <main className="w-full bg-white text-black min-h-screen pt-20 sm:pt-24 lg:pt-26 pb-14 sm:pb-20">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(contactJsonLd) }}
      />

      <div className="container mx-auto px-3 sm:px-6 lg:px-10">
        <div className="mb-8 lg:mb-12 flex flex-col justify-between gap-4 md:flex-row md:items-end text-center sm:text-left">
          <div className="text-center sm:text-left">
            <p className="text-xs font-medium uppercase tracking-[0.22em] text-[#059669]">
              Get In Touch
            </p>
            <h1 className="mt-2 text-3xl sm:text-5xl lg:text-6xl font-light capitalize tracking-tight text-black">
              Let&apos;s Build Together
            </h1>
          </div>

          <p className="hidden md:block max-w-md text-xs sm:text-sm font-normal text-black/60 leading-relaxed md:text-right">
            Tell us about your business or preferred theme, and we&apos;ll get
            back to you with a clear plan and timeline.
          </p>
        </div>

        <Suspense
          fallback={
            <div className="rounded-2xl border border-neutral-200 bg-neutral-50 h-[520px] flex items-center justify-center text-xs text-neutral-500">
              Loading contact form...
            </div>
          }
        >
          <ContactClient />
        </Suspense>
      </div>
    </main>
  );
}

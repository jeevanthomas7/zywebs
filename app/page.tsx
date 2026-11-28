import type { Metadata } from "next";
import { Hero } from "@/components/hero";
import { About } from "@/components/about";
import { Services } from "@/components/services";
import { Work } from "@/components/work";
import { WhatYouGet } from "@/components/what-you-get";
import { Faq } from "@/components/faq";
import { Testimonials } from "@/components/testimonials";

export const metadata: Metadata = {
  title: "ZYWEBS — Web Design & Development Studio | ZY Webs",
  description:
    "ZYWEBS (ZY Web / ZY Webs) crafts high-performing websites, custom web applications, e-commerce platforms, and SEO-optimized digital experiences built to convert.",
  alternates: {
    canonical: "/",
  },
};

export default function Home() {
  return (
    <main className="w-full">
      <Hero />
      <About />
      <Services />
      <Work />
      <WhatYouGet />
      <Faq />
      <Testimonials />
    </main>
  );
}
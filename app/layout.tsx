import type { Metadata } from "next";
import { Roboto } from "next/font/google";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { FloatingContact } from "@/components/floating-contact";
import { ContactModal } from "@/components/contact-modal";
import { SmoothScroll } from "@/components/smooth-scroll";
import { ScrollReveal } from "@/components/scroll-reveal";
import "lenis/dist/lenis.css";
import "./globals.css";

const roboto = Roboto({
  subsets: ["latin"],
  weight: ["300", "400", "500", "700"],
  variable: "--font-roboto",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://zywebs.online"),
  applicationName: "ZYWEBS",
  category: "Web Design & Development",
  referrer: "origin-when-cross-origin",
  title: {
    default: "ZYWEBS — Web Design & Development Studio | ZY Webs",
    template: "%s | ZYWEBS",
  },
  description:
    "ZYWEBS (also searched as ZY Web and ZY Webs) is a modern web design and development studio in Kerala, India crafting fast Next.js websites, custom web apps, e-commerce stores, and SEO-driven digital experiences.",
  keywords: [
    "ZYWEBS",
    "zywebs",
    "zy web",
    "zy webs",
    "ZY Web",
    "ZY Webs",
    "ZYWEBS Studio",
    "zywebs studio",
    "zywebs online",
    "zywebs.online",
    "Web Development",
    "Web Design",
    "UI/UX Design",
    "Next.js Development",
    "React Web Development",
    "Ecommerce Website",
    "SEO Optimization",
    "Web Development Studio",
    "Custom Websites",
    "Performance Optimization",
    "Web Design Kerala",
    "Web Development Thrissur",
  ],
  authors: [{ name: "ZYWEBS", url: "https://zywebs.online" }],
  creator: "ZYWEBS",
  publisher: "ZYWEBS",
  alternates: {
    canonical: "/",
  },
  icons: {
    icon: [{ url: "/logo/icon.png", type: "image/png" }],
    apple: [{ url: "/logo/DP.png", type: "image/png" }],
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://zywebs.online",
    siteName: "ZYWEBS",
    title: "ZYWEBS — Web Design & Development Studio | ZY Webs",
    description:
      "ZYWEBS (ZY Web / ZY Webs) builds high-performance custom websites, bespoke e-commerce stores, and intuitive UI/UX experiences engineered to convert.",
    images: [
      {
        url: "/logo/DP.png",
        width: 1254,
        height: 1254,
        alt: "ZYWEBS Web Design & Development Studio",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "ZYWEBS — Web Design & Development Studio | ZY Webs",
    description:
      "ZYWEBS (ZY Web / ZY Webs) builds high-performance custom websites, bespoke e-commerce platforms, and intuitive UI/UX experiences engineered to convert.",
    images: ["/logo/DP.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": "https://zywebs.online/#website",
      url: "https://zywebs.online",
      name: "ZYWEBS",
      alternateName: ["ZY Web", "ZY Webs", "ZYWEBS Studio", "zywebs.online"],
      inLanguage: "en-US",
      publisher: {
        "@id": "https://zywebs.online/#organization",
      },
    },
    {
      "@type": ["ProfessionalService", "Organization"],
      "@id": "https://zywebs.online/#organization",
      name: "ZYWEBS",
      alternateName: ["ZY Web", "ZY Webs", "ZYWEBS Studio", "zywebs.online"],
      url: "https://zywebs.online",
      logo: "https://zywebs.online/logo/DP.png",
      image: "https://zywebs.online/logo/DP.png",
      description:
        "ZYWEBS (ZY Web / ZY Webs) builds modern websites, custom web applications, e-commerce platforms, and SEO-optimized digital experiences.",
      telephone: "+919495547850",
      email: "zywebsstudio@gmail.com",
      address: {
        "@type": "PostalAddress",
        addressLocality: "Thrissur",
        addressRegion: "Kerala",
        addressCountry: "IN",
      },
      areaServed: "Worldwide",
      serviceType: [
        "Web Development",
        "Web Design & UI/UX",
        "E-Commerce Solutions",
        "Performance & SEO Optimization",
      ],
      sameAs: [
        "https://www.instagram.com/zywebs.online",
        "https://wa.me/919495547850",
      ],
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <head>
        <link
          rel="stylesheet"
          href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css"
          integrity="sha512-DTOQO9RWCH3ppGqcWaEA1BIZOC6xxalwEsw9c2QQeAIftl+Vegovlnee1c9QX4TctnWMn13TZye+giMm8e2LwA=="
          crossOrigin="anonymous"
          referrerPolicy="no-referrer"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className={`${roboto.variable} font-sans antialiased bg-[#0c1412]`}>
        <SmoothScroll />
        <ScrollReveal />
        <Header />
        <div className="relative z-10 min-h-screen">
          {children}
        </div>
        <Footer />
        <FloatingContact />
        <ContactModal />
      </body>
    </html>
  );
}
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { FloatingContact } from "@/components/floating-contact";
import { ContactModal } from "@/components/contact-modal";
import { SmoothScroll } from "@/components/smooth-scroll";
import "lenis/dist/lenis.css";

export default function SiteLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="bg-[#0c1412]">
      <SmoothScroll />
      <Header />
      <div className="relative z-10 min-h-screen">{children}</div>
      <Footer />
      <FloatingContact />
      <ContactModal />
    </div>
  );
}

import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { FloatingContact } from "@/components/floating-contact";
import { SmoothScroll } from "@/components/smooth-scroll";
import { CursorDot } from "@/components/cursor-dot";
import "lenis/dist/lenis.css";

export default function SiteLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="bg-[#0c1412]">
      <SmoothScroll />
      <CursorDot />
      <Header />
      <div className="relative z-10 min-h-screen">{children}</div>
      <Footer />
      <FloatingContact />
    </div>
  );
}

"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CtaButton } from "@/components/cta-button";

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Services", href: "/services" },
  { label: "Works", href: "/works" },
  { label: "Themes", href: "/themes" },
  { label: "About Us", href: "/#about" },
];

export function Header() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const lastScrollY = useRef(0);

  useEffect(() => {
    let ticking = false;
    lastScrollY.current = Math.max(0, window.scrollY);

    const updateHeaderState = () => {
      const currentY = Math.max(0, window.scrollY);
      const prevY = lastScrollY.current;
      const delta = currentY - prevY;

      setIsScrolled(currentY > 20);

      if (currentY <= 20) {
        setIsVisible(true);
        lastScrollY.current = currentY;
      } else if (Math.abs(delta) >= 4) {
        if (delta > 0 && currentY > 64) {
          setIsVisible(false);
        } else if (delta < 0) {
          setIsVisible(true);
        }
        lastScrollY.current = currentY;
      }
    };

    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          updateHeaderState();
          ticking = false;
        });
        ticking = true;
      }
    };

    const initFrame = window.requestAnimationFrame(updateHeaderState);
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll, { passive: true });
    return () => {
      window.cancelAnimationFrame(initFrame);
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
    };
  }, []);

  const showHeader = isVisible || menuOpen;

  const isActiveLink = (href: string) => {
    if (href === "/") return pathname === "/";
    if (href.startsWith("/#")) return false;
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 w-full border-none transition-[transform,opacity,background-color,backdrop-filter,padding,box-shadow] duration-300 ease-out ${
        showHeader
          ? "translate-y-0 opacity-100 pointer-events-auto"
          : "-translate-y-full opacity-0 pointer-events-none"
      } ${
        isScrolled
          ? "bg-white/90 backdrop-blur-md shadow-[0_4px_30px_rgba(0,0,0,0.06)] py-3 sm:py-3"
          : "bg-transparent py-4.5 sm:py-4"
      }`}
    >
      <div className="w-full px-4 sm:px-6 lg:px-12 flex items-center justify-between">
        {/* Left: Logo */}
        <div className="flex items-center">
          <Link
            href="/"
            className="flex items-center gap-2 transition-opacity hover:opacity-90 py-0.5 cursor-pointer"
          >
            <img
              src="/logo/logoblack.png"
              alt="ZYWEBS"
              className="h-5.5 sm:h-6.5 w-auto object-contain transition-all duration-300"
            />
          </Link>
        </div>

        {/* Center: Desktop Navigation Menu */}
        <nav
          aria-label="Main navigation"
          className="hidden md:flex items-center gap-8 lg:gap-11 text-xs sm:text-[15px] font-normal text-neutral-800 tracking-wider"
        >
          {NAV_LINKS.map((item) => {
            const active = isActiveLink(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`transition-colors duration-200 hover:text-[#059669] ${
                  active ? "font-medium text-[#059669]" : ""
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Right: Contact Us Button */}
        <div className="hidden md:flex items-center">
          <CtaButton href="/contact" size="sm">
            Contact Us
          </CtaButton>
        </div>

        {/* Mobile Right: Menu Icon Button */}
        <div className="flex md:hidden items-center">
          <button
            type="button"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle mobile menu"
            className="inline-flex items-center justify-center p-1 text-neutral-800 transition-opacity hover:opacity-70 active:scale-95 cursor-pointer"
          >
            {menuOpen ? (
              <svg
                className="h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              >
                <path d="M6 18L18 6M6 6l12 12" />
              </svg>
            ) : (
              <svg
                className="h-3.5 w-5"
                viewBox="0 0 24 18"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
              >
                <line x1="2" y1="3" x2="22" y2="3" />
                <line x1="11" y1="9" x2="22" y2="9" />
                <line x1="2" y1="15" x2="22" y2="15" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Menu Container */}
      {menuOpen && (
        <div className="md:hidden w-full px-4 pt-3 pb-5">
          <div className="w-full rounded-2xl border border-black/10 bg-white/95 p-5 shadow-2xl backdrop-blur-2xl">
            <div className="flex flex-col gap-3.5 text-sm font-normal text-neutral-800">
              {NAV_LINKS.map((item) => {
                const active = isActiveLink(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMenuOpen(false)}
                    className={`py-1 transition-colors hover:text-[#059669] ${
                      active ? "text-[#059669] font-medium" : ""
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}

              <CtaButton
                href="/contact"
                onClick={() => setMenuOpen(false)}
                size="sm"
                fullWidth
                className="mt-2"
              >
                Contact Us
              </CtaButton>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

export default Header;

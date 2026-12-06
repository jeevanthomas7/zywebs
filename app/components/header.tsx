"use client";

import { useState, useEffect, useRef, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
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

const emptySubscribe = () => () => {};

export function Header() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const lastScrollY = useRef(0);

  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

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

  useEffect(() => {
    if (!menuOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  const showHeader = isVisible || menuOpen;

  const isActiveLink = (href: string) => {
    if (href === "/") return pathname === "/";
    if (href.startsWith("/#")) return false;
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const mobileDrawer = mounted
    ? createPortal(
        <div
          aria-hidden={!menuOpen}
          className={`fixed inset-0 z-[100] md:hidden transition-opacity duration-300 ${
            menuOpen
              ? "opacity-100 pointer-events-auto"
              : "opacity-0 pointer-events-none"
          }`}
        >
          {/* Backdrop */}
          <div
            onClick={() => setMenuOpen(false)}
            className="absolute inset-0 bg-black/45 backdrop-blur-xs"
          />

          {/* Left Slide-In Drawer */}
          <aside
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation menu"
            data-lenis-prevent
            className={`relative h-full w-[82vw] max-w-[320px] bg-white border-r border-black/10 shadow-2xl flex flex-col justify-between p-5 overflow-y-auto transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              menuOpen ? "translate-x-0" : "-translate-x-full"
            }`}
          >
            <div>
              {/* Drawer Header */}
              <div className="flex items-center justify-between pb-4 border-b border-black/10">
                <Link
                  href="/"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center"
                >
                  <img
                    src="/logo/logoblack.png"
                    alt="ZYWEBS"
                    className="h-5 w-auto object-contain"
                  />
                </Link>

                <button
                  type="button"
                  onClick={() => setMenuOpen(false)}
                  aria-label="Close mobile menu"
                  className="flex h-8 w-8 items-center justify-center rounded-[10px] border border-black/15 bg-black/[0.03] text-neutral-700 hover:border-[#059669]/45 hover:bg-[#059669]/[0.06] hover:text-[#059669] transition-colors cursor-pointer"
                >
                  <svg
                    className="h-4 w-4"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth="2.2"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              </div>

              {/* Navigation Links */}
              <nav
                aria-label="Mobile navigation"
                className="mt-5 flex flex-col gap-1.5"
              >
                {NAV_LINKS.map((item) => {
                  const active = isActiveLink(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMenuOpen(false)}
                      className={`flex items-center justify-between rounded-[10px] px-3.5 py-2.5 text-sm transition-colors ${
                        active
                          ? "bg-[#059669]/10 text-[#059669] font-medium"
                          : "text-neutral-800 hover:bg-black/[0.04] hover:text-[#059669]"
                      }`}
                    >
                      <span>{item.label}</span>
                      <svg
                        className="h-3.5 w-3.5 opacity-50"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M9 5l7 7-7 7"
                        />
                      </svg>
                    </Link>
                  );
                })}
              </nav>
            </div>

            {/* Drawer Bottom CTA */}
            <div className="pt-5 border-t border-black/10 space-y-3">
              <CtaButton
                href="/contact"
                onClick={() => setMenuOpen(false)}
                size="sm"
                fullWidth
              >
                Contact Us
              </CtaButton>
              <p className="text-center text-[11px] text-neutral-400">
                zywebsstudio@gmail.com · +91 94955 47850
              </p>
            </div>
          </aside>
        </div>,
        document.body
      )
    : null;

  return (
    <>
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

          {/* Mobile Right: Bordered Menu Button with Text + Icon */}
          <div className="flex md:hidden items-center">
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label={menuOpen ? "Close mobile menu" : "Open mobile menu"}
              aria-expanded={menuOpen}
              className="inline-flex h-8.5 items-center justify-center gap-2 rounded-[8px] border border-black/15 bg-white/85 backdrop-blur-sm px-3 text-xs font-medium text-neutral-900 shadow-[0_1px_4px_rgba(0,0,0,0.04)] transition-all duration-200 hover:border-[#059669]/45 hover:bg-[#059669]/[0.05] hover:text-[#059669] active:scale-[0.97] cursor-pointer"
            >
              <span>Menu</span>
              <svg
                className="h-3.5 w-3.5"
                viewBox="0 0 24 18"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
              >
                <line x1="2" y1="3" x2="22" y2="3" />
                <line x1="8" y1="9" x2="22" y2="9" />
                <line x1="2" y1="15" x2="22" y2="15" />
              </svg>
            </button>
          </div>
        </div>
      </header>

      {mobileDrawer}
    </>
  );
}

export default Header;

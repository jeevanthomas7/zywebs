"use client";

import React, { useState } from "react";
import { useSearchParams } from "next/navigation";
import { CtaButton } from "@/components/cta-button";

export default function ContactClient() {
  const searchParams = useSearchParams();
  const initialTheme = searchParams.get("theme") || "";

  const [submitted, setSubmitted] = useState(false);
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [service, setService] = useState(
    initialTheme ? "Ready-Made Theme Customization" : "Custom Business Website"
  );
  const [details, setDetails] = useState(
    initialTheme ? `Interested in theme: ${initialTheme}\n` : ""
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const message = `*New Project Inquiry - ZYWEBS*%0A%0A*Name:* ${encodeURIComponent(
      fullName
    )}%0A*Phone:* ${encodeURIComponent(phone)}%0A*Email:* ${encodeURIComponent(
      email || "N/A"
    )}%0A*Service:* ${encodeURIComponent(
      service
    )}%0A*Details:* ${encodeURIComponent(details || "N/A")}`;

    const waUrl = `https://wa.me/919495547850?text=${message}`;
    if (typeof window !== "undefined") {
      window.open(waUrl, "_blank");
    }

    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      setFullName("");
      setPhone("");
      setEmail("");
      setDetails("");
    }, 3000);
  };

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* 5 Contact Cards: 2-Column Grid on Mobile, Single 5-Card Row on Desktop */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
        {/* WhatsApp */}
        <a
          href="https://wa.me/919495547850"
          target="_blank"
          rel="noopener noreferrer"
          className="group rounded-xl sm:rounded-2xl border border-black/10 bg-[#fafafa] p-4 sm:p-5 transition-all duration-200 hover:border-[#25D366]/50 hover:bg-white shadow-sm flex flex-col justify-between gap-3"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#25D366] text-white shadow-xs transition-transform duration-200 group-hover:scale-105">
            <i className="fa-brands fa-whatsapp text-lg" />
          </span>
          <div className="min-w-0">
            <span className="block text-[10px] font-medium uppercase tracking-wider text-neutral-500">
              WhatsApp
            </span>
            <p className="mt-1 text-xs sm:text-sm font-medium text-neutral-900 group-hover:text-[#25D366] transition-colors truncate">
              +91 94955 47850
            </p>
          </div>
        </a>

        {/* Phone / Call */}
        <a
          href="tel:+919495547850"
          className="group rounded-xl sm:rounded-2xl border border-black/10 bg-[#fafafa] p-4 sm:p-5 transition-all duration-200 hover:border-[#2563EB]/50 hover:bg-white shadow-sm flex flex-col justify-between gap-3"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#2563EB] text-white shadow-xs transition-transform duration-200 group-hover:scale-105">
            <svg
              className="w-4 h-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="2.2"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 01-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z"
              />
            </svg>
          </span>
          <div className="min-w-0">
            <span className="block text-[10px] font-medium uppercase tracking-wider text-neutral-500">
              Phone
            </span>
            <p className="mt-1 text-xs sm:text-sm font-medium text-neutral-900 group-hover:text-[#2563EB] transition-colors truncate">
              +91 94955 47850
            </p>
          </div>
        </a>

        {/* Gmail */}
        <a
          href="mailto:zywebsstudio@gmail.com"
          target="_blank"
          rel="noopener noreferrer"
          className="group rounded-xl sm:rounded-2xl border border-black/10 bg-[#fafafa] p-4 sm:p-5 transition-all duration-200 hover:border-[#EA4335]/50 hover:bg-white shadow-sm flex flex-col justify-between gap-3"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white border border-black/10 shadow-xs transition-transform duration-200 group-hover:scale-105">
            <svg className="w-5 h-5" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M2 7.5V18a1.5 1.5 0 0 0 1.5 1.5H6V11l6 4.5L18 11v8.5h2.5A1.5 1.5 0 0 0 22 18V7.5L12 15 2 7.5z"
              />
              <path
                fill="#34A853"
                d="M18 11v8.5h2.5A1.5 1.5 0 0 0 22 18V7.5l-4 3.5z"
              />
              <path
                fill="#FBBC04"
                d="M18 11l4-3.5a1.5 1.5 0 0 0-2.4-1.2L12 12l6-1z"
                opacity="0"
              />
              <path
                fill="#EA4335"
                d="M22 7.5a1.5 1.5 0 0 0-2.4-1.2L12 12 4.4 6.3A1.5 1.5 0 0 0 2 7.5L12 15l10-7.5z"
              />
              <path
                fill="#FBBC05"
                d="M18 11l4-3.5a1.5 1.5 0 0 0-2.4-1.2L18 7.5V11z"
              />
              <path
                fill="#C5221F"
                d="M2 7.5L6 11V7.5L4.4 6.3A1.5 1.5 0 0 0 2 7.5z"
              />
            </svg>
          </span>
          <div className="min-w-0">
            <span className="block text-[10px] font-medium uppercase tracking-wider text-neutral-500">
              Email
            </span>
            <p className="mt-1 text-xs sm:text-sm font-medium text-neutral-900 group-hover:text-[#EA4335] transition-colors truncate">
              zywebsstudio@gmail.com
            </p>
          </div>
        </a>

        {/* Instagram */}
        <a
          href="https://www.instagram.com/zywebs.online"
          target="_blank"
          rel="noopener noreferrer"
          className="group rounded-xl sm:rounded-2xl border border-black/10 bg-[#fafafa] p-4 sm:p-5 transition-all duration-200 hover:border-[#DD2A7B]/50 hover:bg-white shadow-sm flex flex-col justify-between gap-3"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-tr from-[#F58529] via-[#DD2A7B] to-[#8134AF] text-white shadow-xs transition-transform duration-200 group-hover:scale-105">
            <i className="fa-brands fa-instagram text-lg" />
          </span>
          <div className="min-w-0">
            <span className="block text-[10px] font-medium uppercase tracking-wider text-neutral-500">
              Instagram
            </span>
            <p className="mt-1 text-xs sm:text-sm font-medium text-neutral-900 group-hover:text-[#DD2A7B] transition-colors truncate">
              @zywebs.online
            </p>
          </div>
        </a>

        {/* Location (Google Maps) */}
        <a
          href="https://maps.google.com/?q=Thrissur,+Kerala,+India"
          target="_blank"
          rel="noopener noreferrer"
          className="col-span-2 lg:col-span-1 group rounded-xl sm:rounded-2xl border border-black/10 bg-[#fafafa] p-4 sm:p-5 transition-all duration-200 hover:border-[#EA4335]/50 hover:bg-white shadow-sm flex flex-col justify-between gap-3"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white border border-black/10 shadow-xs transition-transform duration-200 group-hover:scale-105">
            <svg className="w-5 h-5" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#EA4335"
                d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"
              />
              <circle cx="12" cy="9" r="2.6" fill="#FFFFFF" />
            </svg>
          </span>
          <div className="min-w-0">
            <span className="block text-[10px] font-medium uppercase tracking-wider text-neutral-500">
              Location
            </span>
            <p className="mt-1 text-xs sm:text-sm font-medium text-neutral-900 group-hover:text-[#EA4335] transition-colors truncate">
              Thrissur, Kerala, India
            </p>
          </div>
        </a>
      </div>

      {/* Separate Light Form Card Below */}
      <div className="rounded-2xl border border-black/10 bg-[#fafafa] p-5 sm:p-8 lg:p-10 shadow-sm">
        {submitted ? (
          <div className="flex flex-col items-center justify-center py-14 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-xl bg-[#059669]/10 text-[#059669] text-3xl">
              ✓
            </div>
            <h2 className="mt-4 text-2xl font-normal text-neutral-900">
              Inquiry Sent!
            </h2>
            <p className="mt-2 text-sm text-neutral-600 max-w-sm">
              WhatsApp chat has opened. Our team will review your project and get
              back to you immediately.
            </p>
          </div>
        ) : (
          <div>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-5 border-b border-black/8">
              <div>
                <span className="text-xs font-medium uppercase tracking-[0.2em] text-[#059669]">
                  Project Inquiry
                </span>
                <h2 className="mt-1 text-2xl sm:text-3xl font-light tracking-tight text-neutral-950">
                  Start Your Project
                </h2>
              </div>
              <p className="hidden md:block text-xs text-neutral-500">
                Available for projects across Kerala &amp; worldwide
              </p>
            </div>

            <form
              onSubmit={handleSubmit}
              className="mt-6 flex flex-col gap-4 sm:gap-5"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
                <div>
                  <label className="block text-[11px] font-medium uppercase tracking-wider text-neutral-700 mb-1.5">
                    Full Name *
                  </label>
                  <input
                    required
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="John Doe"
                    className="w-full rounded-lg border border-neutral-200 bg-white px-4 py-2.5 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-[#059669] focus:ring-1 focus:ring-[#059669] focus:outline-none transition-all"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-medium uppercase tracking-wider text-neutral-700 mb-1.5">
                    Phone / WhatsApp *
                  </label>
                  <input
                    required
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full rounded-lg border border-neutral-200 bg-white px-4 py-2.5 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-[#059669] focus:ring-1 focus:ring-[#059669] focus:outline-none transition-all"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-medium uppercase tracking-wider text-neutral-700 mb-1.5">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="john@example.com"
                    className="w-full rounded-lg border border-neutral-200 bg-white px-4 py-2.5 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-[#059669] focus:ring-1 focus:ring-[#059669] focus:outline-none transition-all"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-medium uppercase tracking-wider text-neutral-700 mb-1.5">
                    Service Required
                  </label>
                  <select
                    value={service}
                    onChange={(e) => setService(e.target.value)}
                    className="w-full rounded-lg border border-neutral-200 bg-white px-4 py-2.5 text-sm text-neutral-900 focus:border-[#059669] focus:ring-1 focus:ring-[#059669] focus:outline-none transition-all cursor-pointer"
                  >
                    <option value="Custom Business Website">
                      Custom Business Website
                    </option>
                    <option value="Ready-Made Theme Customization">
                      Ready-Made Theme Customization
                    </option>
                    <option value="E-Commerce Store">E-Commerce Store</option>
                    <option value="Full-Stack Web Application">
                      Full-Stack Web Application
                    </option>
                    <option value="UI/UX & Redesign">
                      UI/UX &amp; Redesign
                    </option>
                    <option value="Speed & SEO Optimization">
                      Speed &amp; SEO Optimization
                    </option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-medium uppercase tracking-wider text-neutral-700 mb-1.5">
                  Project Details &amp; Goals
                </label>
                <textarea
                  rows={4}
                  value={details}
                  onChange={(e) => setDetails(e.target.value)}
                  placeholder="Describe your business, preferred theme, required features, or target timeline..."
                  className="w-full rounded-lg border border-neutral-200 bg-white px-4 py-2.5 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-[#059669] focus:ring-1 focus:ring-[#059669] focus:outline-none transition-all resize-none"
                />
              </div>

              <div className="pt-1 flex justify-end">
                <CtaButton type="submit">Submit Inquiry</CtaButton>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}

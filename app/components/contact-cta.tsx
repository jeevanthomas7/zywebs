"use client";

import React, { useEffect, useRef } from "react";
import { CtaButton } from "@/components/cta-button";

export function ContactCta() {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.playbackRate = 0.4;
    }
  }, []);

  const openModal = () => {
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("open-contact-modal"));
    }
  };

  return (
    <section
      className="relative min-h-[500px] sm:min-h-[600px] lg:h-[90vh] flex items-center justify-center overflow-hidden select-none  py-16"
      style={{ clipPath: "inset(0)" }}
    >
      <video
        ref={videoRef}
        autoPlay
        loop
        muted
        playsInline
        onLoadedMetadata={(e) => {
          e.currentTarget.playbackRate = 0.4;
        }}
        className="fixed inset-0 w-full h-full object-cover -z-10 pointer-events-none"
      >
        <source src="/video/cta.mp4" type="video/mp4" />
      </video>

      <div className="absolute inset-0 bg-white/40 backdrop-blur-[2px] -z-10" />

      <div className="container mx-auto px-3 sm:px-6 lg:px-10 relative z-10 max-w-4xl text-center">
        <h2 className="text-3xl sm:text-5xl lg:text-6xl font-normal text-slate-900 tracking-widest leading-[1.15] mb-6">
          Unlock Your Digital
          <br />
          Potential Today<span className="text-[#059669]">.</span>
        </h2>

        <p className="text-xs sm:text-sm md:text-base text-slate-700 font-light leading-relaxed max-w-xl mx-auto mb-8 sm:mb-10">
          Design thinking and deep user insights drive us to build simple, high quality
          products by starting from the customer and working backward.
        </p>

        <div className="flex flex-row flex-wrap items-center justify-center gap-3 sm:gap-4">
          <CtaButton onClick={openModal}>Get a Quote</CtaButton>

          <CtaButton onClick={openModal} variant="secondary">
            Let&apos;s Talk
          </CtaButton>
        </div>
      </div>
    </section>
  );
}

export default ContactCta;

"use client";

import React, { useState } from "react";
import { AiChatbot } from "@/components/ai-chatbot";

export function FloatingContact() {
  const [chatOpen, setChatOpen] = useState(false);

  const phoneNumber = "+919495547850";
  const whatsappMessage = encodeURIComponent(
    "Hi ZYWEBS, I'd like to get in touch about a web design/development project."
  );

  return (
    <aside
      aria-label="Quick contact and AI assistant"
      className="fixed bottom-4 right-3 sm:bottom-6 sm:right-6 z-50 flex flex-col items-end gap-2.5 pointer-events-auto"
    >
      <AiChatbot
        isOpen={chatOpen}
        onToggle={() => setChatOpen((prev) => !prev)}
        onClose={() => setChatOpen(false)}
      />

      {!chatOpen && (
        <div className="group relative flex items-center justify-end">
          <span className="pointer-events-none absolute right-16 hidden whitespace-nowrap rounded-lg bg-neutral-900/95 px-3 py-1.5 text-xs font-medium text-white shadow-xl backdrop-blur-sm border border-white/10 transition-all duration-200 group-hover:opacity-100 group-hover:translate-x-0 opacity-0 translate-x-2 md:block">
            Chat on WhatsApp
          </span>

          <a
            href={`https://wa.me/${phoneNumber.replace("+", "")}?text=${whatsappMessage}`}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Chat with ZYWEBS on WhatsApp"
            className="relative flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-lg bg-[#25D366] text-white transition-transform duration-200 hover:scale-105 active:scale-95"
          >
            <i
              className="fa-brands fa-whatsapp text-xl sm:text-2xl leading-none"
              aria-hidden="true"
            />
          </a>
        </div>
      )}
    </aside>
  );
}

"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
}

function renderInlineFormatting(text: string): React.ReactNode[] {
  const tokenRegex =
    /(\*\*[^*]+\*\*|https?:\/\/[^\s)]+|\/(?:services(?:\/[a-z-]+)?|themes|works|contact)\b)/g;

  const nodes: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }

    const token = match[0];
    const key = `${match.index}-${token}`;

    if (token.startsWith("**") && token.endsWith("**")) {
      nodes.push(
        <strong key={key} className="font-semibold text-neutral-950">
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith("http://") || token.startsWith("https://")) {
      const cleanUrl = token.replace(/[.,!?]+$/, "");
      const trailing = token.slice(cleanUrl.length);
      nodes.push(
        <a
          key={key}
          href={cleanUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium text-[#059669] underline underline-offset-2 hover:text-[#047857] break-all"
        >
          {cleanUrl.replace(/^https?:\/\//, "").replace(/\/$/, "")}
        </a>
      );
      if (trailing) nodes.push(trailing);
    } else {
      nodes.push(
        <Link
          key={key}
          href={token}
          className="font-medium text-[#059669] underline underline-offset-2 hover:text-[#047857]"
        >
          {token}
        </Link>
      );
    }

    lastIndex = tokenRegex.lastIndex;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }

  return nodes;
}

export function AiChatbot({
  isOpen,
  onToggle,
  onClose,
}: {
  isOpen: boolean;
  onToggle: () => void;
  onClose: () => void;
}) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const listRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const msgCounterRef = useRef(1);
  const chatSessionRef = useRef(0);

  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => inputRef.current?.focus(), 60);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  useEffect(() => {
    if (isOpen && !loading) {
      inputRef.current?.focus();
    }
  }, [isOpen, loading, messages.length]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages, loading, isOpen]);

  const sendMessage = async (textToSend?: string) => {
    const trimmed = (textToSend ?? input).trim();
    if (!trimmed || loading) return;

    const userMsg: Message = {
      id: `user-${msgCounterRef.current++}`,
      role: "user",
      content: trimmed,
    };

    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    if (!textToSend) setInput("");
    setLoading(true);
    requestAnimationFrame(() => inputRef.current?.focus());

    const sessionId = chatSessionRef.current;

    try {
      const payloadMessages = nextMessages.map((m) => ({
        role: m.role,
        content: m.content,
      }));

      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: payloadMessages, stream: true }),
      });

      const contentType = res.headers.get("content-type") ?? "";
      if (res.ok && res.body && !contentType.includes("application/json")) {
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        const assistantId = `assistant-${msgCounterRef.current++}`;
        let created = false;

        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          if (chatSessionRef.current !== sessionId) {
            reader.cancel().catch(() => {});
            return;
          }

          const chunk = decoder.decode(value, { stream: true });
          if (!chunk) continue;

          if (!created) {
            created = true;
            setLoading(false);
            setMessages((prev) => [
              ...prev,
              { id: assistantId, role: "assistant", content: chunk },
            ]);
          } else {
            setMessages((prev) =>
              prev.map((m) =>
                m.id === assistantId ? { ...m, content: m.content + chunk } : m
              )
            );
          }
        }

        const tail = decoder.decode();
        if (tail && created && chatSessionRef.current === sessionId) {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantId ? { ...m, content: m.content + tail } : m
            )
          );
        }

        if (!created && chatSessionRef.current === sessionId) {
          setMessages((prev) => [
            ...prev,
            {
              id: assistantId,
              role: "assistant",
              content:
                "Sorry, I couldn't respond right now. You can reach us on WhatsApp (+91 94955 47850) or zywebsstudio@gmail.com.",
            },
          ]);
        }
      } else {
        const data = (await res.json()) as { reply?: string; error?: string };
        if (chatSessionRef.current !== sessionId) return;

        const replyText =
          res.ok && data.reply
            ? data.reply
            : data.error ||
              "Sorry, I couldn't respond right now. You can reach us on WhatsApp (+91 94955 47850) or zywebsstudio@gmail.com.";

        setMessages((prev) => [
          ...prev,
          {
            id: `assistant-${msgCounterRef.current++}`,
            role: "assistant",
            content: replyText,
          },
        ]);
      }
    } catch {
      if (chatSessionRef.current !== sessionId) return;
      setMessages((prev) => [
        ...prev,
        {
          id: `assistant-${msgCounterRef.current++}`,
          role: "assistant",
          content:
            "Connection hiccup — please try again, or reach us on WhatsApp (+91 94955 47850).",
        },
      ]);
    } finally {
      if (chatSessionRef.current === sessionId) {
        setLoading(false);
        requestAnimationFrame(() => inputRef.current?.focus());
      }
    }
  };

  const handleNewChat = () => {
    chatSessionRef.current += 1;
    setMessages([]);
    setInput("");
    setLoading(false);
    requestAnimationFrame(() => inputRef.current?.focus());
  };

  return (
    <div className="flex flex-col items-end">
      {/* Popup positioned directly above the AI icon with bottom-2 gap */}
      {isOpen && (
        <section
          aria-label="ZY AI Assistant"
          className="mb-2 w-[90vw] sm:w-[390px] h-[calc((100dvh-4rem)*0.9)] sm:h-[min(530px,calc(100dvh-6.5rem))] rounded-xl border border-black/[0.08] bg-[#f7f8f8] shadow-[0_18px_50px_rgba(0,0,0,0.14)] overflow-hidden flex flex-col animate-in fade-in slide-in-from-bottom-2 duration-200"
        >
          {/* Minimal Header: Left "ZY AI" text, Right "+" & "×" */}
          <div className="px-4 pt-3 pb-2 border-b border-black/[0.06] bg-white/70 backdrop-blur-sm flex items-center justify-between gap-2 shrink-0">
            <span className="text-xs font-semibold tracking-wide text-neutral-900">
              ZY AI
            </span>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleNewChat}
                title="New chat"
                aria-label="Start new chat"
                className="flex h-7 w-7 items-center justify-center rounded-lg bg-white border border-black/[0.08] text-neutral-700 hover:border-[#2563eb]/40 hover:text-[#2563eb] transition-colors cursor-pointer"
              >
                <svg
                  className="w-3.5 h-3.5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="2.2"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 4.5v15m7.5-7.5h-15"
                  />
                </svg>
              </button>

              <button
                type="button"
                onClick={onClose}
                title="Close chat"
                aria-label="Close chat"
                className="flex h-7 w-7 items-center justify-center rounded-lg bg-white border border-black/[0.08] text-neutral-700 hover:border-black/20 hover:text-neutral-950 transition-colors cursor-pointer"
              >
                <svg
                  className="w-3.5 h-3.5"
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
          </div>

          {/* Chat Body */}
          <div
            ref={listRef}
            data-lenis-prevent
            className="flex-1 min-h-0 overflow-y-auto px-3.5 sm:px-4 py-2 flex flex-col"
          >
            {messages.length === 0 ? (
              <div className="my-auto text-center px-3 select-none">
                <p className="text-xs sm:text-[13px] font-normal text-neutral-500">
                  Hi, I&apos;m ZY from ZYWEBS
                </p>
                <h2 className="mt-1.5 text-lg sm:text-[21px] font-normal tracking-tight text-neutral-900">
                  How can we help you?
                </h2>
              </div>
            ) : (
              <div className="space-y-3 py-2">
                {messages.map((msg) => {
                  const isUser = msg.role === "user";
                  return (
                    <div
                      key={msg.id}
                      className={`flex ${isUser ? "justify-end" : "justify-start"}`}
                    >
                      <div
                        className={`max-w-[85%] rounded-lg px-3 py-2 text-xs sm:text-[13px] leading-relaxed whitespace-pre-wrap break-words ${
                          isUser
                            ? "bg-[#059669] text-white rounded-br-xs"
                            : "bg-white text-neutral-800 border border-black/[0.07] shadow-[0_1px_6px_rgba(0,0,0,0.03)] rounded-bl-xs"
                        }`}
                      >
                        {isUser ? msg.content : renderInlineFormatting(msg.content)}
                      </div>
                    </div>
                  );
                })}

                {loading && (
                  <div className="flex justify-start">
                    <div className="rounded-lg rounded-bl-xs bg-white border border-black/[0.07] shadow-[0_1px_6px_rgba(0,0,0,0.03)] px-3.5 py-2.5 flex items-center gap-1.5">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#059669] animate-bounce [animation-delay:-0.3s]" />
                      <span className="h-1.5 w-1.5 rounded-full bg-[#059669] animate-bounce [animation-delay:-0.15s]" />
                      <span className="h-1.5 w-1.5 rounded-full bg-[#059669] animate-bounce" />
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Input Box + Send + Powered by ZYWEBS */}
          <div className="px-3.5 sm:px-4 pb-3 pt-2 shrink-0">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage();
              }}
              className="flex items-center gap-2 rounded-lg border border-black/[0.08] bg-white pl-3.5 pr-1.5 py-1.5 shadow-[0_4px_18px_rgba(0,0,0,0.05)] focus-within:border-[#059669]/45 transition-colors"
            >
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Type a message..."
                className="flex-1 min-w-0 bg-transparent text-xs sm:text-[13px] text-neutral-900 placeholder:text-neutral-400 focus:outline-none"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                aria-label="Send message"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-neutral-950 text-white transition-all hover:bg-[#059669] disabled:opacity-40 cursor-pointer"
              >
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
                    d="M4.5 10.5L12 3m0 0l7.5 7.5M12 3v18"
                  />
                </svg>
              </button>
            </form>

            <p className="mt-2 text-center text-[11px] font-normal text-neutral-400 select-none">
              Powered by ZYWEBS
            </p>
          </div>
        </section>
      )}

      {/* Blue Moving-Gradient Edge-Rounded AI Launcher Icon */}
      <div className="group relative flex items-center justify-end">
        {!isOpen && (
          <span className="pointer-events-none absolute right-16 hidden whitespace-nowrap rounded-lg bg-neutral-950 px-3 py-1.5 text-xs font-medium text-white shadow-xl border border-white/10 transition-all duration-200 group-hover:opacity-100 group-hover:translate-x-0 opacity-0 translate-x-2 md:block">
            Ask ZY AI
          </span>
        )}

        <button
          type="button"
          onClick={onToggle}
          aria-label={isOpen ? "Close ZY AI chat" : "Open ZY AI chat"}
          aria-expanded={isOpen}
          className="ai-launcher-gradient relative flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-lg text-white transition-transform duration-300 hover:scale-105 active:scale-95 cursor-pointer"
        >
          {isOpen ? (
            <svg
              className="w-4 h-4 sm:w-5 sm:h-5"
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
          ) : (
            <svg
              className="ai-sparkle-motion w-5 h-5 sm:w-5.5 sm:h-5.5"
              viewBox="0 0 24 24"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M12 2.5c.45 4.45 4.05 8.05 8.5 8.5-4.45.45-8.05 4.05-8.5 8.5-.45-4.45-4.05-8.05-8.5-8.5 4.45-.45 8.05-4.05 8.5-8.5z" />
            </svg>
          )}
        </button>
      </div>
    </div>
  );
}

export default AiChatbot;

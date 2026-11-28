import React from "react";
import Link from "next/link";

interface CtaButtonProps {
  children: React.ReactNode;
  variant?: "primary" | "secondary";
  size?: "sm" | "md";
  href?: string;
  onClick?: (e: React.MouseEvent) => void;
  type?: "button" | "submit";
  fullWidth?: boolean;
  className?: string;
}

function ArrowGlyph({ className = "" }: { className?: string }) {
  return (
    <svg
      className={`h-2.5 w-2.5 sm:h-3 sm:w-3 ${className}`}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth="1.9"
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M5.5 18.5L18.5 5.5m0 0H9m9.5 0V15"
      />
    </svg>
  );
}

/**
 * Unified compact CTA button with subtle rounded corners, integrated arrow badge, and smooth hover glide.
 */
export function CtaButton({
  children,
  variant = "primary",
  size = "md",
  href,
  onClick,
  type = "button",
  fullWidth = false,
  className = "",
}: CtaButtonProps) {
  const baseClasses =
    "group inline-flex items-center rounded-[10px] font-medium tracking-[0.01em] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.97] cursor-pointer select-none";

  const sizeClasses = fullWidth
    ? "h-10 lg:h-11 w-full justify-center px-5 gap-2.5 text-xs sm:text-[13px] lg:text-sm"
    : size === "sm"
      ? "h-8 sm:h-[34px] lg:h-[38px] pl-3.5 pr-1 sm:pl-4 sm:pr-[5px] lg:pl-4.5 lg:pr-1.5 gap-2 lg:gap-2.5 text-xs sm:text-[13px] lg:text-sm"
      : "h-9 sm:h-[38px] lg:h-11 pl-4 pr-1.5 sm:pl-4.5 sm:pr-1.5 lg:pl-5 lg:pr-2 gap-2.5 lg:gap-3 text-xs sm:text-[13px] lg:text-sm";

  const variantClasses =
    variant === "primary"
      ? "bg-[#059669] text-white border border-[#059669] shadow-[0_2px_10px_rgba(5,150,105,0.18)] hover:bg-[#047857] hover:border-[#047857] hover:shadow-[0_6px_18px_rgba(5,150,105,0.28)]"
      : "bg-white/85 backdrop-blur-sm text-neutral-900 border border-black/15 shadow-[0_1px_4px_rgba(0,0,0,0.04)] hover:border-[#059669]/45 hover:bg-[#059669]/[0.04] hover:text-[#059669]";

  const badgeSizeClasses =
    size === "sm"
      ? "h-5.5 w-5.5 sm:h-6 sm:w-6 lg:h-[26px] lg:w-[26px]"
      : "h-6 w-6 sm:h-[26px] sm:w-[26px] lg:h-7 lg:w-7";

  const badgeVariantClasses =
    variant === "primary"
      ? "bg-white/15 text-white group-hover:bg-white group-hover:text-[#059669]"
      : "bg-black/[0.05] text-neutral-700 group-hover:bg-[#059669] group-hover:text-white";

  const content = (
    <>
      <span>{children}</span>
      <span
        className={`relative flex shrink-0 items-center justify-center overflow-hidden rounded-[6px] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${badgeSizeClasses} ${badgeVariantClasses}`}
      >
        <ArrowGlyph className="transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-4 group-hover:-translate-y-4" />
        <ArrowGlyph className="absolute -translate-x-4 translate-y-4 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0 group-hover:translate-y-0" />
      </span>
    </>
  );

  const combinedClassName = `${baseClasses} ${sizeClasses} ${variantClasses} ${className}`.trim();

  if (href) {
    if (href.startsWith("/")) {
      return (
        <Link href={href} onClick={onClick} className={combinedClassName}>
          {content}
        </Link>
      );
    }
    return (
      <a href={href} onClick={onClick} className={combinedClassName}>
        {content}
      </a>
    );
  }

  return (
    <button type={type} onClick={onClick} className={combinedClassName}>
      {content}
    </button>
  );
}

export default CtaButton;

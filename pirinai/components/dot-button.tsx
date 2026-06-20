"use client";

import { useRef } from "react";

interface DotButtonProps {
  children: React.ReactNode;
  href?: string;
  onClick?: () => void;
  variant?: "primary" | "secondary";
  className?: string;
}

export function DotButton({
  children,
  href,
  onClick,
  variant = "primary",
  className = "",
}: DotButtonProps) {
  const buttonRef = useRef<HTMLDivElement>(null);

  const baseStyles = `
    relative overflow-hidden px-8 py-4 rounded-lg font-medium 
    transition-all duration-300 cursor-pointer
    before:absolute before:inset-0 before:opacity-20
    before:bg-[radial-gradient(circle_2px_at_center,currentColor_1px,transparent_1px)]
    before:bg-[length:8px_8px]
    before:transition-opacity before:duration-300
    hover:before:opacity-40
    after:absolute after:inset-0 after:opacity-0
    after:bg-[radial-gradient(circle_2px_at_center,currentColor_1px,transparent_1px)]
    after:bg-[length:8px_8px]
    after:animate-pulse
    hover:after:opacity-20
  `;

  const variantStyles = {
    primary: `
      bg-[#dc4646] text-white
      shadow-[0_0_20px_rgba(220,70,70,0.3)]
      hover:bg-[#e55555] 
      hover:shadow-[0_0_30px_rgba(220,70,70,0.5)]
      hover:scale-[1.02]
      active:scale-[0.98]
    `,
    secondary: `
      bg-transparent text-white/90
      border border-white/30
      hover:border-white/60
      hover:bg-white/5
      hover:scale-[1.02]
      active:scale-[0.98]
    `,
  };

  const content = (
    <div
      ref={buttonRef}
      className={`${baseStyles} ${variantStyles[variant]} ${className}`}
    >
      <span className="relative z-10">{children}</span>
    </div>
  );

  if (href) {
    return <a href={href}>{content}</a>;
  }

  return (
    <button onClick={onClick} type="button">
      {content}
    </button>
  );
}

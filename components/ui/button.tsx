import Link from "next/link";
import type { Route } from "next";
import type { ButtonHTMLAttributes, PropsWithChildren } from "react";
import { cn } from "@/utils/cn";

type ButtonProps = PropsWithChildren<
  ButtonHTMLAttributes<HTMLButtonElement> & {
    href?: Route<string>;
    variant?: "primary" | "secondary" | "ghost";
  }
>;

const buttonClasses = {
  primary: "bg-accent text-accent-foreground hover:bg-[#0b6858]",
  secondary: "bg-[#15212d] text-white hover:bg-[#101923]",
  ghost: "bg-white/70 text-foreground hover:bg-white"
};

export function Button({ children, className, href, variant = "primary", ...props }: ButtonProps) {
  const classes = cn(
    "inline-flex items-center justify-center rounded-2xl px-4 py-2.5 text-sm font-medium transition duration-200",
    "border border-transparent shadow-sm",
    buttonClasses[variant],
    className
  );

  if (href) {
    return (
      <Link className={classes} href={href}>
        {children}
      </Link>
    );
  }

  return (
    <button className={classes} {...props}>
      {children}
    </button>
  );
}

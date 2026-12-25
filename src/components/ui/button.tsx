import type { ComponentProps, ReactNode } from "react";
import { Link } from "@/i18n/navigation";
import { ChevronRightIcon } from "./icons";

export type ButtonVariant = "default" | "pill" | "cta-orange" | "cta-teal";

const base =
  "inline-flex items-center justify-center whitespace-nowrap transition-colors duration-(--duration-fast) hover:no-underline disabled:cursor-not-allowed disabled:opacity-60";

/** Class names per variant, measured on the reference (docs/DESIGN_SYSTEM.md section 5). */
export const buttonClasses: Record<ButtonVariant, string> = {
  default: "btn hover:border-text-muted hover:text-text",
  pill: "h-(--pill-height) rounded-pill border border-pill bg-surface p-(--pill-padding) text-base leading-(--lh-button) font-medium text-pill hover:text-hover",
  "cta-orange":
    "h-(--cta-height) gap-3.5 rounded-pill bg-(image:--gradient-cta-orange) p-(--cta-padding) text-cta font-medium text-surface hover:brightness-105",
  "cta-teal":
    "h-(--cta-height) gap-3.5 rounded-pill bg-(image:--gradient-cta-teal) p-(--cta-padding) text-cta font-medium text-surface hover:brightness-105",
};

function Content({ variant, children }: { variant: ButtonVariant; children: ReactNode }) {
  if (variant === "cta-orange" || variant === "cta-teal") {
    return (
      <>
        <span>{children}</span>
        <span className="inline-flex size-8 items-center justify-center">
          <ChevronRightIcon size={20} />
        </span>
      </>
    );
  }
  return <>{children}</>;
}

type ButtonProps = ComponentProps<"button"> & { variant?: ButtonVariant };

export function Button({ variant = "default", className = "", children, ...props }: ButtonProps) {
  return (
    <button type="button" className={`${base} ${buttonClasses[variant]} ${className}`} {...props}>
      <Content variant={variant}>{children}</Content>
    </button>
  );
}

type ButtonLinkProps = ComponentProps<typeof Link> & { variant?: ButtonVariant };

/** A link styled as a button (navigation, not an action). */
export function ButtonLink({
  variant = "default",
  className = "",
  children,
  ...props
}: ButtonLinkProps) {
  return (
    <Link className={`${base} ${buttonClasses[variant]} ${className}`} {...props}>
      <Content variant={variant}>{children}</Content>
    </Link>
  );
}

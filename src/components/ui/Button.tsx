import type { ComponentProps } from "react";

export type ButtonVariant = "primary" | "secondary";

const base =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-vit-md px-6 py-3 text-label transition-colors " +
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-focus disabled:cursor-not-allowed";

const variants: Record<ButtonVariant, string> = {
  primary:
    "bg-surface-primary text-content-on-primary enabled:hover:bg-surface-primary-hover " +
    "disabled:bg-surface-disabled disabled:text-content-disabled",
  secondary:
    "border-[1.5px] border-line-primary bg-surface-page text-content-brand enabled:hover:bg-surface-primary-subtle " +
    "disabled:border-line-default disabled:text-content-disabled",
};

/** Class string for button styling; also usable on links (<Link className={buttonStyles(...)}>). */
export function buttonStyles(variant: ButtonVariant = "primary", className?: string) {
  return [base, variants[variant], className].filter(Boolean).join(" ");
}

export type ButtonProps = ComponentProps<"button"> & { variant?: ButtonVariant };

export function Button({ variant = "primary", type = "button", className, ...props }: ButtonProps) {
  return <button type={type} className={buttonStyles(variant, className)} {...props} />;
}

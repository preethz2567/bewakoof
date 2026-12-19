import type { ButtonHTMLAttributes, ReactNode } from "react";

export type ButtonVariant = "primary" | "secondary" | "success" | "outline" | "ghost";
export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  loading?: boolean;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "bg-[#fdd835] text-[#000000] hover:bg-[#fbc02d] active:bg-[#fbc02d] border border-transparent",
  secondary:
    "bg-[#000000] text-[#ffffff] hover:bg-[#1a1a1a] border border-transparent",
  success:
    "bg-[#00c853] text-[#ffffff] hover:bg-[#00b248] border border-transparent",
  outline:
    "bg-white text-[#212121] border border-[#e0e0e0] hover:border-[#212121]",
  ghost:
    "bg-transparent text-[#212121] hover:bg-[#f5f5f5] border border-transparent",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "h-8 px-3 text-xs rounded-[0.375rem]",
  md: "h-10 px-4 text-sm rounded-[0.5rem]",
  lg: "h-12 px-6 text-sm rounded-[0.5rem] tracking-wide",
};

export function Button({
  variant = "primary",
  size = "md",
  fullWidth = false,
  leftIcon,
  rightIcon,
  loading = false,
  disabled,
  className = "",
  children,
  ...rest
}: ButtonProps) {
  const isDisabled = disabled || loading;

  return (
    <button
      disabled={isDisabled}
      className={[
        "inline-flex items-center justify-center gap-2 font-bold transition-colors duration-200 select-none",
        VARIANT_CLASSES[variant],
        SIZE_CLASSES[size],
        fullWidth ? "w-full" : "",
        isDisabled ? "cursor-not-allowed opacity-50" : "cursor-pointer",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      {...rest}
    >
      {loading ? (
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
      ) : (
        leftIcon
      )}
      <span>{children}</span>
      {!loading && rightIcon}
    </button>
  );
}

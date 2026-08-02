import { cn } from "@/lib/utils";

type LogoProps = {
  className?: string;
  /** `light` = paper mark for dark backgrounds; `dark` = ink for light backgrounds */
  variant?: "light" | "dark";
  showWordmark?: boolean;
  size?: "sm" | "md" | "lg";
};

const sizeStyles = {
  sm: {
    mark: "h-6 w-[14px]",
    word: "text-lg tracking-[0.32em]",
    gap: "gap-2.5",
  },
  md: {
    mark: "h-8 w-[18px]",
    word: "text-xl tracking-[0.32em] sm:text-2xl",
    gap: "gap-3",
  },
  lg: {
    mark: "h-12 w-[28px] sm:h-14 sm:w-[32px]",
    word: "text-4xl tracking-[0.36em] sm:text-5xl",
    gap: "gap-4 sm:gap-5",
  },
};

/** Selvedge mark — twin vertical bars suggesting denim selvedge / twin-needle stitch. */
function SelvedgeMark({
  color,
  className,
}: {
  color: string;
  className?: string;
}) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 18 40"
      className={cn("shrink-0", className)}
      aria-hidden
    >
      <rect x="0" y="0" width="6" height="40" fill={color} />
      <rect x="12" y="0" width="6" height="40" fill={color} />
    </svg>
  );
}

export function Logo({
  className,
  variant = "dark",
  showWordmark = true,
  size = "md",
}: LogoProps) {
  const ink = variant === "dark" ? "#111111" : "#ffffff";
  const styles = sizeStyles[size];

  return (
    <span
      className={cn("inline-flex items-center", styles.gap, className)}
      aria-label="RAIS"
      role="img"
    >
      <SelvedgeMark color={ink} className={styles.mark} />
      {showWordmark && (
        <span
          className={cn("font-display uppercase leading-none", styles.word)}
          style={{ color: ink }}
        >
          RAIS
        </span>
      )}
    </span>
  );
}

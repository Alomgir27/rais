import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap text-sm font-medium tracking-wide uppercase transition-colors disabled:pointer-events-none disabled:opacity-50 cursor-pointer [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        /** Dark fill on light backgrounds */
        default: "bg-ink text-paper hover:bg-ink-soft",
        outline:
          "border border-ink bg-transparent text-ink hover:bg-ink hover:text-paper",
        ghost: "bg-transparent text-ink hover:bg-bone",
        link: "bg-transparent text-ink underline-offset-4 hover:underline p-0 h-auto normal-case tracking-normal",
        destructive: "bg-error text-paper hover:opacity-90",
        /** Light fill on dark backgrounds (hero, dark bands) */
        inverse: "bg-paper !text-ink hover:bg-bone hover:!text-ink",
        /** Light outline on dark backgrounds (footer newsletter) */
        inverseOutline:
          "border border-paper bg-transparent !text-paper hover:bg-paper hover:!text-ink",
      },
      size: {
        default: "h-12 px-6",
        sm: "h-9 px-4 text-xs",
        lg: "h-14 px-8",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
  };

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size }), className)}
        ref={ref}
        {...props}
      />
    );
  },
);
Button.displayName = "Button";

export { Button, buttonVariants };

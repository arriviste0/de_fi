import * as React from "react";
import { cn } from "@/lib/utils";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "ghost" | "outline";
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(
          "border-2 border-black px-4 py-2 text-sm uppercase tracking-wide shadow-neo transition hover:-translate-y-0.5",
          variant === "primary" && "bg-neo-green text-ink",
          variant === "ghost" && "bg-transparent text-neo-white",
          variant === "outline" && "bg-neo-white text-ink",
          className
        )}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button };

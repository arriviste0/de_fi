import * as React from "react";
import { cn } from "@/lib/utils";

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, ...props }, ref) => (
    <input
      ref={ref}
      className={cn(
        "neo-input w-full focus:outline-none focus:ring-2 focus:ring-neo-yellow",
        className
      )}
      {...props}
    />
  )
);
Input.displayName = "Input";

export { Input };

import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap rounded-xl text-sm font-medium ring-offset-background transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default: "bg-[hsl(var(--sovereign-navy))] hover:bg-[hsl(var(--sovereign-navy)/0.9)] text-white border-0 shadow-lg shadow-blue-900/10 hover:shadow-blue-900/20",
        destructive: "bg-red-600 hover:bg-red-700 text-white border-0 shadow-lg shadow-red-500/10",
        outline: "border border-gray-200 bg-white hover:bg-gray-50 text-[hsl(var(--sovereign-navy))]",
        secondary: "bg-gray-100 hover:bg-gray-200 border border-gray-200 text-gray-900",
        ghost: "hover:bg-gray-100 text-gray-500 hover:text-[hsl(var(--sovereign-navy))]",
        link: "text-[hsl(var(--sovereign-navy))] underline-offset-4 hover:underline",
      },
      size: {
        default: "h-10 px-5 py-2",
        sm: "h-8 rounded-lg px-3 text-xs",
        lg: "h-12 rounded-xl px-8 text-base",
        icon: "h-10 w-10 rounded-xl",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button"
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    )
  }
)
Button.displayName = "Button"

export { Button, buttonVariants }
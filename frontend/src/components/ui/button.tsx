import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/utils/cn"
import { Slot } from "radix-ui"

const buttonVariants = cva(
  "inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-md text-sm font-semibold whitespace-nowrap transition-[background-color,color,border-color,transform] duration-200 outline-none focus-visible:ring-[3px] focus-visible:ring-champagne/70 active:translate-y-px disabled:pointer-events-none disabled:opacity-55 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-charcoal text-ivory hover:bg-[#2c3233]",
        ivory: "bg-ivory text-charcoal hover:bg-white",
        sage: "bg-[#56665a] text-white hover:bg-[#47554b]",
        champagne: "bg-champagne text-charcoal hover:bg-[#d4ba92]",
        outline: "border border-current/35 bg-transparent hover:border-current hover:bg-current/5",
        ghost: "hover:bg-current/8",
        link: "underline decoration-champagne decoration-2 underline-offset-8 hover:decoration-current",
      },
      size: {
        default: "h-10 px-5",
        sm: "h-8 px-3",
        lg: "h-12 px-7",
        icon: "size-12",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot.Root : "button"

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }

import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-medium ring-offset-background transition-all duration-500 ease-[cubic-bezier(0.25,0.1,0.25,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 uppercase tracking-wider",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary-power hover:shadow-ambient-red",
        destructive: "bg-destructive text-destructive-foreground hover:bg-destructive/90",
        outline: "border border-border bg-transparent text-foreground hover:bg-muted hover:border-border-glow backdrop-blur-sm",
        secondary: "bg-secondary text-secondary-foreground hover:bg-muted backdrop-blur-sm",
        ghost: "hover:bg-muted hover:text-foreground text-muted-foreground",
        link: "text-accent underline-offset-4 hover:underline",

        /* ======================================================
           PREMIUM GOLD GRADIENT CTA - Primary Action
           #FBCA03 → #B97D10 with soft glow aura
        ====================================================== */
        gold: [
          "bg-gradient-to-r from-warm-gold via-neural-gold to-crown-gold",
          "text-arc-black font-semibold",
          "shadow-[inset_0_1px_1px_rgba(255,255,255,0.25),0_4px_24px_hsl(47_98%_50%/0.25)]",
          "hover:shadow-[inset_0_1px_1px_rgba(255,255,255,0.35),0_8px_40px_hsl(47_98%_50%/0.4),0_0_80px_hsl(0_95%_34%/0.15)]",
          "hover:-translate-y-0.5",
        ].join(" "),

        /* Gold Outline - Secondary Gold Action */
        goldOutline: [
          "border border-neural-gold/40 bg-transparent",
          "text-neural-gold backdrop-blur-sm",
          "hover:bg-neural-gold/10 hover:border-neural-gold/60",
          "hover:shadow-[0_0_40px_hsl(47_98%_50%/0.2)]",
        ].join(" "),

        /* ======================================================
           HERO CTA - Premium Gold with Enhanced Glow
           Main call-to-action button with reactor energy
        ====================================================== */
        hero: [
          "bg-gradient-to-r from-warm-gold via-neural-gold to-warm-gold",
          "text-arc-black font-semibold",
          "shadow-[inset_0_1px_2px_rgba(255,255,255,0.3),0_8px_36px_hsl(47_98%_50%/0.3)]",
          "hover:shadow-[inset_0_1px_2px_rgba(255,255,255,0.4),0_12px_50px_hsl(47_98%_50%/0.5),0_0_100px_hsl(0_95%_34%/0.2)]",
          "hover:-translate-y-1",
        ].join(" "),

        /* Hero Outline - Secondary Hero Action */
        heroOutline: [
          "border border-foreground/20 bg-transparent",
          "text-foreground backdrop-blur-sm",
          "hover:border-foreground/40 hover:bg-foreground/5",
          "hover:shadow-[0_0_30px_rgba(255,255,255,0.05)]",
        ].join(" "),

        /* ======================================================
           POWER RED CTA - Secondary Action
           Deep Mars Red #4B0908 → #6A0C0B → #AA0505
        ====================================================== */
        power: [
          "bg-gradient-to-r from-core-red via-power-red to-signal-red",
          "text-primary-foreground font-semibold",
          "shadow-[inset_0_1px_1px_rgba(255,255,255,0.1),0_4px_24px_hsl(0_95%_34%/0.25)]",
          "hover:shadow-[inset_0_1px_1px_rgba(255,255,255,0.15),0_8px_40px_hsl(0_95%_34%/0.4)]",
          "hover:-translate-y-0.5",
        ].join(" "),

        /* Power Red Outline with Gold Accent */
        powerOutline: [
          "border border-power-red/50 bg-transparent",
          "text-signal-red backdrop-blur-sm",
          "hover:bg-power-red/10 hover:border-signal-red/70",
          "hover:shadow-[0_0_30px_hsl(0_95%_34%/0.2),0_0_60px_hsl(47_98%_50%/0.1)]",
        ].join(" "),

        /* ======================================================
           VISIONOS GLASS PREMIUM - Floating Panel Style
        ====================================================== */
        premium: [
          "bg-gradient-to-b from-[hsl(0_0%_14%/0.6)] to-[hsl(0_0%_8%/0.4)]",
          "border border-border-glow/30",
          "text-foreground backdrop-blur-xl",
          "shadow-[0_4px_24px_rgba(0,0,0,0.4),inset_0_1px_1px_hsl(45_10%_96%/0.05)]",
          "hover:border-neural-gold/30 hover:shadow-[0_4px_36px_rgba(0,0,0,0.5),0_0_50px_hsl(47_98%_50%/0.08)]",
        ].join(" "),

        /* Glass Card Button - VisionOS */
        glass: [
          "bg-gradient-to-b from-[hsl(0_0%_16%/0.5)] to-transparent",
          "border border-[hsl(0_0%_22%/0.4)]",
          "text-foreground backdrop-blur-lg",
          "shadow-[0_4px_20px_rgba(0,0,0,0.4)]",
          "hover:bg-[hsl(0_0%_18%/0.6)] hover:border-[hsl(0_0%_28%/0.5)]",
          "hover:shadow-[0_6px_30px_rgba(0,0,0,0.5)]",
        ].join(" "),

        /* ======================================================
           NEON VARIANT - Intense Cyberpunk Glow
        ====================================================== */
        neon: [
          "bg-transparent border-2 border-neural-gold",
          "text-neural-gold font-semibold",
          "shadow-[0_0_10px_hsl(47_98%_50%/0.4),0_0_20px_hsl(47_98%_50%/0.2),0_0_40px_hsl(47_98%_50%/0.1)]",
          "hover:bg-neural-gold/10",
          "hover:shadow-[0_0_15px_hsl(47_98%_50%/0.6),0_0_30px_hsl(47_98%_50%/0.4),0_0_60px_hsl(47_98%_50%/0.2)]",
          "hover:-translate-y-0.5",
          "animate-neon-flicker",
        ].join(" "),

        /* Neon Red variant */
        neonRed: [
          "bg-transparent border-2 border-signal-red",
          "text-signal-red font-semibold",
          "shadow-[0_0_10px_hsl(0_95%_34%/0.4),0_0_20px_hsl(0_95%_34%/0.2)]",
          "hover:bg-signal-red/10",
          "hover:shadow-[0_0_15px_hsl(0_95%_34%/0.6),0_0_30px_hsl(0_95%_34%/0.4)]",
          "hover:-translate-y-0.5",
        ].join(" "),

        /* ======================================================
           REACTOR VARIANT - Arc Reactor Power Animation
        ====================================================== */
        reactor: [
          "bg-gradient-to-r from-power-red via-signal-red to-power-red",
          "text-primary-foreground font-semibold",
          "shadow-[0_0_20px_hsl(0_95%_34%/0.4),0_0_40px_hsl(0_95%_34%/0.2)]",
          "hover:shadow-[0_0_30px_hsl(0_95%_34%/0.6),0_0_60px_hsl(0_95%_34%/0.3),0_0_100px_hsl(47_98%_50%/0.1)]",
          "hover:-translate-y-0.5",
          "animate-reactor-breathe",
          "btn-reactor",
        ].join(" "),

        /* Dark variant for footers */
        dark: "bg-arc-black border border-border text-muted-foreground hover:text-foreground hover:border-border-glow backdrop-blur-sm",
      },
      size: {
        default: "h-10 px-5 py-2",
        sm: "h-9 px-4 text-xs",
        lg: "h-12 px-8 text-sm",
        xl: "h-14 px-10 text-base",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
  VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />;
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };

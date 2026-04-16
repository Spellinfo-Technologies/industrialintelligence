import type { Config } from "tailwindcss";

export default {
  darkMode: ["class"],
  content: ["./pages/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./app/**/*.{ts,tsx}", "./src/**/*.{ts,tsx}"],
  prefix: "",
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      fontFamily: {
        sans: ["Inter", "Montserrat", "system-ui", "sans-serif"],
        display: ["Montserrat", "Inter", "system-ui", "sans-serif"],
      },
      colors: {
        border: "hsl(var(--border))",
        "border-glow": "hsl(var(--border-glow))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        "background-deep": "hsl(var(--background-deep))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          power: "hsl(var(--primary-power))",
          signal: "hsl(var(--primary-signal))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          warm: "hsl(var(--accent-warm))",
          crown: "hsl(var(--accent-crown))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        // Industrial Intelligence™ Brand Colors
        arc: {
          black: "hsl(var(--arc-black))",
        },
        carbon: {
          dark: "hsl(var(--carbon-dark))",
          deeper: "hsl(var(--carbon-deeper))",
        },
        neural: {
          gold: "hsl(var(--neural-gold))",
        },
        warm: {
          gold: "hsl(var(--warm-gold))",
        },
        crown: {
          gold: "hsl(var(--crown-gold))",
        },
        gold: {
          glow: "hsl(var(--gold-glow))",
        },
        core: {
          red: "hsl(var(--core-red))",
        },
        power: {
          red: "hsl(var(--power-red))",
        },
        signal: {
          red: "hsl(var(--signal-red))",
        },
        mars: {
          glow: "hsl(var(--mars-glow))",
        },
        sidebar: {
          DEFAULT: "hsl(var(--sidebar-background))",
          foreground: "hsl(var(--sidebar-foreground))",
          primary: "hsl(var(--sidebar-primary))",
          "primary-foreground": "hsl(var(--sidebar-primary-foreground))",
          accent: "hsl(var(--sidebar-accent))",
          "accent-foreground": "hsl(var(--sidebar-accent-foreground))",
          border: "hsl(var(--sidebar-border))",
          ring: "hsl(var(--sidebar-ring))",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
        xl: "calc(var(--radius) + 4px)",
        "2xl": "calc(var(--radius) + 8px)",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        pulse: {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.5" },
        },
        // Reactor breathing pulse - 5 second cycle
        "reactor-breathe": {
          "0%, 100%": {
            boxShadow: "0 0 60px hsl(var(--signal-red) / 0.3), 0 0 120px hsl(var(--power-red) / 0.15)",
            transform: "scale(1)"
          },
          "50%": {
            boxShadow: "0 0 100px hsl(var(--signal-red) / 0.5), 0 0 200px hsl(var(--power-red) / 0.25)",
            transform: "scale(1.03)"
          },
        },
        "glow-pulse": {
          "0%, 100%": {
            boxShadow: "0 0 20px hsl(var(--neural-gold) / 0.15), 0 0 40px hsl(var(--neural-gold) / 0.08)"
          },
          "50%": {
            boxShadow: "0 0 40px hsl(var(--neural-gold) / 0.25), 0 0 80px hsl(var(--neural-gold) / 0.12)"
          },
        },
        "glow-pulse-red": {
          "0%, 100%": {
            boxShadow: "0 0 20px hsl(var(--signal-red) / 0.15), 0 0 40px hsl(var(--signal-red) / 0.08)"
          },
          "50%": {
            boxShadow: "0 0 40px hsl(var(--signal-red) / 0.25), 0 0 80px hsl(var(--signal-red) / 0.12)"
          },
        },
        // HUD rings - extremely slow rotation (80+ seconds)
        "halo-rotate": {
          from: { transform: "rotate(0deg)" },
          to: { transform: "rotate(360deg)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-10px)" },
        },
        "particle-drift": {
          "0%": { transform: "translateY(0) translateX(0)", opacity: "0" },
          "20%": { opacity: "0.6" },
          "80%": { opacity: "0.6" },
          "100%": { transform: "translateY(-100px) translateX(20px)", opacity: "0" },
        },
        // NEW: Premium hover glow animation
        "hover-glow": {
          "0%, 100%": {
            boxShadow: "0 0 20px hsl(47 98% 50% / 0.1)",
          },
          "50%": {
            boxShadow: "0 0 40px hsl(47 98% 50% / 0.2), 0 0 60px hsl(47 98% 50% / 0.1)",
          },
        },
        // NEW: Button press animation
        "press": {
          "0%": { transform: "scale(1)" },
          "50%": { transform: "scale(0.97)" },
          "100%": { transform: "scale(1)" },
        },
        // NEW: Neon flicker effect
        "neon-flicker": {
          "0%, 100%": { opacity: "1" },
          "5%": { opacity: "0.9" },
          "10%": { opacity: "1" },
          "15%": { opacity: "0.95" },
          "20%": { opacity: "1" },
        },
        // NEW: Scale in with glow
        "scale-in-glow": {
          "0%": {
            transform: "scale(0.95)",
            opacity: "0",
            boxShadow: "0 0 0 hsl(47 98% 50% / 0)"
          },
          "100%": {
            transform: "scale(1)",
            opacity: "1",
            boxShadow: "0 0 30px hsl(47 98% 50% / 0.15)"
          },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        shimmer: "shimmer 2s linear infinite",
        pulse: "pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "reactor-breathe": "reactor-breathe 5s cubic-bezier(0.25, 0.1, 0.25, 1) infinite",
        "glow-pulse": "glow-pulse 5s cubic-bezier(0.25, 0.1, 0.25, 1) infinite",
        "glow-pulse-red": "glow-pulse-red 5s cubic-bezier(0.25, 0.1, 0.25, 1) infinite",
        "halo-rotate": "halo-rotate 80s linear infinite",
        "halo-rotate-slow": "halo-rotate 120s linear infinite",
        float: "float 8s cubic-bezier(0.25, 0.1, 0.25, 1) infinite",
        "particle-drift": "particle-drift 10s cubic-bezier(0.25, 0.1, 0.25, 1) infinite",
        // NEW animations
        "hover-glow": "hover-glow 2s ease-in-out infinite",
        "press": "press 0.15s ease-out",
        "neon-flicker": "neon-flicker 3s ease-in-out infinite",
        "scale-in-glow": "scale-in-glow 0.4s cubic-bezier(0.25, 0.1, 0.25, 1) forwards",
      },
      backgroundImage: {
        "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
        "hero-pattern": "radial-gradient(ellipse at 50% 0%, hsl(1 82% 16% / 0.2) 0%, transparent 50%)",
        "hero-pattern-gold": "radial-gradient(ellipse at 50% 0%, hsl(47 98% 50% / 0.05) 0%, transparent 40%)",
        "hud-grid": `linear-gradient(hsl(var(--neural-gold) / 0.03) 1px, transparent 1px),
                     linear-gradient(90deg, hsl(var(--neural-gold) / 0.03) 1px, transparent 1px)`,
        "robotics-lines": `linear-gradient(45deg, transparent 45%, hsl(var(--neural-gold) / 0.06) 45%, hsl(var(--neural-gold) / 0.06) 55%, transparent 55%)`,
        "cinematic-gradient": `radial-gradient(ellipse at 50% 0%, hsl(1 82% 23% / 0.15) 0%, transparent 50%)`,
        "glass-shine": `linear-gradient(135deg, hsl(45 10% 96% / 0.03) 0%, transparent 50%)`,
        "vignette": `radial-gradient(ellipse at 50% 50%, transparent 30%, hsl(0 0% 2% / 0.6) 100%)`,
      },
      spacing: {
        "18": "4.5rem",
        "22": "5.5rem",
      },
      backdropBlur: {
        xs: "2px",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
} satisfies Config;

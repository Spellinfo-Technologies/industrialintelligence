/**
 * Industrial Intelligence Animation Configuration
 * Standardized timing, easing, and animation presets
 * Based on premium UI patterns: Apple Keynote, Tesla, Iron Man HUD
 */

// Premium cubic-bezier curves
export const easings = {
    // Default - Smooth and professional
    smooth: [0.25, 0.1, 0.25, 1] as const,

    // Snappy - Quick response feel
    snappy: [0.4, 0, 0.2, 1] as const,

    // Bounce - Subtle bounce effect
    bounce: [0.68, -0.6, 0.32, 1.6] as const,

    // Elastic - Very subtle spring
    elastic: [0.22, 1, 0.36, 1] as const,

    // Cinematic - Slow start, fast end
    cinematic: [0.65, 0, 0.35, 1] as const,

    // HUD - Quick data display feel
    hud: [0.22, 0.61, 0.36, 1] as const,
} as const;

// Standard durations (in seconds)
export const durations = {
    instant: 0.15,
    fast: 0.25,
    normal: 0.4,
    slow: 0.6,
    dramatic: 0.8,
    cinematic: 1.2,
} as const;

// Stagger delays for lists
export const stagger = {
    tight: 0.02,
    normal: 0.05,
    relaxed: 0.08,
    dramatic: 0.12,
} as const;

// Framer Motion animation variants
export const fadeInUp = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -10 },
};

export const fadeInDown = {
    initial: { opacity: 0, y: -20 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: 10 },
};

export const fadeInLeft = {
    initial: { opacity: 0, x: -20 },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: 20 },
};

export const fadeInRight = {
    initial: { opacity: 0, x: 20 },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: -20 },
};

export const scaleIn = {
    initial: { opacity: 0, scale: 0.95 },
    animate: { opacity: 1, scale: 1 },
    exit: { opacity: 0, scale: 0.95 },
};

export const slideInFromBottom = {
    initial: { y: "100%", opacity: 0 },
    animate: { y: 0, opacity: 1 },
    exit: { y: "100%", opacity: 0 },
};

// HUD-specific animations
export const hudPulse = {
    initial: { opacity: 0.6, scale: 0.98 },
    animate: {
        opacity: [0.6, 1, 0.6],
        scale: [0.98, 1, 0.98],
        transition: {
            duration: 2,
            repeat: Infinity,
            ease: easings.smooth,
        },
    },
};

export const hudScan = {
    initial: { x: "-100%" },
    animate: {
        x: "100%",
        transition: {
            duration: 2,
            repeat: Infinity,
            ease: "linear",
        },
    },
};

// Data visualization animations
export const progressBar = (value: number, delay: number = 0) => ({
    initial: { width: 0 },
    animate: {
        width: `${value}%`,
        transition: {
            duration: durations.dramatic,
            delay,
            ease: easings.smooth,
        },
    },
});

export const counterUp = (delay: number = 0) => ({
    initial: { opacity: 0, y: 10 },
    animate: {
        opacity: 1,
        y: 0,
        transition: {
            duration: durations.normal,
            delay,
            ease: easings.snappy,
        },
    },
});

// Card hover effects
export const cardHover = {
    rest: {
        y: 0,
        boxShadow: "0 8px 32px rgba(0,0,0,0.4)",
        transition: {
            duration: durations.normal,
            ease: easings.smooth,
        },
    },
    hover: {
        y: -4,
        boxShadow: "0 20px 60px rgba(212,175,55,0.15), 0 12px 40px rgba(0,0,0,0.5)",
        transition: {
            duration: durations.normal,
            ease: easings.smooth,
        },
    },
};

// Page transitions
export const pageTransition = {
    initial: { opacity: 0, y: 20 },
    animate: {
        opacity: 1,
        y: 0,
        transition: {
            duration: durations.slow,
            ease: easings.cinematic,
        },
    },
    exit: {
        opacity: 0,
        y: -10,
        transition: {
            duration: durations.fast,
            ease: easings.snappy,
        },
    },
};

// Modal animations
export const modalBackdrop = {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
};

export const modalContent = {
    initial: { opacity: 0, scale: 0.95, y: 20 },
    animate: {
        opacity: 1,
        scale: 1,
        y: 0,
        transition: {
            duration: durations.normal,
            ease: easings.smooth,
        },
    },
    exit: {
        opacity: 0,
        scale: 0.95,
        y: 20,
        transition: {
            duration: durations.fast,
        },
    },
};

// Toast/notification animations
export const toastSlideIn = {
    initial: { x: "100%", opacity: 0 },
    animate: {
        x: 0,
        opacity: 1,
        transition: {
            duration: durations.fast,
            ease: easings.snappy,
        },
    },
    exit: {
        x: "100%",
        opacity: 0,
        transition: {
            duration: durations.fast,
        },
    },
};

// List item animations with stagger
export const listContainer = {
    hidden: { opacity: 1 },
    visible: {
        opacity: 1,
        transition: {
            staggerChildren: stagger.normal,
        },
    },
};

export const listItem = {
    hidden: { opacity: 0, y: 20 },
    visible: {
        opacity: 1,
        y: 0,
        transition: {
            duration: durations.normal,
            ease: easings.smooth,
        },
    },
};

// Factory for creating staggered animations
export const createStaggeredAnimation = (
    itemCount: number,
    staggerDelay: number = stagger.normal
) => ({
    container: {
        hidden: { opacity: 1 },
        visible: {
            opacity: 1,
            transition: {
                staggerChildren: staggerDelay,
                delayChildren: 0.1,
            },
        },
    },
    item: listItem,
});

export default {
    easings,
    durations,
    stagger,
    fadeInUp,
    fadeInDown,
    fadeInLeft,
    fadeInRight,
    scaleIn,
    slideInFromBottom,
    hudPulse,
    hudScan,
    progressBar,
    counterUp,
    cardHover,
    pageTransition,
    modalBackdrop,
    modalContent,
    toastSlideIn,
    listContainer,
    listItem,
    createStaggeredAnimation,
};

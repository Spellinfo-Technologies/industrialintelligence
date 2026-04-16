import { useEffect, useState } from 'react';

/**
 * Hook to detect user's preference for reduced motion.
 * Returns true if the user prefers reduced motion (accessibility setting).
 * Animation components should check this value and disable/simplify
 * infinite animations when true.
 */
export const useReducedMotion = (): boolean => {
    const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

    useEffect(() => {
        const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
        setPrefersReducedMotion(mediaQuery.matches);

        const handleChange = (event: MediaQueryListEvent) => {
            setPrefersReducedMotion(event.matches);
        };

        mediaQuery.addEventListener('change', handleChange);
        return () => mediaQuery.removeEventListener('change', handleChange);
    }, []);

    return prefersReducedMotion;
};

export default useReducedMotion;

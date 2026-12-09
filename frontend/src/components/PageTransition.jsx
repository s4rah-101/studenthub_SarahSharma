import { useLayoutEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { prefersReducedMotion } from "../hooks/usePageAnimations";

// Fades each new page in softly when the route changes
export default function PageTransition({ children }) {
    const ref = useRef(null);
    const { pathname } = useLocation();

    useLayoutEffect(() => {
        if (prefersReducedMotion()) return;
        const tween = gsap.fromTo(ref.current,
            { opacity: 0, y: 14 },
            {
                opacity: 1, y: 0, duration: 0.55, ease: "power3.out", clearProps: "transform,opacity",
                // Scroll-triggered animations measured positions mid-fade
                onComplete: () => ScrollTrigger.refresh()
            });
        return () => tween.kill();
    }, [pathname]);

    return <div ref={ref}>{children}</div>;
}

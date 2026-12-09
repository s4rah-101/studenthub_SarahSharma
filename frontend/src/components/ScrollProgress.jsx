import { useLayoutEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

// A thin accent line across the top that fills as you scroll the page
export default function ScrollProgress() {
    const ref = useRef(null);
    const { pathname } = useLocation();

    useLayoutEffect(() => {
        const tween = gsap.fromTo(ref.current, { scaleX: 0 }, {
            scaleX: 1, ease: "none",
            scrollTrigger: { start: 0, end: "max", scrub: 0.3 }
        });
        return () => {
            tween.scrollTrigger?.kill();
            tween.kill();
        };
    }, [pathname]);

    return <div ref={ref} className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[3px] origin-left scale-x-0 bg-accent" aria-hidden="true" />;
}

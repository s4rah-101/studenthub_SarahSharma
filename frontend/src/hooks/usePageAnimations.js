import { useLayoutEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export function prefersReducedMotion() {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

// Only real mice get hover effects (no tilt / magnet on touch screens)
const canHover = () => window.matchMedia("(hover: hover) and (pointer: fine)").matches;

/**
 * Calm GSAP animations for a page. Elements opt in with attributes:
 *   data-reveal        fades up when scrolled into view
 *   data-stagger       its children fade up one after another
 *   data-count="500"   counts up from 0 (data-suffix="+" is added after)
 *   data-grow          its children grow from the bottom (bar charts)
 *   data-pop           its children pop in one by one (heatmap squares)
 *   data-parallax="40" drifts this many px while the page scrolls
 *   data-tilt          leans towards the mouse in 3D
 *   data-magnetic      is pulled a little towards the mouse
 *   .draw path         hand-drawn doodle draws itself in
 *   .hero-*            the landing page intro
 *
 * `deps` re-runs everything when content appears later (e.g. after data
 * loads). gsap.context() collects every animation made here, so they are
 * all cleaned up (reverted) when the page unmounts or re-runs.
 */
export function usePageAnimations(scopeRef, deps = []) {
    useLayoutEffect(() => {
        const scope = scopeRef.current;
        if (!scope) return;

        const counters = scope.querySelectorAll("[data-count]");
        const showFinalCounts = () => counters.forEach(counter => {
            counter.textContent = counter.dataset.count + (counter.dataset.suffix || "");
        });

        if (prefersReducedMotion()) {
            showFinalCounts();
            return;
        }

        // Always animate *to* a fixed end state. In development React runs
        // effects twice, and elements with a CSS transition can be caught
        // half-faded, so gsap.from() could read "invisible" as the end value.
        const shown = { y: 0, x: 0, opacity: 1 };
        const cleanups = [];

        const ctx = gsap.context(() => {
            // ---------- Landing page intro ----------
            if (scope.querySelector(".hero-title")) {
                gsap.timeline({ defaults: { ease: "power3.out" } })
                    .fromTo(".hero-badge", { y: 12, opacity: 0 }, { ...shown, duration: 0.5 })
                    .fromTo(".hero-title .word",
                        { yPercent: 110, opacity: 0, rotate: 4 },
                        { yPercent: 0, opacity: 1, rotate: 0, duration: 0.8, stagger: 0.06, ease: "power4.out" }, "-=0.25")
                    .fromTo(".hero-text", { y: 16, opacity: 0 }, { ...shown, duration: 0.6 }, "-=0.5")
                    .fromTo(".hero-buttons > *", { y: 16, opacity: 0 }, { ...shown, duration: 0.5, stagger: 0.08, clearProps: "transform" }, "-=0.4")
                    .fromTo(".hero-preview", { y: 40, opacity: 0, scale: 0.96 }, { ...shown, scale: 1, duration: 0.9 }, "-=0.8")
                    .fromTo(".hero-preview > *", { y: 14, opacity: 0 }, { ...shown, duration: 0.5, stagger: 0.07 }, "-=0.55")
                    .from(".mini-fill", { width: 0, duration: 0.9, stagger: 0.08, ease: "power2.out" }, "-=0.3")
                    .fromTo(".margin-note", { x: -10, opacity: 0 }, { ...shown, duration: 0.6 }, "-=0.4");

                const underline = scope.querySelector(".hero-underline path");
                if (underline) {
                    const length = underline.getTotalLength();
                    gsap.fromTo(underline,
                        { strokeDasharray: length, strokeDashoffset: length },
                        { strokeDashoffset: 0, duration: 0.9, ease: "power2.inOut", delay: 0.9 });
                }
            }

            // ---------- Doodles draw in like a pen stroke ----------
            scope.querySelectorAll(".draw path").forEach(path => {
                const length = path.getTotalLength();
                gsap.fromTo(path,
                    { strokeDasharray: length, strokeDashoffset: length },
                    {
                        strokeDashoffset: 0, duration: 1, ease: "power2.inOut", delay: 0.2,
                        scrollTrigger: { trigger: path.closest("svg"), start: "top 85%" }
                    });
            });

            // ---------- Single elements ----------
            gsap.utils.toArray("[data-reveal]").forEach(element => {
                gsap.fromTo(element, { y: 24, opacity: 0 }, {
                    ...shown, duration: 0.8, ease: "power3.out",
                    scrollTrigger: { trigger: element, start: "top 90%" }
                });
            });

            // ---------- Groups (cards, stats...) ----------
            gsap.utils.toArray("[data-stagger]").forEach(group => {
                gsap.fromTo(group.children, { y: 28, opacity: 0 }, {
                    ...shown, duration: 0.7, stagger: 0.09, ease: "power3.out", clearProps: "transform",
                    scrollTrigger: { trigger: group, start: "top 88%" }
                });
            });

            // ---------- Bars that grow up from the baseline ----------
            gsap.utils.toArray("[data-grow]").forEach(group => {
                gsap.fromTo(group.children, { scaleY: 0, transformOrigin: "50% 100%" }, {
                    scaleY: 1, duration: 0.9, stagger: 0.05, ease: "power3.out",
                    scrollTrigger: { trigger: group, start: "top 85%" }
                });
            });

            // ---------- Squares that pop in (heatmaps) ----------
            gsap.utils.toArray("[data-pop]").forEach(group => {
                gsap.fromTo(group.querySelectorAll("[data-cell]"), { scale: 0.3, opacity: 0 }, {
                    scale: 1, opacity: 1, duration: 0.4, ease: "back.out(2)",
                    stagger: { each: 0.012, from: "start" },
                    scrollTrigger: { trigger: group, start: "top 85%" }
                });
            });

            // ---------- Gentle parallax while scrolling ----------
            gsap.utils.toArray("[data-parallax]").forEach(element => {
                const distance = Number(element.dataset.parallax) || 30;
                gsap.fromTo(element, { y: distance / 2 }, {
                    y: -distance / 2, ease: "none",
                    scrollTrigger: { trigger: element, start: "top bottom", end: "bottom top", scrub: 0.6 }
                });
            });

            // ---------- Counters ----------
            counters.forEach(counter => {
                const target = Number(counter.dataset.count);
                const suffix = counter.dataset.suffix || "";
                const value = { n: 0 };

                gsap.to(value, {
                    n: target, duration: 1.8, ease: "power2.out",
                    scrollTrigger: { trigger: counter, start: "top 90%" },
                    onUpdate: () => { counter.textContent = Math.round(value.n) + suffix; }
                });
            });

            if (!canHover()) return;

            // ---------- 3D tilt towards the mouse ----------
            gsap.utils.toArray("[data-tilt]").forEach(element => {
                gsap.set(element, { transformPerspective: 900 });
                const rotateX = gsap.quickTo(element, "rotationX", { duration: 0.6, ease: "power3.out" });
                const rotateY = gsap.quickTo(element, "rotationY", { duration: 0.6, ease: "power3.out" });

                const onMove = event => {
                    const box = element.getBoundingClientRect();
                    const x = (event.clientX - box.left) / box.width - 0.5;
                    const y = (event.clientY - box.top) / box.height - 0.5;
                    rotateY(x * 10);
                    rotateX(-y * 10);
                };
                const onLeave = () => { rotateX(0); rotateY(0); };

                element.addEventListener("pointermove", onMove);
                element.addEventListener("pointerleave", onLeave);
                cleanups.push(() => {
                    element.removeEventListener("pointermove", onMove);
                    element.removeEventListener("pointerleave", onLeave);
                });
            });

            // ---------- Magnetic buttons ----------
            gsap.utils.toArray("[data-magnetic]").forEach(element => {
                const moveX = gsap.quickTo(element, "x", { duration: 0.5, ease: "power3.out" });
                const moveY = gsap.quickTo(element, "y", { duration: 0.5, ease: "power3.out" });

                const onMove = event => {
                    const box = element.getBoundingClientRect();
                    moveX((event.clientX - (box.left + box.width / 2)) * 0.25);
                    moveY((event.clientY - (box.top + box.height / 2)) * 0.35);
                };
                const onLeave = () => { moveX(0); moveY(0); };

                element.addEventListener("pointermove", onMove);
                element.addEventListener("pointerleave", onLeave);
                cleanups.push(() => {
                    element.removeEventListener("pointermove", onMove);
                    element.removeEventListener("pointerleave", onLeave);
                });
            });
        }, scope);

        // Layout can shift once fonts load
        document.fonts?.ready.then(() => ScrollTrigger.refresh());

        return () => {
            cleanups.forEach(fn => fn());
            ctx.revert();
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [scopeRef, ...deps]);
}

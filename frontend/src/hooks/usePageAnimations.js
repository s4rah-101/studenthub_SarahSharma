import { useLayoutEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export function prefersReducedMotion() {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Calm GSAP animations for a page. Elements opt in with attributes:
 *   data-reveal      fades up when scrolled into view
 *   data-stagger     its children fade up one after another
 *   data-count="500" counts up from 0 (data-suffix="+" is added after)
 *   .draw path       hand-drawn doodle draws itself in
 *   .hero-*          the landing page intro
 *
 * gsap.context() collects every animation made here, so they are
 * all cleaned up (reverted) when the page unmounts.
 */
export function usePageAnimations(scopeRef) {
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

        const ctx = gsap.context(() => {
            // ---------- Landing page intro ----------
            if (scope.querySelector(".hero-title")) {
                gsap.timeline({ defaults: { ease: "power3.out" } })
                    .fromTo(".hero-badge", { y: 12, opacity: 0 }, { ...shown, duration: 0.5 })
                    .fromTo(".hero-title .line", { y: 24, opacity: 0 }, { ...shown, duration: 0.7, stagger: 0.1 }, "-=0.3")
                    .fromTo(".hero-text", { y: 16, opacity: 0 }, { ...shown, duration: 0.6 }, "-=0.4")
                    .fromTo(".hero-buttons > *", { y: 16, opacity: 0 }, { ...shown, duration: 0.5, stagger: 0.08, clearProps: "transform" }, "-=0.4")
                    .fromTo(".hero-preview", { y: 30, opacity: 0 }, { ...shown, duration: 0.8 }, "-=0.7")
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
                gsap.fromTo(element, { y: 20, opacity: 0 }, {
                    ...shown, duration: 0.7, ease: "power2.out",
                    scrollTrigger: { trigger: element, start: "top 90%" }
                });
            });

            // ---------- Groups (cards, stats...) ----------
            gsap.utils.toArray("[data-stagger]").forEach(group => {
                gsap.fromTo(group.children, { y: 24, opacity: 0 }, {
                    ...shown, duration: 0.6, stagger: 0.1, ease: "power2.out", clearProps: "transform",
                    scrollTrigger: { trigger: group, start: "top 88%" }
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
        }, scope);

        // Layout can shift once fonts load
        document.fonts?.ready.then(() => ScrollTrigger.refresh());

        return () => ctx.revert();
    }, [scopeRef]);
}

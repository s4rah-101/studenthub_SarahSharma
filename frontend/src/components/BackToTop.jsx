import { useEffect, useState } from "react";
import Icon, { ICONS } from "./Icon";

// Round button in the corner that appears after scrolling down
export default function BackToTop() {
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        const onScroll = () => setVisible(window.scrollY > 700);
        onScroll();
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => window.removeEventListener("scroll", onScroll);
    }, []);

    return (
        <button type="button" aria-label="Back to top" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className={"fixed right-4 bottom-4 z-40 grid size-[46px] place-items-center rounded-full border border-line bg-surface text-ink shadow-soft transition duration-500 hover:border-muted sm:right-6 sm:bottom-6 " +
                (visible ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-4 opacity-0")}
            tabIndex={visible ? 0 : -1}>
            <Icon d={ICONS.arrowUp} className="size-5" />
        </button>
    );
}

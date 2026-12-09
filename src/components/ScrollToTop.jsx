import { useEffect } from "react";
import { useLocation } from "react-router-dom";

// When the page (route) changes, start at the top, or at #section if the link has one
export default function ScrollToTop() {
    const { pathname, hash } = useLocation();

    useEffect(() => {
        if (hash) {
            document.getElementById(hash.slice(1))?.scrollIntoView();
        } else {
            window.scrollTo(0, 0);
        }
    }, [pathname, hash]);

    return null;
}

import { useRef } from "react";
import { Link } from "react-router-dom";
import { usePageAnimations } from "../hooks/usePageAnimations";

// Shown for any address that doesn't match a route
export default function NotFound() {
    const pageRef = useRef(null);
    usePageAnimations(pageRef);

    return (
        <main ref={pageRef} className="grid min-h-[70vh] place-items-center px-[8%] pt-32 pb-20 text-center">
            <div data-stagger>
                <span className="eyebrow">page not found</span>
                <h1 className="section-title">This page isn't in the notebook</h1>
                <p className="mx-auto mt-4 max-w-md text-muted">The link may be old or mistyped. Try one of these instead.</p>
                <div className="mt-8 flex flex-wrap justify-center gap-3">
                    <Link to="/" className="btn-primary">Go home</Link>
                    <Link to="/dashboard" className="btn-secondary">Open the dashboard</Link>
                </div>
            </div>
        </main>
    );
}

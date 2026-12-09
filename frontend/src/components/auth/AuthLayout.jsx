import { useRef } from "react";
import { Link } from "react-router-dom";
import { usePageAnimations } from "../../hooks/usePageAnimations";

const PERKS = [
    "Tasks, notes and money in one place",
    "Your data is saved to your account",
    "Charts that show where your time and money go"
];

// Two-column page used by Login and Signup: a notebook-style
// welcome panel on the left (wide screens) and the form card on the right.
export default function AuthLayout({ eyebrow, title, subtitle, children, footer }) {
    const pageRef = useRef(null);
    usePageAnimations(pageRef);

    return (
        <main ref={pageRef} className="px-[5%] pt-28 pb-16 md:pt-36 md:pb-24">
            <div data-reveal className="mx-auto grid max-w-5xl overflow-hidden rounded-[22px] border border-line bg-surface shadow-soft lg:grid-cols-[1fr_1.1fr]">

                <aside className="relative hidden flex-col justify-between overflow-hidden bg-butter p-10 text-coal lg:flex">
                    <div>
                        <Link to="/" className="flex items-center gap-2 font-display text-xl font-semibold">
                            <span className="size-3 rounded-full bg-[#E2573B] shadow-[5px_-5px_0_-1px_#FFFDF8]" aria-hidden="true" />
                            StudentHub
                        </Link>
                        <p className="mt-14 font-hand text-[2rem] leading-tight" data-reveal>
                            your whole semester,<br />on one page.
                        </p>
                    </div>

                    <ul className="relative z-10 flex flex-col gap-3" data-stagger>
                        {PERKS.map(perk => (
                            <li key={perk} className="flex items-start gap-3 text-[1.02rem]">
                                <span className="mt-1.5 size-2 shrink-0 rounded-full bg-coal" aria-hidden="true" />
                                {perk}
                            </li>
                        ))}
                    </ul>

                    {/* Ruled lines, like a notebook page */}
                    <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgba(35,32,28,.07)_1px,transparent_1px)] bg-[length:100%_32px]" aria-hidden="true" />
                </aside>

                <section className="p-7 sm:p-12" data-stagger>
                    <span className="eyebrow">{eyebrow}</span>
                    <h1 className="font-display text-[2.3rem] leading-tight font-semibold">{title}</h1>
                    <p className="mt-2 text-muted">{subtitle}</p>

                    <div className="mt-8">{children}</div>

                    <p className="mt-8 border-t border-dashed border-line pt-6 text-center text-muted">{footer}</p>
                </section>

            </div>
        </main>
    );
}

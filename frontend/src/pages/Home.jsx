import { useRef } from "react";
import { Link } from "react-router-dom";
import Icon, { ICONS } from "../components/Icon";
import { usePageAnimations } from "../hooks/usePageAnimations";
import { useAuth } from "../context/AuthContext";

// Data for the repeated parts of the page. Rendering them with .map()
// keeps the JSX short and makes it easy to add another card.

const PREVIEW_CARDS = [
    { title: "Assignments", text: "12 Pending Tasks", fill: "60%", color: "bg-sage", icon: ICONS.book },
    { title: "Attendance", text: "92% This Semester", fill: "92%", color: "bg-butter", icon: ICONS.calendar },
    { title: "Goals", text: "7 Active Goals", fill: "45%", color: "bg-sky", icon: ICONS.target },
    { title: "Productivity", text: "84% Weekly Score", fill: "84%", color: "bg-lilac", icon: ICONS.bolt }
];

const MARQUEE_WORDS = ["assignments", "projects", "goals", "schedules", "notes", "progress", "less stress"];

const FEATURES = [
    { title: "Tasks and Notes", text: "Plan assignments, tick them off and keep quick notes, saved to your account.", color: "bg-sage", icon: ICONS.book },
    { title: "Money Tracker", text: "Log income and expenses, see your balance and find where your money goes.", color: "bg-butter", icon: ICONS.wallet },
    { title: "Analytics", text: "Charts for spending, tasks, focus time and habits show how your semester is going.", color: "bg-sky", icon: ICONS.chart }
];

const STATS = [
    { count: 6, suffix: "", label: "Tools In One Place" },
    { count: 6, suffix: "", label: "Analytics Charts" },
    { count: 2, suffix: "", label: "Themes, Light And Dark" },
    { count: 100, suffix: "%", label: "Free And Open Source" }
];

const TESTIMONIALS = [
    { quote: "StudentHub completely changed how I organize assignments and deadlines.", name: "Sarah K.", initials: "SK", tilt: "-rotate-[1.2deg]", tape: "[--tape:rgb(207_224_195/.85)]" },
    { quote: "Everything I need for academics is now in one place.", name: "Alex M.", initials: "AM", tilt: "rotate-[.8deg]", tape: "[--tape-rotate:3deg] [--tape:rgb(247_227_161/.85)]" },
    { quote: "The clean dashboard helps me stay productive every day.", name: "Priya S.", initials: "PS", tilt: "-rotate-[.6deg]", tape: "[--tape:rgb(207_224_241/.85)]" }
];

export default function Home() {
    const pageRef = useRef(null);
    usePageAnimations(pageRef);
    const { user } = useAuth();
    // Logged-in visitors go straight to their dashboard
    const startLink = user ? "/dashboard" : "/signup";

    return (
        <main ref={pageRef}>

            {/* ---------- Hero ---------- */}
            <section className="relative mx-auto grid max-w-[1320px] items-center gap-12 px-[6%] pt-[120px] pb-[70px] text-center md:pt-[150px] lg:min-h-screen lg:grid-cols-[1.1fr_1fr] lg:gap-16 lg:px-[8%] lg:pt-[140px] lg:pb-[90px] lg:text-left">

                <div className="min-w-0">
                    <span className="hero-badge inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3.5 py-1.5 text-sm text-muted">
                        <span className="size-[7px] rounded-full bg-[#5FA55A]" /> made by a student, for students
                    </span>

                    <h1 className="hero-title mt-[22px] font-display text-[clamp(2.3rem,10vw,3.2rem)] leading-[1.08] font-semibold text-ink md:text-[clamp(2.6rem,5.4vw,4.6rem)]">
                        <span className="line block">
                            Organize your{" "}
                            <svg className="doodle draw inline-block size-[.5em] fill-none stroke-accent stroke-3 align-[.55em]" viewBox="0 0 40 40" aria-hidden="true">
                                <path d="M20 4 V14 M20 26 V36 M4 20 H14 M26 20 H36 M9 9 L14 14 M26 26 L31 31" />
                            </svg>
                        </span>
                        <span className="line block">
                            <span className="relative inline-block font-medium italic">
                                student life
                                <svg className="hero-underline doodle pointer-events-none absolute bottom-[.02em] -left-[2%] h-[.3em] w-[104%] overflow-visible fill-none stroke-accent stroke-5"
                                    viewBox="0 0 300 20" preserveAspectRatio="none" aria-hidden="true">
                                    <path d="M4 14 C 60 6, 120 4, 180 9 S 270 15, 296 7" />
                                </svg>
                            </span>
                        </span>
                        <span className="line block">in one place.</span>
                    </h1>

                    <p className="hero-text mx-auto mt-[22px] max-w-[500px] text-[1.1rem] leading-[1.7] text-muted lg:mx-0">
                        Track tasks, notes, money, focus time and habits in one place,
                        with charts that show how your semester is really going.
                    </p>

                    <div className="hero-buttons mt-8 flex flex-col items-center gap-3.5 sm:flex-row sm:justify-center lg:justify-start">
                        <Link to={startLink} className="btn-primary group w-full max-w-[300px] sm:w-auto">
                            {user ? "Open your dashboard" : "Get Started"} <span className="transition-transform group-hover:translate-x-1">→</span>
                        </Link>
                        <a href="#features" className="btn-secondary w-full max-w-[300px] sm:w-auto">Learn More</a>
                    </div>
                </div>

                {/* Dashboard preview: a little stack of index cards */}
                <div className="hero-preview tape relative mx-auto grid w-full max-w-[540px] min-w-0 grid-cols-2 gap-2.5 rounded-[20px] border border-line bg-surface p-3.5 text-left shadow-soft sm:gap-4 sm:p-[22px] md:rotate-[1.5deg] lg:max-w-none">
                    {PREVIEW_CARDS.map(card => (
                        <div key={card.title} className={"flex min-h-[120px] flex-col justify-center gap-0.5 rounded-xl p-3.5 text-coal sm:min-h-[140px] sm:p-[18px] " + card.color}>
                            <Icon d={card.icon} className="mb-2 size-[22px]" />
                            <h4 className="text-base font-semibold sm:text-lg">{card.title}</h4>
                            <p className="text-[.88rem] opacity-75">{card.text}</p>
                            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-coal/10">
                                <span className="mini-fill block h-full rounded-full bg-coal" style={{ width: card.fill }} />
                            </div>
                        </div>
                    ))}
                </div>

                {/* Hand-written margin note */}
                <p className="margin-note absolute right-[10%] bottom-[90px] hidden -rotate-3 items-center gap-2 font-hand text-[1.45rem] text-muted lg:flex" aria-hidden="true">
                    <svg className="doodle h-[30px] w-11 fill-none stroke-current stroke-[1.6]" viewBox="0 0 44 30">
                        <path d="M42 26 C 30 28, 14 22, 8 6" />
                        <path d="M3 12 L8 5 L14 10" />
                    </svg>
                    your week, at a glance
                </p>
            </section>

            {/* ---------- Quiet marquee strip ---------- */}
            <section className="overflow-hidden border-y border-line py-[22px]">
                <p className="sr-only">Trusted by Students Worldwide</p>
                <div className="marquee overflow-hidden">
                    <div className="flex w-max animate-marquee">
                        {/* The words appear twice so the loop is seamless; the copy is hidden from screen readers */}
                        {[...MARQUEE_WORDS, ...MARQUEE_WORDS].map((word, i) => (
                            <span key={i} aria-hidden={i >= MARQUEE_WORDS.length || undefined}
                                className="mr-11 font-display text-lg whitespace-nowrap text-muted italic after:ml-11 after:text-accent after:not-italic after:content-['·'] md:text-[1.35rem]">
                                {word}
                            </span>
                        ))}
                    </div>
                </div>
            </section>

            {/* ---------- Features ---------- */}
            <section id="features" className="px-[8%] py-20 text-center md:py-28">
                <span className="eyebrow" data-reveal>features</span>
                <h2 className="section-title" data-reveal>
                    Everything You Need To Stay{" "}
                    <span className="relative ml-1 inline-block font-medium italic">
                        Ahead
                        <svg className="doodle draw pointer-events-none absolute -top-[18%] -left-[14%] h-[136%] w-[128%] overflow-visible fill-none stroke-accent stroke-[2.5]"
                            viewBox="0 0 200 80" preserveAspectRatio="none" aria-hidden="true">
                            <path d="M150 10 C 100 2, 20 10, 10 40 C 2 66, 80 76, 140 70 C 196 64, 200 30, 160 14 C 140 7, 110 6, 92 9" />
                        </svg>
                    </span>
                </h2>

                <div className="mx-auto mt-14 grid max-w-6xl gap-6 md:grid-cols-3" data-stagger>
                    {FEATURES.map(feature => (
                        <div key={feature.title} className="group rounded-[14px] border border-line bg-surface px-[30px] py-[34px] text-left transition hover:-translate-y-1 hover:shadow-soft-lg">
                            <div className={"mb-[22px] grid size-[52px] place-items-center rounded-full text-coal transition-transform duration-500 group-hover:-rotate-[10deg] " + feature.color}>
                                <Icon d={feature.icon} className="size-6" />
                            </div>
                            <h3 className="mb-2 text-[1.4rem] font-semibold">{feature.title}</h3>
                            <p className="text-muted">{feature.text}</p>
                        </div>
                    ))}
                </div>
            </section>

            {/* ---------- Stats band ---------- */}
            <section className="mx-auto grid max-w-6xl grid-cols-2 px-[5%] py-10 text-center md:grid-cols-4 md:px-[8%]" data-stagger>
                {STATS.map((stat, i) => (
                    <div key={stat.label} className={"border-dashed border-line px-4 py-5 " + (i === 1 || i === 3 ? "border-l" : i === 2 ? "md:border-l" : "")}>
                        <h3 className="font-display text-[2.3rem] font-medium tabular-nums md:text-5xl" data-count={stat.count} data-suffix={stat.suffix}>0</h3>
                        <p className="mt-1 text-[.95rem] text-muted">{stat.label}</p>
                    </div>
                ))}
            </section>

            {/* ---------- Testimonials ---------- */}
            <section id="testimonials" className="px-[8%] py-20 text-center md:py-28">
                <span className="eyebrow" data-reveal>kind words</span>
                <h2 className="section-title" data-reveal>What Students Say</h2>

                <div className="mx-auto mt-14 grid max-w-6xl gap-9 md:grid-cols-3" data-stagger>
                    {TESTIMONIALS.map(item => (
                        <figure key={item.name} className={"tape relative rounded border border-line bg-surface px-7 pt-8 pb-6 text-left shadow-soft transition duration-500 hover:-translate-y-0.5 hover:rotate-0 " + item.tilt + " " + item.tape}>
                            <span className="block h-[34px] font-display text-6xl leading-none text-accent" aria-hidden="true">&ldquo;</span>
                            <blockquote className="mt-3 mb-[22px] font-display text-[1.2rem] leading-normal">{item.quote}</blockquote>
                            <figcaption className="flex items-center gap-3">
                                <span className="grid size-[38px] place-items-center rounded-full bg-accent-soft text-[.8rem] font-bold">{item.initials}</span>
                                <span className="text-[.95rem] font-medium text-muted">{item.name}</span>
                            </figcaption>
                        </figure>
                    ))}
                </div>
            </section>

            {/* ---------- Call to action ---------- */}
            <section className="mx-auto mb-[70px] w-[92%] max-w-6xl rounded-3xl bg-butter px-[6%] py-[70px] text-center text-coal md:mb-[100px] md:px-[8%] md:py-[90px] dark:bg-[#2E2A1E] dark:text-ink">
                <h2 className="section-title text-coal dark:text-ink" data-reveal>Ready To Level Up Your Productivity?</h2>
                <p className="mx-auto mt-4 mb-[34px] max-w-[560px] text-[1.1rem] text-[#4A443C] dark:text-muted" data-reveal>
                    Create a free account and have your whole semester on one page in under a minute.
                </p>

                <div className="relative inline-block">
                    <Link to={startLink} className="btn-primary group">
                        {user ? "Go to dashboard" : "Start Now"} <span className="transition-transform group-hover:translate-x-1">→</span>
                    </Link>

                    <p className="absolute -top-[26px] left-[calc(100%+20px)] hidden -rotate-[4deg] items-end gap-1 font-hand text-[1.45rem] whitespace-nowrap lg:flex" aria-hidden="true">
                        go on, you've got this
                        <svg className="doodle draw order-first -mb-3.5 h-[34px] w-[50px] fill-none stroke-current stroke-[1.6]" viewBox="0 0 60 40">
                            <path d="M56 6 C 40 2, 30 20, 40 24 C 50 28, 46 8, 30 12 C 18 16, 12 26, 6 34" />
                            <path d="M4 24 L6 35 L16 32" />
                        </svg>
                    </p>
                </div>
            </section>

        </main>
    );
}

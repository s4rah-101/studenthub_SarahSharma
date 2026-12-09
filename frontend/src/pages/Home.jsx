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

const MARQUEE_WORDS = ["tasks", "notes", "income", "expenses", "focus time", "habits", "analytics", "less stress"];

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

const STEPS = [
    { title: "Make an account", text: "Sign up with your email. It takes less than a minute and it's free.", tilt: "-rotate-[1.2deg]", tape: "[--tape:rgb(207_224_195/.85)]" },
    { title: "Add your week", text: "Tasks, notes, money in and out, a few focus sessions and your daily habits.", tilt: "rotate-[.8deg]", tape: "[--tape-rotate:3deg] [--tape:rgb(247_227_161/.85)]" },
    { title: "See the patterns", text: "Analytics turns it all into charts, so you can see where your time and money go.", tilt: "-rotate-[.6deg]", tape: "[--tape:rgb(207_224_241/.85)]" }
];

// Example numbers for the "insights" preview on the landing page
const PREVIEW_BARS = [
    { month: "Jul", income: 85, expense: 48 },
    { month: "Aug", income: 60, expense: 44 },
    { month: "Sep", income: 81, expense: 40 },
    { month: "Oct", income: 60, expense: 43 },
    { month: "Nov", income: 77, expense: 39 },
    { month: "Dec", income: 60, expense: 33 }
];
const PREVIEW_HEAT = Array.from({ length: 84 }, (_, i) => (i * 7 + 3) % 6 === 0 ? 0 : ((i * 5 + i % 4) % 5));
const HEAT = ["var(--heat-0)", "var(--heat-1)", "var(--heat-2)", "var(--heat-3)", "var(--heat-4)"];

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
                            <span className="word inline-block">Organize</span>{" "}
                            <span className="word relative inline-block">
                                your
                                <svg className="doodle draw absolute -top-[.12em] -right-[.62em] size-[.5em] fill-none stroke-accent stroke-3" viewBox="0 0 40 40" aria-hidden="true">
                                    <path d="M20 4 V14 M20 26 V36 M4 20 H14 M26 20 H36 M9 9 L14 14 M26 26 L31 31" />
                                </svg>
                            </span>
                        </span>{" "}
                        <span className="line block">
                            <span className="word relative inline-block font-medium italic">
                                student life
                                <svg className="hero-underline doodle pointer-events-none absolute bottom-[.02em] -left-[2%] h-[.3em] w-[104%] overflow-visible fill-none stroke-accent stroke-5"
                                    viewBox="0 0 300 20" preserveAspectRatio="none" aria-hidden="true">
                                    <path d="M4 14 C 60 6, 120 4, 180 9 S 270 15, 296 7" />
                                </svg>
                            </span>
                        </span>{" "}
                        <span className="line block">
                            <span className="word inline-block">in</span>{" "}
                            <span className="word inline-block">one</span>{" "}
                            <span className="word inline-block">place.</span>
                        </span>
                    </h1>

                    <p className="hero-text mx-auto mt-[22px] max-w-[500px] text-[1.1rem] leading-[1.7] text-muted lg:mx-0">
                        Track tasks, notes, money, focus time and habits in one place,
                        with charts that show how your semester is really going.
                    </p>

                    <div className="hero-buttons mt-8 flex flex-col items-center gap-3.5 sm:flex-row sm:justify-center lg:justify-start">
                        <Link to={startLink} className="btn-primary group w-full max-w-[300px] sm:w-auto" data-magnetic>
                            {user ? "Open your dashboard" : "Get Started"} <span className="transition-transform group-hover:translate-x-1">→</span>
                        </Link>
                        <a href="#features" className="btn-secondary w-full max-w-[300px] sm:w-auto">Learn More</a>
                    </div>
                </div>

                {/* Dashboard preview: a little stack of index cards */}
                <div data-tilt className="hero-preview tape relative mx-auto grid w-full max-w-[540px] min-w-0 grid-cols-2 gap-2.5 rounded-[20px] border border-line bg-surface p-3.5 text-left shadow-soft sm:gap-4 sm:p-[22px] md:rotate-[1.5deg] lg:max-w-none">
                    {PREVIEW_CARDS.map(card => (
                        <div key={card.title} className={"flex min-h-[120px] [transform-style:preserve-3d] flex-col justify-center gap-0.5 rounded-xl p-3.5 text-coal sm:min-h-[140px] sm:p-[18px] " + card.color}>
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
                <p className="sr-only">What StudentHub keeps track of</p>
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
                    Everything you need to stay{" "}
                    <span className="relative ml-1 inline-block font-medium italic">
                        ahead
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

            {/* ---------- Insights preview ---------- */}
            <section className="mx-auto grid max-w-6xl items-center gap-12 px-[6%] py-20 md:py-28 lg:grid-cols-[1fr_1.15fr] lg:px-[4%]">
                <div className="text-center lg:text-left">
                    <span className="eyebrow" data-reveal>analytics</span>
                    <h2 className="section-title" data-reveal>See where your semester goes</h2>
                    <p className="mx-auto mt-4 max-w-md text-[1.08rem] text-muted lg:mx-0" data-reveal>
                        Every task you tick off, rupee you spend and habit you keep becomes a chart:
                        money by month, spending by category, focus time and a habit heatmap.
                    </p>
                    <ul className="mx-auto mt-7 flex max-w-md flex-col gap-3 text-left lg:mx-0" data-stagger>
                        {["Income vs expenses, month by month", "Your savings rate and task streak", "A heatmap of the habits you kept"].map(item => (
                            <li key={item} className="flex items-center gap-3">
                                <span className="grid size-6 shrink-0 place-items-center rounded-full bg-accent-soft text-accent">
                                    <Icon d={ICONS.check} className="size-3.5 stroke-[2.5]" />
                                </span>
                                {item}
                            </li>
                        ))}
                    </ul>
                </div>

                <div className="relative" data-parallax="40">
                    <div className="rounded-[22px] border border-line bg-surface p-5 pb-12 shadow-soft-lg sm:p-7 sm:pb-16" data-reveal aria-hidden="true">
                        <div className="flex items-baseline justify-between">
                            <p className="font-display text-xl font-semibold">Income vs expenses</p>
                            <p className="text-sm text-muted">last 6 months</p>
                        </div>
                        <div className="mt-6 flex h-44 items-end justify-between gap-2 border-b border-line sm:h-52 sm:gap-4">
                            {PREVIEW_BARS.map(bar => (
                                <div key={bar.month} className="flex h-full flex-1 items-end justify-center gap-[3px]" data-grow>
                                    <span className="w-1/3 max-w-4 rounded-t-[4px] bg-[var(--chart-income)]" style={{ height: bar.income + "%" }} />
                                    <span className="w-1/3 max-w-4 rounded-t-[4px] bg-[var(--chart-expense)]" style={{ height: bar.expense + "%" }} />
                                </div>
                            ))}
                        </div>
                        <div className="mt-2 flex justify-between text-xs text-muted">
                            {PREVIEW_BARS.map(bar => <span key={bar.month} className="flex-1 text-center">{bar.month}</span>)}
                        </div>
                    </div>

                    <div className="-mt-6 ml-auto w-[78%] rounded-[18px] border border-line bg-surface p-4 shadow-soft-lg sm:-mt-10 sm:w-[62%] sm:p-5 lg:-mr-8 lg:rotate-[1.5deg]" data-reveal aria-hidden="true">
                        <p className="mb-3 text-sm font-medium">Habits, last 12 weeks</p>
                        <div className="grid grid-flow-col grid-rows-7 gap-[3px]" data-pop>
                            {PREVIEW_HEAT.map((level, i) => (
                                <span key={i} data-cell className="aspect-square rounded-[3px]" style={{ background: HEAT[level] }} />
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* ---------- How it works ---------- */}
            <section id="how-it-works" className="px-[8%] py-20 text-center md:py-28">
                <span className="eyebrow" data-reveal>how it works</span>
                <h2 className="section-title" data-reveal>Three steps to a calmer semester</h2>

                <ol className="mx-auto mt-14 grid max-w-6xl gap-9 md:grid-cols-3" data-stagger>
                    {STEPS.map((step, i) => (
                        <li key={step.title} className={"tape relative rounded border border-line bg-surface px-7 pt-8 pb-7 text-left shadow-soft transition duration-500 hover:-translate-y-1 hover:rotate-0 " + step.tilt + " " + step.tape}>
                            <span className="block font-hand text-[2.6rem] leading-none text-accent" aria-hidden="true">{i + 1}.</span>
                            <h3 className="mt-3 text-[1.45rem] font-semibold">{step.title}</h3>
                            <p className="mt-2 text-muted">{step.text}</p>
                        </li>
                    ))}
                </ol>
            </section>

            {/* ---------- Call to action ---------- */}
            <section className="mx-auto mb-[70px] w-[92%] max-w-6xl rounded-3xl bg-butter px-[6%] py-[70px] text-center text-coal md:mb-[100px] md:px-[8%] md:py-[90px] dark:bg-[#2E2A1E] dark:text-ink">
                <h2 className="section-title text-coal dark:text-ink" data-reveal>Ready to get your semester in order?</h2>
                <p className="mx-auto mt-4 mb-[34px] max-w-[560px] text-[1.1rem] text-[#4A443C] dark:text-muted" data-reveal>
                    Create a free account and have your whole semester on one page in under a minute.
                </p>

                <div className="relative inline-block">
                    <Link to={startLink} className="btn-primary group" data-magnetic>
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

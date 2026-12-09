import { useRef } from "react";
import { Link } from "react-router-dom";
import { usePageAnimations } from "../hooks/usePageAnimations";
import { useAuth } from "../context/AuthContext";
import { useApiList } from "../hooks/useApiList";
import { getEntries } from "../api/entries";
import { getTasks } from "../api/tasks";
import { LoadError } from "../components/ui/LoadState";
import Icon, { ICONS } from "../components/Icon";
import MoneyByMonthChart from "../components/analytics/MoneyByMonthChart";
import CategoryBreakdown from "../components/analytics/CategoryBreakdown";
import DailySpendingChart from "../components/analytics/DailySpendingChart";
import TaskProgress from "../components/analytics/TaskProgress";
import FocusChart from "../components/analytics/FocusChart";
import HabitHeatmap from "../components/analytics/HabitHeatmap";
import { formatMoney } from "../utils/money";
import { getFocusHistory, getHabitHistory } from "../utils/history";
import {
    dailySpending, focusByDay, habitGrid, monthSummary, moneyByMonth, streak, taskStats, tasksCompletedByDay
} from "../utils/analytics";

/**
 * Analytics: charts built from data the app already has.
 * Money and tasks come from the API (MongoDB); focus sessions and
 * habits come from this browser's day-by-day history.
 */
export default function Analytics() {
    const { user } = useAuth();
    const entries = useApiList(getEntries);
    const tasks = useApiList(getTasks);

    const loading = entries.status === "loading" || tasks.status === "loading";
    const pageRef = useRef(null);
    // Re-run once the data is in, so the charts animate in as they appear
    usePageAnimations(pageRef, [loading]);
    const failed = entries.status === "error" ? entries : tasks.status === "error" ? tasks : null;

    const focusHistory = getFocusHistory(user._id);
    const habitHistory = getHabitHistory(user._id);
    const habitDays = new Set(Object.entries(habitHistory).filter(([, done]) => done?.length).map(([day]) => day));

    const month = monthSummary(entries.items);
    const tasksInfo = taskStats(tasks.items);
    const focusWeek = focusByDay(focusHistory, 7);
    const focusHours = (focusWeek.reduce((sum, day) => sum + day.sessions, 0) * 25) / 60;
    const monthName = new Date().toLocaleDateString(undefined, { month: "long" });

    const tiles = [
        {
            label: `Saved in ${monthName}`,
            value: (month.net < 0 ? "−" : "") + formatMoney(Math.abs(month.net)),
            note: month.income || month.expense ? `${formatMoney(month.income)} in · ${formatMoney(month.expense)} out` : "No entries this month",
            tone: month.net < 0 ? "text-expense" : "text-income",
            icon: ICONS.wallet
        },
        {
            label: "Savings rate",
            value: month.savingsRate === null ? "–" : `${Math.round(month.savingsRate * 100)}%`,
            note: month.savingsRate === null ? "Add this month's income" : "of this month's income kept",
            icon: ICONS.trendUp
        },
        {
            label: "Task streak",
            value: `${tasksInfo.streak} ${tasksInfo.streak === 1 ? "day" : "days"}`,
            note: "in a row with a task ticked off",
            icon: ICONS.flame
        },
        {
            label: "Focus this week",
            value: `${focusHours.toFixed(1)} h`,
            note: "from Pomodoro sessions",
            icon: ICONS.timer
        }
    ];

    return (
        <main ref={pageRef} className="pt-32 pb-20 md:pt-36 md:pb-28">
            <div className="mx-auto w-[90%] max-w-6xl">

                <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between" data-reveal>
                    <div>
                        <span className="eyebrow">your insights</span>
                        <h1 className="section-title">Analytics</h1>
                        <p className="mt-2 max-w-xl text-[1.05rem] text-muted">
                            Where your money and time went, drawn from everything you've added to StudentHub.
                        </p>
                    </div>
                    <Link to="/dashboard" className="btn-secondary gap-2 self-start sm:self-auto">
                        <Icon d={ICONS.tasks} /> Back to dashboard
                    </Link>
                </header>

                {failed ? (
                    <LoadError message={failed.error} onRetry={() => { entries.reload(); tasks.reload(); }} />
                ) : loading ? (
                    <AnalyticsSkeleton />
                ) : (
                    <>
                        {/* Headline numbers */}
                        <div className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-4" data-stagger>
                            {tiles.map(tile => (
                                <div key={tile.label} className="card min-w-0 px-5 py-5 sm:px-6">
                                    <p className="flex items-center gap-2 text-sm text-muted">
                                        <Icon d={tile.icon} className="size-4" /> {tile.label}
                                    </p>
                                    <p className={"mt-1.5 truncate font-display text-[clamp(1.6rem,3.5vw,2.2rem)] leading-tight font-medium tabular-nums " + (tile.tone || "")}>
                                        {tile.value}
                                    </p>
                                    <p className="mt-1 text-xs leading-snug text-muted">{tile.note}</p>
                                </div>
                            ))}
                        </div>

                        <div className="mt-6 grid gap-6 lg:grid-cols-3" data-stagger>
                            <MoneyByMonthChart rows={moneyByMonth(entries.items, 6)} />
                            <CategoryBreakdown entries={entries.items} />
                            <DailySpendingChart rows={dailySpending(entries.items, 30)} />
                            <TaskProgress stats={tasksInfo} recent={tasksCompletedByDay(tasks.items, 14)} />
                            <FocusChart rows={focusWeek} />
                            <HabitHeatmap columns={habitGrid(habitHistory, 16)} streak={streak(habitDays)} />
                        </div>

                        <p className="mt-6 text-center text-sm text-muted">
                            Money and tasks come from your account. Focus sessions and habits are saved in this browser.
                        </p>
                    </>
                )}
            </div>
        </main>
    );
}

function AnalyticsSkeleton() {
    return (
        <div aria-busy="true" aria-label="Loading charts">
            <div className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-4">
                {[0, 1, 2, 3].map(i => <div key={i} className="skeleton h-28 rounded-[18px]" />)}
            </div>
            <div className="mt-6 grid gap-6 lg:grid-cols-3">
                <div className="skeleton h-96 rounded-[18px] lg:col-span-2" />
                <div className="skeleton h-96 rounded-[18px]" />
            </div>
        </div>
    );
}

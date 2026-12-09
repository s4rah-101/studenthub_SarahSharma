import { useEffect, useRef, useState } from "react";
import PanelTitle from "./PanelTitle";
import { ICONS } from "../Icon";
import { useToast } from "../Toaster";
import { useLocalStorage } from "../../hooks/useLocalStorage";
import { todayKey, userKey } from "../../utils/storage";
import { recordFocusSession } from "../../utils/history";
import { useAuth } from "../../context/AuthContext";

const POMO_KEY = "studenthub_pomodoro";
const MINUTES = { focus: 25, break: 5 };
const RING_LENGTH = 2 * Math.PI * 54; // circumference of the ring (r = 54)
const PAGE_TITLE = "StudentHub · Your semester on one page";

const duration = mode => MINUTES[mode] * 60 * 1000;

// Fix up whatever was saved (or start fresh)
function cleanPomo(saved) {
    if (!saved || typeof saved !== "object" || Array.isArray(saved)) return undefined;
    const mode = saved.mode === "break" ? "break" : "focus";
    const remaining = typeof saved.remaining === "number" && saved.remaining > 0 && saved.remaining <= duration(mode)
        ? saved.remaining : duration(mode);
    return {
        date: typeof saved.date === "string" ? saved.date : todayKey(),
        sessions: Number.isInteger(saved.sessions) ? saved.sessions : 0,
        mode,
        remaining,                                                       // ms left while paused
        endsAt: typeof saved.endsAt === "number" ? saved.endsAt : null   // timestamp while running
    };
}

function formatTime(ms) {
    const totalSeconds = Math.ceil(ms / 1000);
    return String(Math.floor(totalSeconds / 60)).padStart(2, "0") + ":" + String(totalSeconds % 60).padStart(2, "0");
}

/**
 * 25 minute focus / 5 minute break timer.
 * The countdown is worked out from a saved end time (not by counting
 * down), so it stays accurate in a background tab and survives a refresh.
 * `onSessionsChange` tells the Dashboard how many sessions are done today.
 */
export default function PomodoroTimer({ onSessionsChange }) {
    const showToast = useToast();
    const { user } = useAuth();
    const [pomo, setPomo] = useLocalStorage(userKey(POMO_KEY, user?._id), cleanPomo({}), cleanPomo);
    const [now, setNow] = useState(() => Date.now());

    const running = pomo.endsAt !== null;
    const left = running ? Math.max(0, pomo.endsAt - now) : pomo.remaining;
    const total = duration(pomo.mode);
    const isFocus = pomo.mode === "focus";
    const sessionsToday = pomo.date === todayKey(new Date(now)) ? pomo.sessions : 0;

    // If the timer ran out while the page was closed, finish it quietly
    const endedWhileAway = useRef(running && pomo.endsAt <= Date.now());
    const finishedFor = useRef(null);

    // Tick 4 times a second while running
    useEffect(() => {
        if (!running) return;
        setNow(Date.now());
        const timer = setInterval(() => setNow(Date.now()), 250);
        return () => clearInterval(timer);
    }, [running]);

    // Time's up: count the session and switch focus <-> break
    useEffect(() => {
        if (!running || left > 0) return;
        if (finishedFor.current === pomo.endsAt) return; // only once per run
        finishedFor.current = pomo.endsAt;

        const today = todayKey();
        setPomo(current => {
            const sessions = (current.date === today ? current.sessions : 0) + (current.mode === "focus" ? 1 : 0);
            const mode = current.mode === "focus" ? "break" : "focus";
            return { date: today, sessions, mode, remaining: duration(mode), endsAt: null };
        });

        // Keep a day-by-day count for the Analytics page
        if (isFocus) recordFocusSession(user?._id, todayKey(new Date(pomo.endsAt)));

        showToast(isFocus ? "Focus session done. Take a 5 minute break." : "Break's over. Ready for the next session?");
        if (!endedWhileAway.current) playChime();
        endedWhileAway.current = false;
    }, [running, left, pomo.endsAt, isFocus, setPomo, showToast, user]);

    // Let the Dashboard's stat card know the session count
    useEffect(() => {
        onSessionsChange(sessionsToday);
    }, [sessionsToday, onSessionsChange]);

    // Show the countdown in the browser tab while running
    useEffect(() => {
        if (!running) return;
        document.title = formatTime(left) + " · " + (isFocus ? "Focus" : "Break") + " | StudentHub";
        return () => { document.title = PAGE_TITLE; };
    }, [running, left, isFocus]);

    function start() {
        setNow(Date.now());
        setPomo(current => (current.endsAt ? current : { ...current, endsAt: Date.now() + current.remaining }));
    }

    function pause() {
        setPomo(current => (current.endsAt ? { ...current, remaining: Math.max(0, current.endsAt - Date.now()), endsAt: null } : current));
    }

    function switchMode(mode) {
        setPomo(current => ({ ...current, mode, endsAt: null, remaining: duration(mode) }));
    }

    const label = running ? (isFocus ? "focusing..." : "on a break")
        : left < total ? "paused"
            : isFocus ? "ready to focus" : "ready for a break";

    return (
        <div className="panel" id="pomodoro">

            <PanelTitle icon={ICONS.timer} color="bg-lilac">Pomodoro Timer</PanelTitle>

            <div className="flex gap-1.5" role="group" aria-label="Timer mode">
                {["focus", "break"].map(mode => (
                    <button key={mode} type="button" aria-pressed={pomo.mode === mode}
                        className={"pill" + (pomo.mode === mode ? " active" : "")}
                        onClick={() => { if (mode !== pomo.mode || running) switchMode(mode); }}>
                        {mode === "focus" ? "Focus" : "Break"}
                    </button>
                ))}
            </div>

            {/* Countdown with a progress ring */}
            <div className="relative mx-auto my-7 grid size-52 place-items-center">
                <svg className="absolute inset-0 -rotate-90" viewBox="0 0 120 120" aria-hidden="true">
                    <circle cx="60" cy="60" r="54" className="fill-none stroke-line" strokeWidth="4" />
                    <circle cx="60" cy="60" r="54" className="fill-none stroke-accent transition-[stroke-dashoffset] duration-300"
                        strokeWidth="4" strokeLinecap="round" strokeDasharray={RING_LENGTH}
                        strokeDashoffset={RING_LENGTH * (1 - left / total)} />
                </svg>
                <div className="text-center">
                    <p className="font-display text-[3.2rem] leading-none font-medium tabular-nums" role="timer">{formatTime(left)}</p>
                    <p className="mt-2 text-sm text-muted">{label}</p>
                </div>
            </div>

            <div className="mb-6 grid grid-cols-3 gap-2">
                <button type="button" className="btn-dark px-3" onClick={start} disabled={running}>Start</button>
                <button type="button" className="btn-ghost px-3" onClick={pause} disabled={!running}>Pause</button>
                <button type="button" className="btn-ghost px-3" onClick={() => switchMode(pomo.mode)}>Reset</button>
            </div>

            <div className="mt-auto flex items-center justify-between border-t border-dashed border-line pt-4">
                <span className="text-muted">Sessions today</span>
                <span className="flex items-center gap-3">
                    <span className="flex gap-1" aria-hidden="true">
                        {Array.from({ length: Math.min(sessionsToday, 8) }, (_, i) => (
                            <span key={i} className="size-2 rounded-full bg-accent" />
                        ))}
                    </span>
                    <strong className="font-display text-2xl font-medium tabular-nums">{sessionsToday}</strong>
                </span>
            </div>

        </div>
    );
}

// Soft two-note chime (Web Audio, no sound file needed)
function playChime() {
    try {
        const audio = new (window.AudioContext || window.webkitAudioContext)();
        [660, 880].forEach((frequency, i) => {
            const osc = audio.createOscillator();
            const gain = audio.createGain();
            const start = audio.currentTime + i * 0.22;
            osc.type = "sine";
            osc.frequency.value = frequency;
            gain.gain.setValueAtTime(0.0001, start);
            gain.gain.exponentialRampToValueAtTime(0.15, start + 0.02);
            gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.5);
            osc.connect(gain).connect(audio.destination);
            osc.start(start);
            osc.stop(start + 0.55);
        });
    } catch {
        // Sound is optional
    }
}

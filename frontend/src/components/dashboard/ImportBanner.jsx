import { useState } from "react";
import Icon, { ICONS } from "../Icon";
import { useToast } from "../Toaster";
import * as tasksApi from "../../api/tasks";
import * as notesApi from "../../api/notes";
import { readStorage } from "../../utils/storage";

// Before accounts existed (Weeks 2-3), tasks and notes were saved only in
// this browser. This offers to copy them into the logged-in account once.
const OLD_TASKS = "studenthub_tasks";
const OLD_NOTES = "studenthub_notes";

function readOld() {
    const tasks = readStorage(OLD_TASKS, []);
    const notes = readStorage(OLD_NOTES, []);
    return {
        tasks: Array.isArray(tasks) ? tasks.filter(t => t && typeof t.text === "string" && t.text.trim()) : [],
        notes: Array.isArray(notes) ? notes.filter(n => n && (n.title?.trim() || n.body?.trim())) : []
    };
}

export default function ImportBanner({ onImported }) {
    const showToast = useToast();
    const [old, setOld] = useState(readOld);
    const [busy, setBusy] = useState(false);

    if (old.tasks.length === 0 && old.notes.length === 0) return null;

    function forget() {
        localStorage.removeItem(OLD_TASKS);
        localStorage.removeItem(OLD_NOTES);
        setOld({ tasks: [], notes: [] });
    }

    async function importAll() {
        setBusy(true);
        try {
            // Oldest first, so the newest ends up on top like before
            for (const task of [...old.tasks].reverse()) {
                await tasksApi.createTask({ text: task.text.slice(0, 200), completed: Boolean(task.completed) });
            }
            for (const note of [...old.notes].reverse()) {
                await notesApi.createNote({ title: (note.title || "").slice(0, 60), body: (note.body || "").slice(0, 1000) });
            }
            forget();
            showToast("Imported into your account");
            onImported();
        } catch (err) {
            showToast(err.message);
        } finally {
            setBusy(false);
        }
    }

    const parts = [
        old.tasks.length && `${old.tasks.length} ${old.tasks.length === 1 ? "task" : "tasks"}`,
        old.notes.length && `${old.notes.length} ${old.notes.length === 1 ? "note" : "notes"}`
    ].filter(Boolean).join(" and ");

    return (
        <div className="mt-8 flex flex-col gap-4 rounded-2xl border border-line bg-sky/60 p-5 text-coal sm:flex-row sm:items-center" role="status">
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-surface/70">
                <Icon d={ICONS.inbox} className="size-5" />
            </span>
            <p className="flex-1">
                <strong>Found {parts} saved in this browser</strong> from before you had an account.
                Add them to your account so they're available everywhere?
            </p>
            <div className="flex gap-2">
                <button type="button" className="btn-ghost h-10 border-coal/20 text-coal" onClick={forget} disabled={busy}>No thanks</button>
                <button type="button" className="h-10 rounded-xl bg-coal px-4 font-medium text-white transition hover:bg-[#E2573B] disabled:opacity-50" onClick={importAll} disabled={busy}>
                    {busy ? "Importing..." : "Import"}
                </button>
            </div>
        </div>
    );
}

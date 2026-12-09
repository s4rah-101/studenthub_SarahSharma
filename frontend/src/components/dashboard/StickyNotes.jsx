import { useRef, useState } from "react";
import Icon, { ICONS } from "../Icon";
import PanelTitle from "./PanelTitle";
import { useToast } from "../Toaster";
import { LoadError, SkeletonRows } from "../ui/LoadState";
import * as api from "../../api/notes";
import { byNewest } from "../../utils/storage";

const NOTE_COLORS = ["bg-butter", "bg-sage", "bg-sky", "bg-lilac"];

/**
 * Sticky Notes, saved in MongoDB through /api/notes.
 * `list` comes from the Dashboard (the stat cards count the notes).
 * The form fields and the note being edited are this component's own
 * state. Click a note to load it into the form.
 */
export default function StickyNotes({ list }) {
    const { items: notes, setItems: setNotes, status, error, reload } = list;
    const showToast = useToast();
    const [title, setTitle] = useState("");
    const [body, setBody] = useState("");
    const [editingId, setEditingId] = useState(null);
    const [saving, setSaving] = useState(false);
    const formRef = useRef(null);
    const titleRef = useRef(null);
    const bodyRef = useRef(null);

    function resetForm() {
        setTitle("");
        setBody("");
        setEditingId(null);
    }

    function startEditing(note) {
        setTitle(note.title);
        setBody(note.body);
        setEditingId(note._id);
        formRef.current.scrollIntoView({ block: "nearest", behavior: "smooth" });
        titleRef.current.focus({ preventScroll: true });
    }

    async function saveNote(event) {
        event.preventDefault();
        if (saving) return;
        const cleanTitle = title.trim();
        const cleanBody = body.trim();

        if (!cleanTitle || !cleanBody) {
            showToast(!cleanTitle ? "Give the note a title" : "Write something in the note");
            (!cleanTitle ? titleRef : bodyRef).current.focus();
            return;
        }

        setSaving(true);
        try {
            if (editingId) {
                const saved = await api.updateNote(editingId, { title: cleanTitle, body: cleanBody });
                setNotes(current => current.map(n => (n._id === saved._id ? saved : n)));
                showToast("Note updated");
            } else {
                const saved = await api.createNote({ title: cleanTitle, body: cleanBody });
                setNotes(current => [saved, ...current]);
                showToast("Note created");
            }
            resetForm();
        } catch (err) {
            showToast(err.message);
        } finally {
            setSaving(false);
        }
    }

    async function restore(note) {
        try {
            const restored = await api.createNote({ title: note.title, body: note.body, createdAt: note.createdAt });
            setNotes(current => [...current, restored].sort(byNewest));
        } catch (err) {
            showToast(err.message);
        }
    }

    async function deleteNote(note) {
        setNotes(current => current.filter(n => n._id !== note._id));
        if (editingId === note._id) resetForm();
        try {
            await api.deleteNote(note._id);
            showToast("Note deleted", { label: "Undo", onClick: () => restore(note) });
        } catch (err) {
            setNotes(current => [...current, note].sort(byNewest));
            showToast(err.message);
        }
    }

    // Ctrl/Cmd + Enter saves, Esc cancels editing
    function handleShortcuts(event) {
        if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
            saveNote(event);
        } else if (event.key === "Escape" && editingId) {
            resetForm();
        }
    }

    return (
        <div className="panel lg:min-h-[540px]" id="notes">

            <PanelTitle icon={ICONS.notes} color="bg-butter">Sticky Notes</PanelTitle>

            <form ref={formRef} onSubmit={saveNote} onKeyDown={handleShortcuts} className="flex flex-col gap-3.5">
                <label htmlFor="noteTitle" className="sr-only">Note title</label>
                <input id="noteTitle" ref={titleRef} type="text" placeholder="Title" className="field h-[50px]"
                    maxLength={60} autoComplete="off" value={title} onChange={event => setTitle(event.target.value)} />

                <label htmlFor="noteBody" className="sr-only">Note text</label>
                <textarea id="noteBody" ref={bodyRef} placeholder="Write your note..." className="field h-[120px] resize-none" maxLength={1000}
                    value={body} onChange={event => setBody(event.target.value)} />

                <div className="flex gap-2.5">
                    <button className="btn-dark flex-1" type="submit" disabled={saving || status !== "ready"}>
                        {saving ? "Saving..." : editingId ? "Update Note" : "Create Note"}
                    </button>
                    {editingId && <button type="button" className="btn-ghost" onClick={resetForm}>Cancel</button>}
                </div>

                <p className="hidden text-[.85rem] text-muted sm:block">
                    <kbd>Ctrl</kbd> + <kbd>Enter</kbd> to save &middot; click a note to edit it
                </p>
            </form>

            {status === "loading" && <SkeletonRows rows={2} className="h-24" />}
            {status === "error" && <LoadError message={error} onRetry={reload} />}

            <div className={"mt-6 grid grid-cols-[repeat(auto-fill,minmax(170px,1fr))] gap-x-[18px] gap-y-[22px]" + (status === "ready" ? "" : " hidden")}>
                {notes.length === 0 && <p className="empty-message">No notes yet. Jot down your first one.</p>}

                {notes.map((note, index) => (
                    <div key={note._id} role="button" tabIndex={0} title="Click to edit"
                        aria-label={"Edit note: " + note.title}
                        onClick={() => startEditing(note)}
                        onKeyDown={event => {
                            if (event.target === event.currentTarget && (event.key === "Enter" || event.key === " ")) {
                                event.preventDefault();
                                startEditing(note);
                            }
                        }}
                        className={
                            "tape-sm group relative cursor-pointer rounded-sm px-4 pt-[22px] pb-3.5 text-left text-coal " +
                            "shadow-[0_6px_14px_-8px_rgba(35,32,28,.35)] [overflow-wrap:anywhere] transition duration-300 " +
                            "starting:-translate-y-3 starting:opacity-0 odd:-rotate-1 even:rotate-1 hover:-translate-y-0.5 hover:rotate-0 " +
                            (note._id === editingId ? "rotate-0 ring-2 ring-accent ring-offset-2 ring-offset-surface " : "") +
                            NOTE_COLORS[index % NOTE_COLORS.length]}>

                        <h3 className="mb-1 pr-5 text-lg font-semibold">{note.title}</h3>
                        <p className="text-[.93rem] whitespace-pre-wrap opacity-85">{note.body}</p>
                        <span className="mt-1.5 block font-hand text-lg leading-none opacity-0 transition group-hover:opacity-60 group-focus-visible:opacity-60">
                            click to edit
                        </span>

                        <button type="button" aria-label={"Delete note: " + note.title}
                            className="absolute top-1 right-1 grid size-8 place-items-center rounded-md text-coal/50 transition hover:bg-white/60 hover:text-coal"
                            onClick={event => {
                                event.stopPropagation(); // don't also open the note for editing
                                deleteNote(note);
                            }}>
                            <Icon d={ICONS.close} className="size-3.5" />
                        </button>
                    </div>
                ))}
            </div>

        </div>
    );
}

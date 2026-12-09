import { useRef, useState } from "react";
import Icon, { ICONS } from "../Icon";
import PanelTitle from "./PanelTitle";
import { useToast } from "../Toaster";
import { insertAt, newId } from "../../utils/storage";

const NOTE_COLORS = ["bg-butter", "bg-sage", "bg-sky", "bg-lilac"];

/**
 * Sticky Notes. `notes` + `setNotes` come from the Dashboard (the stat
 * cards count them). The form fields and the note being edited are
 * this component's own state. Click a note to load it into the form.
 */
export default function StickyNotes({ notes, setNotes }) {
    const showToast = useToast();
    const [title, setTitle] = useState("");
    const [body, setBody] = useState("");
    const [editingId, setEditingId] = useState(null);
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
        setEditingId(note.id);
        formRef.current.scrollIntoView({ block: "nearest", behavior: "smooth" });
        titleRef.current.focus({ preventScroll: true });
    }

    function saveNote(event) {
        event.preventDefault();
        const cleanTitle = title.trim();
        const cleanBody = body.trim();

        if (!cleanTitle || !cleanBody) {
            (!cleanTitle ? titleRef : bodyRef).current.focus();
            return;
        }

        if (editingId) {
            setNotes(list => list.map(n => (n.id === editingId ? { ...n, title: cleanTitle, body: cleanBody } : n)));
            showToast("Note updated");
        } else {
            setNotes(list => [{ id: newId(), title: cleanTitle, body: cleanBody }, ...list]);
            showToast("Note created");
        }
        resetForm();
    }

    function deleteNote(note) {
        const index = notes.findIndex(n => n.id === note.id);
        setNotes(list => list.filter(n => n.id !== note.id));
        if (editingId === note.id) resetForm();
        showToast("Note deleted", {
            label: "Undo",
            onClick: () => setNotes(list => insertAt(list, note, index))
        });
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
                <textarea id="noteBody" ref={bodyRef} placeholder="Write your note..." className="field h-[120px] resize-none"
                    value={body} onChange={event => setBody(event.target.value)} />

                <div className="flex gap-2.5">
                    <button className="btn-dark flex-1" type="submit">{editingId ? "Update Note" : "Create Note"}</button>
                    {editingId && <button type="button" className="btn-ghost" onClick={resetForm}>Cancel</button>}
                </div>

                <p className="hidden text-[.85rem] text-muted sm:block">
                    <kbd>Ctrl</kbd> + <kbd>Enter</kbd> to save &middot; click a note to edit it
                </p>
            </form>

            <div className="mt-6 grid grid-cols-[repeat(auto-fill,minmax(170px,1fr))] gap-x-[18px] gap-y-[22px]">
                {notes.length === 0 && <p className="empty-message">No notes yet.</p>}

                {notes.map((note, index) => (
                    <div key={note.id} role="button" tabIndex={0} title="Click to edit"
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
                            (note.id === editingId ? "rotate-0 ring-2 ring-accent ring-offset-2 ring-offset-surface " : "") +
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

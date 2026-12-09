import { useEffect, useRef, useState } from "react";
import Icon, { ICONS } from "../Icon";
import PanelTitle from "./PanelTitle";
import { useToast } from "../Toaster";
import { insertAt, newId } from "../../utils/storage";

const FILTERS = [
    { id: "all", label: "All" },
    { id: "active", label: "Active" },
    { id: "completed", label: "Done" }
];

/**
 * Task Manager. The task list itself comes from the Dashboard as props
 * (`tasks` + `setTasks`), because the stat cards need it too.
 * Things only this panel cares about (the input text, the filter,
 * which task is being edited) are its own useState.
 */
export default function TaskManager({ tasks, setTasks }) {
    const showToast = useToast();
    const [text, setText] = useState("");
    const [filter, setFilter] = useState("all");
    const [editingId, setEditingId] = useState(null);
    const inputRef = useRef(null);

    const visibleTasks = tasks.filter(task =>
        filter === "active" ? !task.completed : filter === "completed" ? task.completed : true);
    const doneCount = tasks.filter(task => task.completed).length;
    const leftCount = tasks.length - doneCount;

    function addTask(event) {
        event.preventDefault();
        const value = text.trim();
        if (!value) {
            inputRef.current.focus();
            return;
        }

        setTasks(list => [{ id: newId(), text: value, completed: false }, ...list]);
        setText("");
        if (filter === "completed") setFilter("all");
        showToast("Task added");
    }

    function toggleTask(task) {
        setTasks(list => list.map(t => (t.id === task.id ? { ...t, completed: !t.completed } : t)));
        if (!task.completed) showToast("Nice, one less thing to do");
    }

    function saveTask(task, newText) {
        setEditingId(null);
        const value = newText.trim();
        if (!value || value === task.text) return;
        setTasks(list => list.map(t => (t.id === task.id ? { ...t, text: value } : t)));
        showToast("Task updated");
    }

    function deleteTask(task) {
        const index = tasks.findIndex(t => t.id === task.id);
        setTasks(list => list.filter(t => t.id !== task.id));
        showToast("Task deleted", {
            label: "Undo",
            onClick: () => setTasks(list => insertAt(list, task, index))
        });
    }

    function clearCompleted() {
        const before = tasks;
        const removed = tasks.filter(task => task.completed).length;
        setTasks(list => list.filter(task => !task.completed));
        showToast("Cleared " + removed + (removed === 1 ? " task" : " tasks"), {
            label: "Undo",
            onClick: () => setTasks(list => {
                // Put the finished tasks back in their old order, keeping any new ones on top
                const added = list.filter(task => !before.some(old => old.id === task.id));
                return [...added, ...before];
            })
        });
    }

    return (
        <div className="panel lg:min-h-[540px]" id="tasks">

            <PanelTitle icon={ICONS.tasks} color="bg-sky">Task Manager</PanelTitle>

            <form onSubmit={addTask} className="flex flex-col gap-2.5 sm:flex-row">
                <label htmlFor="taskInput" className="sr-only">New task</label>
                <input id="taskInput" ref={inputRef} type="text" placeholder="What do you need to do?"
                    className="field h-[50px] sm:flex-1" maxLength={120} autoComplete="off"
                    value={text} onChange={event => setText(event.target.value)} />
                <button className="btn-dark" type="submit">Add Task</button>
            </form>

            <div className="mt-[18px] flex gap-1.5" role="group" aria-label="Filter tasks">
                {FILTERS.map(option => (
                    <button key={option.id} type="button" aria-pressed={filter === option.id}
                        className={"pill" + (filter === option.id ? " active" : "")}
                        onClick={() => setFilter(option.id)}>
                        {option.label}
                    </button>
                ))}
            </div>

            <ul className="mt-4">
                {visibleTasks.length === 0 && (
                    <li className="empty-message">
                        {tasks.length === 0 ? "No tasks yet. Add your first one above!" : "Nothing here for this filter."}
                    </li>
                )}

                {visibleTasks.map(task => (
                    <TaskItem key={task.id} task={task}
                        editing={editingId === task.id}
                        onToggle={() => toggleTask(task)}
                        onEdit={() => setEditingId(task.id)}
                        onSave={newText => saveTask(task, newText)}
                        onCancel={() => setEditingId(null)}
                        onDelete={() => deleteTask(task)} />
                ))}
            </ul>

            <div className="mt-auto flex min-h-9 items-center justify-between gap-3 pt-5 text-sm text-muted">
                <span>
                    {tasks.length === 0 ? "" : leftCount === 0 ? "All done for now" : leftCount + (leftCount === 1 ? " task" : " tasks") + " left"}
                </span>
                {doneCount > 0 && (
                    <button type="button" onClick={clearCompleted}
                        className="rounded-md px-1 py-1 underline-offset-4 transition hover:text-accent hover:underline">
                        Clear completed
                    </button>
                )}
            </div>

        </div>
    );
}

// One row in the list. While editing, the text turns into an input:
// Enter or clicking away saves, Esc cancels.
function TaskItem({ task, editing, onToggle, onEdit, onSave, onCancel, onDelete }) {
    const [draft, setDraft] = useState(task.text);
    const editInputRef = useRef(null);
    const editButtonRef = useRef(null);
    const wasEditing = useRef(false);
    const finished = useRef(false); // stops Enter + blur from saving twice

    useEffect(() => {
        if (editing) {
            finished.current = false;
            setDraft(task.text);
            editInputRef.current.focus();
            editInputRef.current.select();
        } else if (wasEditing.current) {
            // Back from editing: return keyboard focus to this row
            editButtonRef.current?.focus();
        }
        wasEditing.current = editing;
    }, [editing, task.text]);

    function finish(action) {
        if (finished.current) return;
        finished.current = true;
        action();
    }

    const rowClass = "flex min-h-[54px] items-center justify-between gap-2 border-b border-dashed border-line px-1 py-2 transition duration-300 starting:-translate-y-2 starting:opacity-0";

    if (editing) {
        return (
            <li className={rowClass}>
                <input ref={editInputRef} className="field h-10 min-w-0 flex-1 px-3 py-1.5" maxLength={120} aria-label="Edit task"
                    value={draft}
                    onChange={event => setDraft(event.target.value)}
                    onBlur={() => finish(() => onSave(draft))}
                    onKeyDown={event => {
                        if (event.key === "Enter") {
                            event.preventDefault();
                            finish(() => onSave(draft));
                        } else if (event.key === "Escape") {
                            finish(onCancel);
                        }
                    }} />
            </li>
        );
    }

    return (
        <li className={rowClass + (task.completed ? " is-done" : "")}>
            <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 py-1 [overflow-wrap:anywhere]">
                <input type="checkbox" className="size-[19px] shrink-0 cursor-pointer accent-accent"
                    checked={task.completed} onChange={onToggle} />
                <span className="task-text transition-colors">{task.text}</span>
            </label>

            <div className="flex shrink-0 items-center">
                <button ref={editButtonRef} type="button" className="icon-btn" title="Edit" aria-label={"Edit task: " + task.text} onClick={onEdit}>
                    <Icon d={ICONS.edit} />
                </button>
                <button type="button" className="icon-btn" title="Delete" aria-label={"Delete task: " + task.text} onClick={onDelete}>
                    <Icon d={ICONS.close} />
                </button>
            </div>
        </li>
    );
}

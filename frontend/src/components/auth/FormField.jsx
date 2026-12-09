import { useId, useState } from "react";
import Icon, { ICONS } from "../Icon";

/**
 * A labelled input with an inline error message under it.
 * type="password" adds a show / hide button.
 */
export default function FormField({ label, error, hint, type = "text", className = "", inputRef, ...inputProps }) {
    const id = useId();
    const [visible, setVisible] = useState(false);
    const isPassword = type === "password";
    const messageId = id + "-message";

    return (
        <div className={className}>
            <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-ink">{label}</label>

            <div className="relative">
                <input id={id} ref={inputRef} type={isPassword && visible ? "text" : type}
                    className={"field h-[52px]" + (isPassword ? " pr-12" : "") + (error ? " field-invalid" : "")}
                    aria-invalid={Boolean(error)}
                    aria-describedby={error || hint ? messageId : undefined}
                    {...inputProps} />

                {isPassword && (
                    <button type="button" onClick={() => setVisible(v => !v)}
                        className="absolute top-1/2 right-2 grid size-9 -translate-y-1/2 place-items-center rounded-lg text-muted transition hover:bg-surface hover:text-ink"
                        aria-label={visible ? "Hide password" : "Show password"} aria-pressed={visible}>
                        <Icon d={visible ? ICONS.eyeOff : ICONS.eye} className="size-[18px]" />
                    </button>
                )}
            </div>

            {error ? (
                <p id={messageId} className="field-error">
                    <Icon d={ICONS.alert} className="size-4 shrink-0" />
                    {error}
                </p>
            ) : hint ? (
                <p id={messageId} className="mt-1.5 text-sm text-muted">{hint}</p>
            ) : null}
        </div>
    );
}

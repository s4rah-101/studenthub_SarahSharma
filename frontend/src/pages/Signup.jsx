import { useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import AuthLayout from "../components/auth/AuthLayout";
import FormField from "../components/auth/FormField";
import Icon, { ICONS } from "../components/Icon";
import { useAuth } from "../context/AuthContext";
import { onlyErrors, validateEmail, validateName, validatePassword } from "../utils/validation";

// Rough password strength, only to guide the user
function strength(password) {
    if (!password) return null;
    let score = 0;
    if (password.length >= 8) score++;
    if (password.length >= 12) score++;
    if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score++;
    if (/\d/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;
    if (password.length < 6) return { label: "Too short", level: 0 };
    if (score <= 1) return { label: "Weak", level: 1 };
    if (score <= 3) return { label: "Good", level: 2 };
    return { label: "Strong", level: 3 };
}

const STRENGTH_COLORS = ["bg-danger", "bg-[#E0A93B]", "bg-[#7FA670]", "bg-income"];

export default function Signup() {
    const { signup } = useAuth();
    const location = useLocation();

    const [name, setName] = useState("");
    const [email, setEmail] = useState(location.state?.email ?? "");
    const [password, setPassword] = useState("");
    const [fieldErrors, setFieldErrors] = useState({});
    const [error, setError] = useState("");
    const [errorStatus, setErrorStatus] = useState(null);
    const [submitting, setSubmitting] = useState(false);
    const refs = { name: useRef(null), email: useRef(null), password: useRef(null) };

    const meter = strength(password);

    async function handleSubmit(event) {
        event.preventDefault();
        setError("");

        const errors = onlyErrors({
            name: validateName(name),
            email: validateEmail(email),
            password: validatePassword(password)
        });
        setFieldErrors(errors);
        const firstInvalid = ["name", "email", "password"].find(field => errors[field]);
        if (firstInvalid) return refs[firstInvalid].current.focus();

        setSubmitting(true);
        try {
            // On success the GuestOnlyRoute sends the new user to the dashboard
            await signup({ name: name.trim(), email: email.trim(), password });
        } catch (err) {
            // 409: email already registered, 400: invalid field, 0 / 500: network or server
            setError(err.message || "Something went wrong. Please try again.");
            setErrorStatus(err.status);
        } finally {
            setSubmitting(false);
        }
    }

    const clearFieldError = field => setFieldErrors(errors => ({ ...errors, [field]: "" }));

    return (
        <AuthLayout eyebrow="get started" title="Create your account"
            subtitle="Free, and it takes less than a minute."
            footer={<>Already have an account? <Link to="/login" state={{ email }} className="font-semibold text-ink underline decoration-accent decoration-2 underline-offset-4">Log in</Link></>}>

            <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
                <FormField label="Name" autoComplete="name" placeholder="What should we call you?" maxLength={50}
                    inputRef={refs.name} value={name} error={fieldErrors.name}
                    onChange={event => { setName(event.target.value); clearFieldError("name"); setError(""); }} />

                <FormField label="Email" type="email" autoComplete="email" placeholder="you@example.com"
                    inputRef={refs.email} value={email} error={fieldErrors.email}
                    onChange={event => { setEmail(event.target.value); clearFieldError("email"); setError(""); }} />

                <div>
                    <FormField label="Password" type="password" autoComplete="new-password" placeholder="At least 6 characters"
                        inputRef={refs.password} value={password} error={fieldErrors.password}
                        hint={!meter ? "Use 6 or more characters. Longer is safer." : undefined}
                        onChange={event => { setPassword(event.target.value); clearFieldError("password"); setError(""); }} />

                    {meter && !fieldErrors.password && (
                        <div className="mt-2 flex items-center gap-3" aria-live="polite">
                            <div className="grid flex-1 grid-cols-4 gap-1.5" aria-hidden="true">
                                {[0, 1, 2, 3].map(i => (
                                    <span key={i} className={"h-1.5 rounded-full transition-colors " + (i <= meter.level ? STRENGTH_COLORS[meter.level] : "bg-line")} />
                                ))}
                            </div>
                            <span className="w-16 text-right text-sm text-muted">{meter.label}</span>
                        </div>
                    )}
                </div>

                <button type="submit" className="btn-primary mt-1 w-full" disabled={submitting}>
                    {submitting ? "Creating your account..." : "Create account"}
                    {!submitting && <Icon d={ICONS.arrowRight} className="size-[18px]" />}
                </button>

                {error && (
                    <div className="form-alert" role="alert">
                        <Icon d={ICONS.alert} className="mt-0.5 size-[18px] shrink-0" />
                        <span>
                            {error}{" "}
                            {errorStatus === 409 && (
                                <Link to="/login" state={{ email }} className="font-semibold underline underline-offset-2">Go to login</Link>
                            )}
                        </span>
                    </div>
                )}
            </form>
        </AuthLayout>
    );
}

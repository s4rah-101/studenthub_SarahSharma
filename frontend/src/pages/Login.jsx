import { useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import AuthLayout from "../components/auth/AuthLayout";
import FormField from "../components/auth/FormField";
import Icon, { ICONS } from "../components/Icon";
import { useAuth } from "../context/AuthContext";
import { onlyErrors, validateEmail, validatePassword } from "../utils/validation";

export default function Login() {
    const { login, notice, clearNotice } = useAuth();
    const location = useLocation();

    const [email, setEmail] = useState(location.state?.email ?? "");
    const [password, setPassword] = useState("");
    const [fieldErrors, setFieldErrors] = useState({});
    const [error, setError] = useState("");        // message from the server, shown under the form
    const [errorStatus, setErrorStatus] = useState(null);
    const [submitting, setSubmitting] = useState(false);
    const emailRef = useRef(null);
    const passwordRef = useRef(null);

    const info = notice || (location.state?.from ? "Please log in to see that page." : "");

    async function handleSubmit(event) {
        event.preventDefault();
        setError("");

        // 1. Check the fields in the browser first
        const errors = onlyErrors({ email: validateEmail(email), password: validatePassword(password) });
        setFieldErrors(errors);
        if (errors.email) return emailRef.current.focus();
        if (errors.password) return passwordRef.current.focus();

        // 2. Ask the server
        setSubmitting(true);
        try {
            // On success the GuestOnlyRoute sends the user back to `from`
            await login({ email: email.trim(), password });
            clearNotice();
        } catch (err) {
            // 404: no account, 401: wrong password, 0 / 500: network or server problem
            setError(err.message || "Something went wrong. Please try again.");
            setErrorStatus(err.status);
            if (err.status === 401) {
                setPassword("");
                passwordRef.current.focus();
            }
        } finally {
            setSubmitting(false);
        }
    }

    const clearFieldError = name => setFieldErrors(errors => ({ ...errors, [name]: "" }));

    return (
        <AuthLayout eyebrow="welcome back" title="Log in to StudentHub"
            subtitle="Pick up right where you left off."
            footer={<>New here? <Link to="/signup" state={{ email }} className="font-semibold text-ink underline decoration-accent decoration-2 underline-offset-4">Create an account</Link></>}>

            {info && (
                <p className="mb-6 flex items-start gap-2.5 rounded-xl bg-sky px-4 py-3 text-[.95rem] text-coal" role="status">
                    <Icon d={ICONS.lock} className="mt-0.5 size-4 shrink-0" />
                    {info}
                </p>
            )}

            <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
                <FormField label="Email" type="email" autoComplete="email" placeholder="you@example.com"
                    inputRef={emailRef} value={email} error={fieldErrors.email}
                    onChange={event => { setEmail(event.target.value); clearFieldError("email"); setError(""); }} />

                <FormField label="Password" type="password" autoComplete="current-password" placeholder="Your password"
                    inputRef={passwordRef} value={password} error={fieldErrors.password}
                    onChange={event => { setPassword(event.target.value); clearFieldError("password"); setError(""); }} />

                <button type="submit" className="btn-primary mt-1 w-full" disabled={submitting}>
                    {submitting ? "Logging in..." : "Log in"}
                    {!submitting && <Icon d={ICONS.arrowRight} className="size-[18px]" />}
                </button>

                {/* Errors from the server appear right below the form */}
                {error && (
                    <div className="form-alert" role="alert">
                        <Icon d={ICONS.alert} className="mt-0.5 size-[18px] shrink-0" />
                        <span>
                            {error}{" "}
                            {errorStatus === 404 && (
                                <Link to="/signup" state={{ email }} className="font-semibold underline underline-offset-2">Sign up</Link>
                            )}
                        </span>
                    </div>
                )}
            </form>
        </AuthLayout>
    );
}

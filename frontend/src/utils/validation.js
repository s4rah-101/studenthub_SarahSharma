// Checks done in the browser before a request is sent, so the user
// sees what to fix straight away (the server checks again).

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateEmail(email) {
    if (!email.trim()) return "Email is required.";
    if (!EMAIL_PATTERN.test(email.trim())) return "Enter a valid email address, like name@example.com.";
    return "";
}

export function validatePassword(password) {
    if (!password) return "Password is required.";
    if (password.length < 6) return "Password must be at least 6 characters.";
    return "";
}

export function validateName(name) {
    if (!name.trim()) return "Name is required.";
    if (name.trim().length > 50) return "Name can be at most 50 characters.";
    return "";
}

// Removes empty messages: { email: "", password: "Too short" } -> { password: "Too short" }
export function onlyErrors(errors) {
    return Object.fromEntries(Object.entries(errors).filter(([, message]) => message));
}

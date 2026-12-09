import { useRef, useState } from "react";
import Icon, { ICONS } from "../Icon";
import PanelTitle from "./PanelTitle";
import { useToast } from "../Toaster";
import { asList, useLocalStorage } from "../../hooks/useLocalStorage";
import { insertAt, newId, userKey } from "../../utils/storage";
import { useAuth } from "../../context/AuthContext";

const LINK_KEY = "studenthub_links";
const LINK_COLORS = ["bg-sky", "bg-butter", "bg-sage", "bg-lilac"];

// Turns what the user typed into a safe web address, or null.
// "github.com" becomes "https://github.com/". Only http(s) is allowed,
// so things like "javascript:..." can never be saved as a link.
export function normalizeUrl(raw) {
    let value = String(raw).trim();
    if (!value) return null;

    if (!/^https?:\/\//i.test(value)) {
        if (/^[a-z][a-z0-9+.-]*:(?!\d)/i.test(value)) return null; // some other scheme
        value = "https://" + value;
    }

    try {
        const url = new URL(value);
        const validHost = url.hostname === "localhost" || url.hostname.includes(".");
        return (url.protocol === "http:" || url.protocol === "https:") && validHost ? url.href : null;
    } catch {
        return null;
    }
}

// Skip anything in storage that isn't a valid saved link
const cleanLinks = value => asList(value)?.filter(link => link && link.id && typeof link.name === "string" && normalizeUrl(link.url));

// Save a name + web address as a bookmark card that opens in a new tab
export default function QuickLinks() {
    const showToast = useToast();
    const { user } = useAuth();
    const [links, setLinks] = useLocalStorage(userKey(LINK_KEY, user?._id), [], cleanLinks);
    const [name, setName] = useState("");
    const [address, setAddress] = useState("");
    const [error, setError] = useState("");
    const nameRef = useRef(null);
    const addressRef = useRef(null);

    function saveLink(event) {
        event.preventDefault();
        const cleanName = name.trim();
        const url = normalizeUrl(address);

        if (!cleanName) {
            setError("Give the link a name.");
            nameRef.current.focus();
            return;
        }
        if (!url) {
            setError("That doesn't look like a web address, e.g. github.com");
            addressRef.current.focus();
            return;
        }

        setLinks(list => [{ id: newId(), name: cleanName, url }, ...list]);
        setName("");
        setAddress("");
        setError("");
        showToast("Link saved");
    }

    function deleteLink(link) {
        const index = links.findIndex(l => l.id === link.id);
        setLinks(list => list.filter(l => l.id !== link.id));
        showToast("Link deleted", {
            label: "Undo",
            onClick: () => setLinks(list => insertAt(list, link, index))
        });
    }

    return (
        <div className="panel" id="links">

            <PanelTitle icon={ICONS.link} color="bg-sky">Quick Links</PanelTitle>

            <form onSubmit={saveLink} className="flex flex-col gap-2.5" noValidate>
                <label htmlFor="linkName" className="sr-only">Link name</label>
                <input id="linkName" ref={nameRef} type="text" placeholder="Name, e.g. College portal" className="field h-[46px] py-2.5"
                    maxLength={40} autoComplete="off" value={name}
                    onChange={event => { setName(event.target.value); setError(""); }} />

                <label htmlFor="linkUrl" className="sr-only">Link address</label>
                <input id="linkUrl" ref={addressRef} type="url" inputMode="url" placeholder="Address, e.g. github.com" className="field h-[46px] py-2.5"
                    maxLength={300} autoComplete="off" value={address}
                    onChange={event => { setAddress(event.target.value); setError(""); }} />

                <button type="submit" className="btn-dark h-[46px]">Save Link</button>
            </form>

            <p className="mt-2 text-sm text-accent empty:hidden" role="alert">{error}</p>

            <ul className="mt-5 flex flex-col gap-2">
                {links.length === 0 && <li className="empty-message mt-0">No links yet. Save the sites you open every day.</li>}

                {links.map((link, index) => (
                    <li key={link.id} className="group flex items-center gap-2 rounded-xl border border-line py-2 pr-2 pl-2.5 transition duration-300 hover:border-muted starting:-translate-y-2 starting:opacity-0">
                        <a href={link.url} target="_blank" rel="noopener noreferrer" className="flex min-w-0 flex-1 items-center gap-3">
                            <span className={"grid size-9 shrink-0 place-items-center rounded-lg font-display text-lg font-semibold text-coal " + LINK_COLORS[index % LINK_COLORS.length]}>
                                {link.name.charAt(0).toUpperCase()}
                            </span>
                            <span className="min-w-0 flex-1">
                                <span className="block truncate font-medium">{link.name}</span>
                                <span className="block truncate text-sm text-muted">{new URL(link.url).hostname.replace(/^www\./, "")}</span>
                            </span>
                            <Icon d={ICONS.external} className="size-4 shrink-0 opacity-0 transition group-hover:opacity-50" />
                        </a>

                        <button type="button" className="icon-btn" aria-label={"Delete link: " + link.name} onClick={() => deleteLink(link)}>
                            <Icon d={ICONS.close} />
                        </button>
                    </li>
                ))}
            </ul>

        </div>
    );
}

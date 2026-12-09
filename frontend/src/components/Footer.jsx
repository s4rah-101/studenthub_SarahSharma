import { Link } from "react-router-dom";

const linkClass = "mb-2.5 block w-fit text-muted transition-colors hover:text-accent";

// Site-wide footer, the same on every page
export default function Footer() {
    return (
        <footer className="border-t border-line bg-surface px-[8%] pt-[70px] pb-9">

            <div className="mx-auto grid max-w-6xl gap-10 sm:grid-cols-3">

                <div>
                    <h3 className="mb-4 text-xl font-semibold">StudentHub</h3>
                    <p className="text-muted">Your Academic Command Center.</p>
                </div>

                <div>
                    <h3 className="mb-4 text-xl font-semibold">Product</h3>
                    <Link className={linkClass} to="/">Home</Link>
                    <Link className={linkClass} to="/dashboard">Dashboard</Link>
                    <Link className={linkClass} to="/analytics">Analytics</Link>
                    <Link className={linkClass} to="/about">About</Link>
                </div>

                <div>
                    <h3 className="mb-4 text-xl font-semibold">Elsewhere</h3>
                    <a className={linkClass} href="https://github.com/s4rah-101">GitHub</a>
                    <a className={linkClass} href="https://github.com/s4rah-101/studenthub_SarahSharma">Source Code</a>
                </div>

            </div>

            <div className="mx-auto mt-10 max-w-6xl border-t border-line pt-5 text-center text-[.9rem] text-muted">
                © 2026 StudentHub &middot; Built by Sarah Sharma
            </div>

        </footer>
    );
}

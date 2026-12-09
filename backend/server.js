// StudentHub backend entry point.
//  - Locally:   `npm run dev` connects to MongoDB and listens on PORT (5000).
//  - On Vercel: the exported app runs as a serverless function (see vercel.json),
//               and Vercel handles the listening.

require("dotenv").config({ quiet: true });

const app = require("./app");
const connectDB = require("./config/db");

if (!process.env.JWT_SECRET) {
    console.error("JWT_SECRET is not set. Add it to backend/.env (see .env.example).");
    if (!process.env.VERCEL) process.exit(1);
}

// Keep this for local development (Vercel sets VERCEL=1)
if (!process.env.VERCEL && require.main === module) {
    const PORT = process.env.PORT || 5000;

    connectDB()
        .then(() => {
            app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
        })
        .catch(error => {
            console.error("Could not connect to MongoDB:", error.message);
            process.exit(1);
        });
}

module.exports = app;

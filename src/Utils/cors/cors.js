// PORT=5005
export function corsOptions() {
    const whitelist = process.env.WHITELISTED_DOMAINS ? process.env.WHITELISTED_DOMAINS.split(",") : [];

    // Add default development origins
    const defaultAllowed = ["http://localhost:5173", "http://localhost:3000", "http://localhost:5005", "http://localhost:5174", "http://localhost:5175", "http://localhost:5176"];
    const allAllowed = [...new Set([...whitelist, ...defaultAllowed])];

    const corsOptions = {
        origin: function (origin, callback) {
            if (!origin) {
                return callback(null, true);
            }
            if (allAllowed.includes(origin)) {
                callback(null, true);
            } else {
                console.error(`CORS Blocked: ${origin}`);
                callback(new Error("Not allowed by CORS"));
            }
        },
    };
    return corsOptions;
}
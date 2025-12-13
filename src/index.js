//ANCHOR - index.js
import "./config/env.config.js";

import express from "express";
import bootstrap from "./app.controller.js";

export const app = express();

const PORT = process.env.PORT || 5005;

bootstrap(app, express);

// Start the server
app.listen(PORT, () => {
    console.log(`Server is running on port successfully 🚀 ${PORT}`);
});

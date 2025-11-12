import express from "express";
import dotenv from "dotenv";
import bootstrap from "./src/app.controller.js";

dotenv.config();
export const app = express();

const PORT = process.env.PORT || 5005;

bootstrap(app, express);

// Start the server
app.listen(PORT, () => {
    console.log(`Server is running on port successfully 🚀 ${PORT}`);
});

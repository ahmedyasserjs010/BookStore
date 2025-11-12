// app.controller.js
import cors from "cors";
import userRouter from "./Modules/User/User.controller.js";
import authRouter from "./Modules/Auth/Auth.controller.js";
import connectDB from "./DB/DB.Connection.js";
import { globalErrorHandler } from "./Utils/globalError.utils.js";
import bookRouter from "./Modules/Books/Books.controller.js";


const bootstrap = async (app, express) => {
    // ANCHOR - Application level Middleware
    app.use(cors());
    app.use(express.json()); // - express.json => it use to parse json data
    app.use(express.urlencoded({ extended: true }));

    //ANCHOR - connectDB
    await connectDB();

    //ANCHOR - Routes
    app.use("/api/user", userRouter);
    app.use("/api/auth", authRouter);
    app.use("/api/books", bookRouter);

    app.all('/*dummy', (req, res, next) => {
        return next(new Error("Route not found", { cause: 404 }));
    });

    //ANCHOR - Global middlewares Error
    app.use(globalErrorHandler);
};

export default bootstrap;
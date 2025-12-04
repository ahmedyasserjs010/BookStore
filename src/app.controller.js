// app.controller.js
import cors from "cors";
import userRouter from "./Modules/User/User.controller.js";
import authRouter from "./Modules/Auth/Auth.controller.js";
import discountSettingsRouter from "./Modules/DiscountSettings/DiscountSettings.controller.js";
import discountRouter from "./Modules/Discount/Discount.controller.js";
import connectDB from "./DB/DB.Connection.js";
import { globalErrorHandler } from "./Utils/globalError.utils.js";
import productsRouter from "./Modules/Products/Products.controller.js";
import categoryRouter from "./Modules/Category/Category.controller.js";
import subCategoryRouter from "./Modules/supCategory/subCategory.controller.js";
import cartRouter from "./Modules/Cart/Cart.controller.js";
import wishlistRouter from "./Modules/Wishlist/Wishlist.controller.js";
import sliderRouter from "./Modules/Slider/Slider.controller.js";
import discountScheduler from "./Utils/Discount/discountScheduler.utils.js";
import statisticsController from "./Modules/DashboardInfo/Statistics.controller.js";
import questionsAnswersRouter from "./Modules/QuestionsAnswers/QuestionsAnswers.controller.js";
import storeDescriptionRouter from "./Modules/StoreDescription/StoreDescription.controller.js";
import shippingAndReturnsRouter from "./Modules/ShippingAndReturns/ShippingAndReturns.controller.js";
import termsOfUseRouter from "./Modules/TermsOfUse/TermsOfUse.controller.js";
import privacyPolicyRouter from "./Modules/PrivacyPolicy/PrivacyPolicy.controller.js";
import { corsOptions } from "./Utils/cors/cors.js";

const bootstrap = async (app, express) => {
    // ANCHOR - Application level Middleware
    app.use(cors(corsOptions()));
    app.use(express.json()); // - express.json => it use to parse json data
    app.use(express.urlencoded({ extended: true }));

    //ANCHOR - connectDB
    await connectDB();
    //ANCHOR - Discount Scheduler
    await discountScheduler.applyDiscountsOnStartup();
    discountScheduler.startDiscountScheduler();

    //ANCHOR - Routes
    app.use("/api/user", userRouter);
    app.use("/api/auth", authRouter);
    app.use("/api/products", productsRouter);
    app.use("/api/category", categoryRouter);
    app.use("/api/subCategory", subCategoryRouter);
    app.use("/api/discountSettings", discountSettingsRouter);
    app.use("/api/discounts", discountRouter);
    app.use("/api/cart", cartRouter);
    app.use("/api/wishlist", wishlistRouter);
    app.use("/api/slider", sliderRouter);
    app.use("/api/statistics", statisticsController);
    app.use("/api/qa", questionsAnswersRouter);
    app.use("/api/description", storeDescriptionRouter);
    app.use("/api/shipping-returns", shippingAndReturnsRouter);
    app.use("/api/terms-of-use", termsOfUseRouter);
    app.use("/api/privacy-policy", privacyPolicyRouter);

    app.all('/*dummy', (req, res, next) => {
        return next(new Error("Route not found", { cause: 404 }));
    });

    //ANCHOR - Global middlewares Error
    app.use(globalErrorHandler);
};

export default bootstrap;
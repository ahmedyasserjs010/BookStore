//ANCHOR - globalErrorHandler
export const globalErrorHandler = (error, req, res, next) => {
    const statusCode = error.cause || 500;

    return res.status(statusCode).json({
        message: "Something went wrong",
        error: error.message,
        stack: process.env.NODE_ENV === "development" ? error.stack : undefined,
    });
}
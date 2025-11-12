// NOTE - ⁡⁢⁣⁣ asyncHandler.util.js ==> that use ⁡⁣⁢⁣to handle unexpected errors⁡ ⁡⁣⁣⁢in Vertions that Before express Version 5⁡
// export const asyncHandler = (fn) => {
//     return (req, res, next) => {
//         fn(req, res, next).catch((err) => {
//             return next(
//                 new Error(err.message, { cause: err.cause })
//             );
//         })
//     }
// }; 

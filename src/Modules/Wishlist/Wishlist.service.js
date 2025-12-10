import WishlistModel from "../../DB/models/Wishlist.model.js";
import ProductsModel from "../../DB/models/Products.model.js";
import { successResponse } from "../../Utils/successResponse.utils.js";
import { findOne, findOneAndUpdate } from "../../DB/DB.Service.js";

/* ============================================================
   ✔ ADD TO WISHLIST
============================================================ */
export const addToWishlist = async (req, res, next) => {
    const { productId } = req.body;
    const userId = req.user._id;

    // ✅ Check if product exists
    const product = await findOne({
        model: ProductsModel,
        filter: { _id: productId }
    });

    if (!product) {
        return next(new Error("المنتج غير موجود", { cause: 404 }));
    }

    // ✅ Find user's wishlist
    let wishlist = await findOne({
        model: WishlistModel,
        filter: { user: userId }
    });

    // ✅ If wishlist doesn't exist, create new one
    if (!wishlist) {
        wishlist = await WishlistModel.create({
            user: userId,
            books: [productId]
        });
    } else {
        // ✅ Check if product already exists in wishlist
        const productExists = wishlist.books.some(
            book => book.toString() === productId
        );

        if (productExists) {
            return next(new Error("المنتج موجود بالفعل في المفضلة", { cause: 400 }));
        }

        // ✅ Add product to wishlist
        wishlist.books.push(productId);
        await wishlist.save();
    }

    // ✅ Populate product details
    await wishlist.populate('books');

    return successResponse({
        res,
        statusCode: 200,
        message: "تمت إضافة المنتج إلى المفضلة بنجاح ❤️",
        data: { wishlist },
    });
};

/* ============================================================
   ✔ GET USER WISHLIST
============================================================ */
export const getUserWishlist = async (req, res, next) => {
    const userId = req.user._id;

    // ✅ Find user's wishlist with populated products
    const wishlist = await WishlistModel.findOne({ user: userId })
        .populate({
            path: 'books',
            select: 'name price images priceAfterDiscount discountAmountProduct mainQuantity quantityToClient category subCategory',
            populate: [
                { path: 'category', select: 'name' },
                { path: 'subCategory', select: 'name' }
            ]
        });

    if (!wishlist) {
        return successResponse({
            res,
            statusCode: 200,
            message: "المفضلة فارغة",
            data: { wishlist: { books: [] } },
        });
    }

    return successResponse({
        res,
        statusCode: 200,
        message: "تم جلب المفضلة بنجاح",
        data: { wishlist },
    });
};

/* ============================================================
   ✔ REMOVE FROM WISHLIST
============================================================ */
export const removeFromWishlist = async (req, res, next) => {
    const { productId } = req.params;
    const userId = req.user._id;

    // ✅ Find user's wishlist
    const wishlist = await findOne({
        model: WishlistModel,
        filter: { user: userId }
    });

    if (!wishlist) {
        return next(new Error("المفضلة غير موجودة", { cause: 404 }));
    }

    // ✅ Check if product exists in wishlist
    const productIndex = wishlist.books.findIndex(
        book => book.toString() === productId
    );

    if (productIndex === -1) {
        return next(new Error("المنتج غير موجود في المفضلة", { cause: 404 }));
    }

    // ✅ Remove product from wishlist
    wishlist.books.splice(productIndex, 1);
    await wishlist.save();

    // ✅ Populate product details
    await wishlist.populate('books');

    return successResponse({
        res,
        statusCode: 200,
        message: "تم إزالة المنتج من المفضلة بنجاح 🗑️",
        data: { wishlist },
    });
};

/* ============================================================
   ✔ CLEAR WISHLIST
============================================================ */
export const clearWishlist = async (req, res, next) => {
    const userId = req.user._id;

    // ✅ Find and clear wishlist
    const wishlist = await findOneAndUpdate({
        model: WishlistModel,
        filter: { user: userId },
        data: { books: [] },
        options: { new: true }
    });

    if (!wishlist) {
        return next(new Error("المفضلة غير موجودة", { cause: 404 }));
    }

    return successResponse({
        res,
        statusCode: 200,
        message: "تم تفريغ المفضلة بنجاح 🧹",
        data: { wishlist },
    });
};

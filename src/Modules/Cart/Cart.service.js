import CartModel from "../../DB/models/Cart.model.js";
import ProductsModel from "../../DB/models/Products.model.js";
import { successResponse } from "../../Utils/successResponse.utils.js";
import { findOne, findOneAndUpdate, deleteOne } from "../../DB/DB.Service.js";

/* ============================================================
   ✔ ADD TO CART
============================================================ */
export const addToCart = async (req, res, next) => {
    const { productId, quantity = 1 } = req.body;
    const userId = req.user._id;

    // ✅ Check if product exists
    const product = await findOne({
        model: ProductsModel,
        filter: { _id: productId }
    });

    if (!product) {
        return next(new Error("المنتج غير موجود", { cause: 404 }));
    }

    // ✅ Check if product is in stock
    if (product.mainQuantity < quantity) {
        return next(new Error(`متاح فقط ${product.mainQuantity} قطعة في المخزون`, { cause: 400 }));
    }

    // ✅ Check quantityToClient limit
    if (product.quantityToClient && quantity > product.quantityToClient) {
        return next(new Error(`الحد الأقصى للعميل ${product.quantityToClient} قطعة`, { cause: 400 }));
    }

    // ✅ Find user's cart
    let cart = await findOne({
        model: CartModel,
        filter: { user: userId }
    });

    // ✅ If cart doesn't exist, create new one
    if (!cart) {
        cart = await CartModel.create({
            user: userId,
            items: [{ Products: productId, quantity }]
        });
    } else {
        // ✅ Check if product already exists in cart
        const existingItem = cart.items.find(
            item => item.Products.toString() === productId
        );

        if (existingItem) {
            // ✅ Update quantity
            const newQuantity = existingItem.quantity + quantity;

            if (product.mainQuantity < newQuantity) {
                return next(new Error(`لا يمكن إضافة المزيد. متاح فقط ${product.mainQuantity} قطعة`, { cause: 400 }));
            }

            if (product.quantityToClient && newQuantity > product.quantityToClient) {
                return next(new Error(`لا يمكن إضافة المزيد. الحد الأقصى ${product.quantityToClient} قطعة`, { cause: 400 }));
            }

            existingItem.quantity = newQuantity;
        } else {
            // ✅ Add new item to cart
            cart.items.push({ Products: productId, quantity });
        }

        await cart.save();
    }

    // ✅ Populate product details
    await cart.populate('items.Products');

    return successResponse({
        res,
        statusCode: 200,
        message: "تمت إضافة المنتج إلى السلة بنجاح 🛒",
        data: { cart },
    });
};

/* ============================================================
   ✔ GET USER CART
============================================================ */
export const getUserCart = async (req, res, next) => {
    const userId = req.user._id;

    // ✅ Find user's cart with populated products
    const cart = await CartModel.findOne({ user: userId })
        .populate({
            path: 'items.Products',
            select: 'name price images priceAfterDiscount discountAmountProduct mainQuantity quantityToClient category subCategory',
            populate: [
                { path: 'category', select: 'name' },
                { path: 'subCategory', select: 'name' }
            ]
        });

    if (!cart) {
        return successResponse({
            res,
            statusCode: 200,
            message: "السلة فارغة",
            data: { cart: { items: [] } },
        });
    }

    // ✅ Filter out items with deleted products (where Products is null)
    const originalLength = cart.items.length;
    cart.items = cart.items.filter(item => item.Products !== null);

    // ✅ Save cart if any items were removed
    if (cart.items.length !== originalLength) {
        await cart.save();
        console.log(`🧹 Cleaned ${originalLength - cart.items.length} deleted product(s) from cart`);
    }

    return successResponse({
        res,
        statusCode: 200,
        message: "تم جلب السلة بنجاح",
        data: { cart },
    });
};

/* ============================================================
   ✔ UPDATE CART ITEM QUANTITY
============================================================ */
export const updateCartItemQuantity = async (req, res, next) => {
    const { productId, quantity } = req.body;
    const userId = req.user._id;

    // ✅ Check if product exists
    const product = await findOne({
        model: ProductsModel,
        filter: { _id: productId }
    });

    if (!product) {
        return next(new Error("المنتج غير موجود", { cause: 404 }));
    }

    // ✅ Check if requested quantity is available
    if (product.mainQuantity < quantity) {
        return next(new Error(`متاح فقط ${product.mainQuantity} قطعة في المخزون`, { cause: 400 }));
    }

    // ✅ Check quantityToClient limit
    if (product.quantityToClient && quantity > product.quantityToClient) {
        return next(new Error(`الحد الأقصى للعميل ${product.quantityToClient} قطعة`, { cause: 400 }));
    }

    // ✅ Find user's cart
    const cart = await findOne({
        model: CartModel,
        filter: { user: userId }
    });

    if (!cart) {
        return next(new Error("السلة غير موجودة", { cause: 404 }));
    }

    // ✅ Check if product exists in cart
    const existingItem = cart.items.find(
        item => item.Products.toString() === productId
    );

    if (!existingItem) {
        return next(new Error("المنتج غير موجود في السلة", { cause: 404 }));
    }

    // ✅ Update quantity
    existingItem.quantity = quantity;
    await cart.save();

    // ✅ Populate product details
    await cart.populate('items.Products');

    return successResponse({
        res,
        statusCode: 200,
        message: "تم تحديث السلة بنجاح 🔄",
        data: { cart },
    });
};

/* ============================================================
   ✔ REMOVE FROM CART
============================================================ */
export const removeFromCart = async (req, res, next) => {
    const { productId } = req.params;
    const userId = req.user._id;

    // ✅ Find user's cart
    const cart = await findOne({
        model: CartModel,
        filter: { user: userId }
    });

    if (!cart) {
        return next(new Error("السلة غير موجودة", { cause: 404 }));
    }

    // ✅ Check if product exists in cart
    const itemIndex = cart.items.findIndex(
        item => item.Products.toString() === productId
    );

    if (itemIndex === -1) {
        return next(new Error("المنتج غير موجود في السلة", { cause: 404 }));
    }

    // ✅ Remove item from cart
    cart.items.splice(itemIndex, 1);
    await cart.save();

    // ✅ Populate product details
    await cart.populate('items.Products');

    return successResponse({
        res,
        statusCode: 200,
        message: "تم إزالة المنتج من السلة بنجاح 🗑️",
        data: { cart },
    });
};

/* ============================================================
   ✔ CLEAR CART
============================================================ */
export const clearCart = async (req, res, next) => {
    const userId = req.user._id;

    // ✅ Find and clear cart
    const cart = await findOneAndUpdate({
        model: CartModel,
        filter: { user: userId },
        data: { items: [] },
        options: { new: true }
    });

    if (!cart) {
        return next(new Error("السلة غير موجودة", { cause: 404 }));
    }

    return successResponse({
        res,
        statusCode: 200,
        message: "تم تفريغ السلة بنجاح 🧹",
        data: { cart },
    });
};

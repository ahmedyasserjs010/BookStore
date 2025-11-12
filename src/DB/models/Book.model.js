
import mongoose from "mongoose";

const BookModel = new mongoose.Schema({
    title: {
        type: String,
        required: true,
    },
    author: {
        type: String,
        required: true,
    },
    description: {
        type: String,
        required: true,
    },
    price: {
        type: Number,
        required: true,
    },
    stock:{
        type: Number,
        required: true,
        default: 0
    },
    isFeatured: {
        type: Boolean,
        default: false,
    },
    isOnSale: {
        type: Boolean,
        default: false,
    },
    discountPercent: {
        type: Boolean,
        default: false,
    },
    coverImage: {
        type: String,
        required: true,
    },
    //ANCHOR - RELATIONSHIPS between books and categories
    category: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Category",
    },
});

export default mongoose.model("Book", BookModel);
import SliderModel from "./Slider.model.js";
import { cloudinary } from "../../Utils/Cloudinary/cloudinary.utils.js";
import { successResponse } from "../../Utils/successResponse.utils.js";

export const getAllSlides = async (req, res, next) => {
    const slides = await SliderModel.find().sort({ order: 1 });
    return successResponse({ res, message: "Slides retrieved successfully", data: { slides } });
};

export const addSlide = async (req, res, next) => {
    console.log('🚀 addSlide called');
    console.log('📦 req.files:', req.files);
    console.log('📦 req.body:', req.body);

    if (!req.files || req.files.length === 0) {
        console.log('❌ No files found in request');
        return next(new Error("At least one image is required", { cause: 400 }));
    }

    console.log('✅ Files found:', req.files.length);
    const { name, order } = req.body;

    const urls = req.files.map(file => file.path);
    const publicIds = req.files.map(file => file.filename);

    const slide = await SliderModel.create({
        url: urls,
        public_id: publicIds,
        name: name || "Slider Image",
        order: order || 0
    });

    return successResponse({
        res,
        message: "Slide added successfully",
        data: { slide },
        statusCode: 201
    });
};

export const updateSlide = async (req, res, next) => {
    const { id } = req.params;
    const { name, order } = req.body;

    const slide = await SliderModel.findById(id);
    if (!slide) {
        return next(new Error("Slide not found", { cause: 404 }));
    }

    if (req.files && req.files.length > 0) {
        const newUrls = req.files.map(file => file.path);
        const newPublicIds = req.files.map(file => file.filename);

        slide.url = [...slide.url, ...newUrls];
        slide.public_id = [...slide.public_id, ...newPublicIds];
    }

    if (name) slide.name = name;
    if (order !== undefined) slide.order = order;

    await slide.save();

    return successResponse({
        res,
        message: "Slide updated successfully",
        data: { slide }
    });
};

export const deleteSlide = async (req, res, next) => {
    const { id } = req.params;
    const slide = await SliderModel.findById(id);

    if (!slide) {
        return next(new Error("Slide not found", { cause: 404 }));
    }

    // حذف جميع الصور من Cloudinary
    for (const publicId of slide.public_id) {
        await cloudinary.uploader.destroy(publicId).catch(() => { });
    }

    await SliderModel.findByIdAndDelete(id);

    return successResponse({ res, message: "Slide deleted successfully" });
};

// دالة جديدة لحذف صورة واحدة فقط من slider معين
export const removeImageFromSlide = async (req, res, next) => {
    const { id } = req.params;
    const { public_id } = req.body;

    if (!public_id) {
        return next(new Error("public_id is required", { cause: 400 }));
    }

    const slide = await SliderModel.findById(id);
    if (!slide) {
        return next(new Error("Slide not found", { cause: 404 }));
    }

    const index = slide.public_id.indexOf(public_id);
    if (index === -1) {
        return next(new Error("Image not found in this slide", { cause: 404 }));
    }

    // حذف من Cloudinary
    await cloudinary.uploader.destroy(public_id).catch(() => { });

    // حذف من المصفوفات
    slide.url.splice(index, 1);
    slide.public_id.splice(index, 1);

    await slide.save();

    return successResponse({
        res,
        message: "Image removed successfully",
        data: { slide }
    });
};

export const reorderSlides = async (req, res, next) => {
    const { slides } = req.body; // Array of { id, order }

    for (const item of slides) {
        await SliderModel.findByIdAndUpdate(item.id, { order: item.order });
    }

    return successResponse({ res, message: "Slides reordered successfully" });
};
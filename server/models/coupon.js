import mongoose from "mongoose";

const couponSchema = new mongoose.Schema({
    code: {
        type: String,
        required: true
    },
    discount: {
        type: Number,
        required: true
    },
    expiry: {
        type: String,
        required: true
    },
    oneTime: {
        type: Boolean,
        required: true,
        default: false
    }
}, { timestamps: true });

export const Coupon = mongoose.model('Coupon', couponSchema);
import mongoose from "mongoose";

const cardSchema = new mongoose.Schema({
    cardId: {
        type: String,
        required: true,
        unique: true
    },
    displayName: {
        type: String,
        required: true
    },
    isActive: {
        type: Boolean,
        required: true,
        default: false
    },
}, { timestamps: true });

export const Card = mongoose.model('Cards', cardSchema);
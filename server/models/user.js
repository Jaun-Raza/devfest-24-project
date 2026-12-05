import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    email: {
        type: String,
        required: true,
        unique: true
    },
    username: {
        type: String,
        required: true,
        unique: true,
    },
    password: {
        type: String,
        required: true
    },
    totalCards: {
        type: Number,
        required: false,
        default: 0
    },
    totalProfiles: {
        type: Number,
        required: false,
        default: 0
    },
    agreeToTerms: {
        type: Boolean,
        required: true,
        default: true,
    },
    verificationLink: String,
    isVerified: {
        type: Boolean,
        default: false
    },
    tokens: {
        type: [Object],
        required: false,
        default: []
    },
    otp: {
        otp: Number,
        expiresAt: String
    },
    city: {
        type: String,
        required: true
    }
}, { timestamps: true });

export const User = mongoose.model('User', userSchema);
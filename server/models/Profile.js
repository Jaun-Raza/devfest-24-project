import mongoose from "mongoose";

const profileSchema = new mongoose.Schema({
    profileId: {
        type: String,
        required: true,
        unique: true
    },
    cardId: {
        type: String,
        default: null
    },
    userId: {
        type: String,
        required: true,
        index: true
    },
    template: {
        type: Number,
        required: true,
        default: 1,
        min: 1,
        max: 3
    },
    isActive: {
        type: Boolean,
        required: true,
        default: false
    },
    isPremium: {
        type: Boolean,
        default: false
    },
    profileDetails: {
        bannerColor: String,
        bannerImage: String,
        backgroundColor: String,
        textColor: String,
        logo: String,
        businessName: String,
        username: String,
        location: String,
        email: String,
        address: String,
        productImages: [String],
        socialLinks: {
            instagram: String,
            facebook: String,
            twitter: String,
            snapchat: String,
            tiktok: String
        },
        websiteLinks: [{
            _id: false,
            title: String,
            url: String
        }],
        paymentMethods: {
            type: mongoose.Schema.Types.Mixed,
            default: {}
        },
        leadForm: {
            enabled: { type: Boolean, default: false },
            title: String,
            buttonLabel: String
        }
    }
}, { timestamps: true, minimize: false });

export const Profile = mongoose.model("Profile", profileSchema);
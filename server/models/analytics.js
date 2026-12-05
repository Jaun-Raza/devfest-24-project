import mongoose from "mongoose";

export const EVENT_TYPES = ["view", "click"];
export const SOURCES = ["nfc", "qr", "direct"];
export const LINK_TYPES = ["instagram", "facebook", "twitter", "snapchat", "tiktok", "website", "email", "phone", "whatsapp", "other"];

const analyticsEventSchema = new mongoose.Schema({
    profileId: {
        type: String,
        required: true
    },
    cardId: {
        type: String,
        default: null
    },
    ownerId: {
        type: String,
        required: true
    },
    type: {
        type: String,
        enum: EVENT_TYPES,
        required: true
    },
    source: {
        type: String,
        enum: SOURCES,
        default: "direct"
    },
    visitorId: {
        type: String,
        required: true
    },
    linkType: {
        type: String,
        enum: LINK_TYPES,
        default: null
    },
    linkLabel: {
        type: String,
        default: null
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
}, { versionKey: false });

analyticsEventSchema.index({ ownerId: 1, createdAt: -1 });
analyticsEventSchema.index({ ownerId: 1, profileId: 1, createdAt: -1 });
analyticsEventSchema.index({ profileId: 1, visitorId: 1, type: 1, createdAt: -1 });

export const AnalyticsEvent = mongoose.model("AnalyticsEvent", analyticsEventSchema);
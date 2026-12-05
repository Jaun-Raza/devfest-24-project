import crypto from "crypto";
import { Profile } from "../models/Profile.js";
import { User } from "../models/user.js";
import { Card } from "../models/card.js";

const HEX_COLOR = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;

const text = (value, max = 200) => (typeof value === "string" ? value.trim().slice(0, max) : "");

const color = (value, fallback) => (typeof value === "string" && HEX_COLOR.test(value.trim()) ? value.trim() : fallback);

const link = (value) => {
    const trimmed = text(value, 2000);
    if (!trimmed) return "";
    return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
};

const image = (value) => {
    const trimmed = text(value, 2000);
    return /^(https?:\/\/|\/)/i.test(trimmed) ? trimmed : "";
};

const sanitizeDetails = (details = {}) => {
    const socials = details.socialLinks || {};
    const paymentMethods = {};

    if (details.paymentMethods && typeof details.paymentMethods === "object") {
        for (const [method, fields] of Object.entries(details.paymentMethods).slice(0, 6)) {
            if (!/^[a-zA-Z0-9]{1,30}$/.test(method) || !fields || typeof fields !== "object") continue;
            const clean = {};
            for (const [key, value] of Object.entries(fields).slice(0, 6)) {
                if (/^[a-zA-Z0-9 ]{1,40}$/.test(key)) {
                    const cleaned = text(String(value), 100);
                    if (cleaned) clean[key] = cleaned;
                }
            }
            if (Object.keys(clean).length) paymentMethods[method] = clean;
        }
    }

    return {
        bannerColor: color(details.bannerColor, "#4F46E5"),
        bannerImage: image(details.bannerImage),
        backgroundColor: color(details.backgroundColor, "#FFFFFF"),
        textColor: color(details.textColor, "#1F2937"),
        logo: image(details.logo),
        businessName: text(details.businessName, 80),
        username: text(details.username, 50),
        location: text(details.location, 100),
        email: text(details.email, 120),
        address: text(details.address, 200),
        productImages: Array.isArray(details.productImages)
            ? details.productImages.map(image).filter(Boolean).slice(0, 10)
            : [],
        socialLinks: {
            instagram: link(socials.instagram),
            facebook: link(socials.facebook),
            twitter: link(socials.twitter),
            snapchat: link(socials.snapchat),
            tiktok: link(socials.tiktok)
        },
        websiteLinks: Array.isArray(details.websiteLinks)
            ? details.websiteLinks
                .map((item) => ({ title: text(item?.title, 60), url: link(item?.url) }))
                .filter((item) => item.title && item.url)
                .slice(0, 3)
            : [],
        paymentMethods,
        leadForm: {
            enabled: details.leadForm?.enabled === true,
            title: text(details.leadForm?.title, 60) || "Get in touch",
            buttonLabel: text(details.leadForm?.buttonLabel, 30) || "Send"
        }
    };
};

const getUser = async (req) => {
    const username = req.data?.username;
    if (!username) return null;
    return await User.findOne({ username });
};

const generateProfileId = async () => {
    for (let i = 0; i < 5; i++) {
        const id = crypto.randomBytes(4).toString("hex");
        const exists = await Profile.exists({ profileId: id });
        if (!exists) return id;
    }
    return crypto.randomBytes(8).toString("hex");
};

const parseTemplate = (value) => {
    const template = Number(value);
    return Number.isInteger(template) && template >= 1 && template <= 3 ? template : null;
};

export const getAll = async (req, res) => {
    try {
        const user = await getUser(req);
        if (!user) return res.status(401).json({ success: false, error: "Unauthorized" });

        const page = Math.max(parseInt(req.body.page) || 1, 1);
        const limit = Math.min(Math.max(parseInt(req.body.limit) || 5, 1), 50);
        const filter = { userId: user.email };

        const [profiles, totalItems] = await Promise.all([
            Profile.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
            Profile.countDocuments(filter)
        ]);

        return res.json({
            success: true,
            data: {
                profiles: profiles.map((profile) => ({
                    profileId: profile.profileId,
                    templateNumber: profile.template,
                    createdAt: profile.createdAt,
                    assignedTo: profile.cardId || null
                })),
                currentPage: page,
                totalPages: Math.max(Math.ceil(totalItems / limit), 1),
                totalItems
            }
        });
    } catch (error) {
        return res.status(500).json({ success: false, error: "Failed to fetch profiles" });
    }
};

export const getOne = async (req, res) => {
    try {
        const user = await getUser(req);
        if (!user) return res.status(401).json({ success: false, error: "Unauthorized" });

        const profile = await Profile.findOne({
            profileId: String(req.body.profileId),
            userId: user.email
        }).lean();

        if (!profile) return res.status(404).json({ success: false, error: "Profile not found" });

        return res.json({
            success: true,
            profile: {
                profileId: profile.profileId,
                template: profile.template,
                isPremium: !!profile.isPremium,
                cardId: profile.cardId || null,
                profileDetails: profile.profileDetails
            }
        });
    } catch (error) {
        return res.status(500).json({ success: false, error: "Failed to fetch profile" });
    }
};

export const create = async (req, res) => {
    try {
        const user = await getUser(req);
        if (!user) return res.status(401).json({ success: false, error: "Unauthorized" });

        const template = parseTemplate(req.body.template);
        if (!template) return res.status(400).json({ success: false, error: "Invalid template" });

        const profileDetails = sanitizeDetails(req.body.profileDetails);
        if (!profileDetails.businessName || !profileDetails.username) {
            return res.status(400).json({ success: false, error: "Business name and username are required" });
        }

        const profile = await Profile.create({
            profileId: await generateProfileId(),
            userId: req.data.email,
            template,
            profileDetails
        });

        await User.updateOne({ _id: user._id }, { $inc: { totalProfiles: 1 } });

        return res.status(201).json({ success: true, profileId: profile.profileId });
    } catch (error) {
        return res.status(500).json({ success: false, error: "Failed to create profile" });
    }
};

export const update = async (req, res) => {
    try {
        const user = await getUser(req);
        if (!user) return res.status(401).json({ success: false, error: "Unauthorized" });

        const template = parseTemplate(req.body.template);
        if (!template) return res.status(400).json({ success: false, error: "Invalid template" });

        const profileDetails = sanitizeDetails(req.body.profileDetails);
        if (!profileDetails.businessName || !profileDetails.username) {
            return res.status(400).json({ success: false, error: "Business name and username are required" });
        }

        const profile = await Profile.findOneAndUpdate(
            { profileId: String(req.body.profileId), userId: user.email },
            { $set: { template, profileDetails } },
            { new: true }
        );

        if (!profile) return res.status(404).json({ success: false, error: "Profile not found" });

        return res.json({ success: true, profileId: profile.profileId });
    } catch (error) {
        return res.status(500).json({ success: false, error: "Failed to update profile" });
    }
};

export const remove = async (req, res) => {
    try {
        const user = await getUser(req);
        if (!user) return res.status(401).json({ success: false, error: "Unauthorized" });

        const profile = await Profile.findOneAndDelete({
            profileId: String(req.body.profileId),
            userId: user.email
        });

        if (!profile) return res.status(404).json({ success: false, error: "Profile not found" });

        await User.updateOne({ _id: user._id, totalProfiles: { $gt: 0 } }, { $inc: { totalProfiles: -1 } });

        return res.json({ success: true });
    } catch (error) {
        return res.status(500).json({ success: false, error: "Failed to delete profile" });
    }
};

export const getPublic = async (req, res) => {
    try {
        const key = String(req.params.link);
        const profile = await Profile.findOne({ $or: [{ profileId: key }, { cardId: key }] }).lean();

        if (!profile) return res.status(404).json({ success: false, error: "Profile not found" });

        return res.json({
            success: true,
            profile: {
                profileId: profile.profileId,
                template: profile.template,
                isPremium: !!profile.isPremium,
                profileDetails: profile.profileDetails
            }
        });
    } catch (error) {
        return res.status(500).json({ success: false, error: "Failed to fetch profile" });
    }
};

export async function assignCardToProfile(req, res) {
    try {
        const { profileId, cardId } = req.body;
        const userId = req.data.email;

        const profile = await Profile.findOne({ profileId, userId });

        if (!profile) {
            return res.status(404).json({ error: "Profile not found", success: false });
        }

        await Profile.updateMany(
            { userId, cardId, profileId: { $ne: profileId } },
            { $set: { cardId: null, isActive: false } }
        );

        profile.cardId = cardId;
        profile.isActive = true;

        await profile.save();

        return res.status(200).json({ success: true, profile });
    } catch (error) {
        console.log("Assigning card failed:", error.message);
        return res.status(500).json({ error: "Something went wrong, try again later.", success: false });
    }
}

export async function unassignCardFromProfile(req, res) {
    try {
        const { profileId } = req.body;
        const userId = req.data.email;

        const profile = await Profile.findOne({ profileId, userId });

        if (!profile) {
            return res.status(404).json({ error: "Profile not found", success: false });
        }

        profile.cardId = null;
        profile.isActive = false;

        await profile.save();

        return res.status(200).json({ success: true, profile });
    } catch (error) {
        console.log("Unassigning card failed:", error.message);
        return res.status(500).json({ error: "Something went wrong, try again later.", success: false });
    }
}
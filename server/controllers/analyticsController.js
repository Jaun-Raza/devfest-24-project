import { Profile } from "../models/Profile.js";
import { User } from "../models/user.js";
import { AnalyticsEvent, SOURCES, LINK_TYPES } from "../models/analytics.js";

const DAY = 24 * 60 * 60 * 1000;
const VIEW_DEDUPE_WINDOW = 30 * 60 * 1000;
const RANGES = ["today", "7d", "30d", "all"];
const INTERVALS = { day: "%Y-%m-%d", week: "%G-W%V", month: "%Y-%m" };
const KEY_PATTERN = /^[a-zA-Z0-9_-]{1,100}$/;
const VISITOR_PATTERN = /^[a-zA-Z0-9-]{8,64}$/;
const PROFILE_ID_PATTERN = /^[a-zA-Z0-9]{1,40}$/;

const getUser = async (req) => {
    const username = req.data?.username;
    if (!username) return null;
    return await User.findOne({ username });
};

const parseOffset = (value) => {
    const offset = Number(value);
    return Number.isInteger(offset) && offset >= -840 && offset <= 840 ? offset : 0;
};

const offsetToString = (tzOffset) => {
    const minutes = -tzOffset;
    const sign = minutes >= 0 ? "+" : "-";
    const abs = Math.abs(minutes);
    return `${sign}${String(Math.floor(abs / 60)).padStart(2, "0")}:${String(abs % 60).padStart(2, "0")}`;
};

const dayKey = (utcMs, tzOffset) => new Date(utcMs - tzOffset * 60000).toISOString().slice(0, 10);

const rangeStart = (range, tzOffset) => {
    if (range === "all") return null;
    const offsetMs = -tzOffset * 60000;
    const local = Date.now() + offsetMs;
    const startOfToday = local - (local % DAY) - offsetMs;
    const daysBack = { today: 0, "7d": 6, "30d": 29 }[range];
    return startOfToday - daysBack * DAY;
};

const fillDays = (series, startMs, tzOffset) => {
    if (!series.length && startMs === null) return [];
    const lookup = new Map(series.map((item) => [item.period, item]));
    const from = startMs ?? Date.parse(`${series[0].period}T00:00:00Z`) + tzOffset * 60000;
    const filled = [];
    for (let time = from; time <= Date.now(); time += DAY) {
        const key = dayKey(time, tzOffset);
        filled.push(lookup.get(key) || { period: key, views: 0, clicks: 0 });
    }
    return filled;
};

const resolveProfile = async (key) => {
    return await Profile.findOne({ $or: [{ profileId: key }, { cardId: key }] })
        .select("profileId cardId userId")
        .lean();
};

export const track = async (req, res) => {
    try {
        const { link, type, source, visitorId, linkType, linkLabel } = req.body || {};

        if (typeof link !== "string" || !KEY_PATTERN.test(link)) {
            return res.status(400).json({ success: false, error: "Invalid link" });
        }
        if (type !== "view" && type !== "click") {
            return res.status(400).json({ success: false, error: "Invalid event type" });
        }
        if (typeof visitorId !== "string" || !VISITOR_PATTERN.test(visitorId)) {
            return res.status(400).json({ success: false, error: "Invalid visitor" });
        }

        const cleanSource = SOURCES.includes(source) ? source : "direct";

        let cleanLinkType = null;
        let cleanLabel = null;
        if (type === "click") {
            if (!LINK_TYPES.includes(linkType)) {
                return res.status(400).json({ success: false, error: "Invalid link type" });
            }
            cleanLinkType = linkType;
            cleanLabel = linkType === "website" && typeof linkLabel === "string" && linkLabel.trim()
                ? linkLabel.trim().slice(0, 60)
                : linkType;
        }

        const profile = await resolveProfile(link);
        if (!profile) return res.status(404).json({ success: false, error: "Profile not found" });

        if (type === "view") {
            const recent = await AnalyticsEvent.exists({
                profileId: profile.profileId,
                visitorId,
                type: "view",
                createdAt: { $gte: new Date(Date.now() - VIEW_DEDUPE_WINDOW) }
            });
            if (recent) return res.json({ success: true, duplicate: true });
        }

        await AnalyticsEvent.create({
            profileId: profile.profileId,
            cardId: profile.cardId || null,
            ownerId: profile.userId,
            type,
            source: cleanSource,
            visitorId,
            linkType: cleanLinkType,
            linkLabel: cleanLabel
        });

        return res.status(201).json({ success: true });
    } catch (error) {
        return res.status(500).json({ success: false, error: "Failed to track event" });
    }
};

export const getOverview = async (req, res) => {
    try {
        const user = await getUser(req);
        if (!user) return res.status(401).json({ success: false, error: "Unauthorized" });

        const range = RANGES.includes(req.body.range) ? req.body.range : "7d";
        const interval = INTERVALS[req.body.interval] ? req.body.interval : "day";
        const tzOffset = parseOffset(req.body.tzOffset);
        const profileId = req.body.profileId && req.body.profileId !== "all" ? String(req.body.profileId) : null;

        if (profileId) {
            if (!PROFILE_ID_PATTERN.test(profileId)) {
                return res.status(400).json({ success: false, error: "Invalid profile" });
            }
            const owned = await Profile.exists({ profileId, userId: user.email });
            if (!owned) return res.status(404).json({ success: false, error: "Profile not found" });
        }

        const startMs = rangeStart(range, tzOffset);
        const match = { ownerId: user.email };
        if (profileId) match.profileId = profileId;
        if (startMs !== null) match.createdAt = { $gte: new Date(startMs) };

        const isView = { $cond: [{ $eq: ["$type", "view"] }, 1, 0] };
        const isClick = { $cond: [{ $eq: ["$type", "click"] }, 1, 0] };

        const [result] = await AnalyticsEvent.aggregate([
            { $match: match },
            {
                $facet: {
                    totals: [
                        { $group: { _id: "$type", count: { $sum: 1 } } }
                    ],
                    unique: [
                        { $match: { type: "view" } },
                        { $group: { _id: "$visitorId" } },
                        { $count: "count" }
                    ],
                    sources: [
                        { $match: { type: "view" } },
                        { $group: { _id: "$source", count: { $sum: 1 } } }
                    ],
                    series: [
                        {
                            $group: {
                                _id: {
                                    $dateToString: {
                                        format: INTERVALS[interval],
                                        date: "$createdAt",
                                        timezone: offsetToString(tzOffset)
                                    }
                                },
                                views: { $sum: isView },
                                clicks: { $sum: isClick }
                            }
                        },
                        { $sort: { _id: 1 } }
                    ],
                    clickBreakdown: [
                        { $match: { type: "click" } },
                        { $group: { _id: "$linkType", count: { $sum: 1 } } },
                        { $sort: { count: -1 } }
                    ],
                    topLinks: [
                        { $match: { type: "click" } },
                        { $group: { _id: { linkType: "$linkType", label: "$linkLabel" }, count: { $sum: 1 } } },
                        { $sort: { count: -1 } },
                        { $limit: 5 }
                    ],
                    topProfiles: [
                        { $group: { _id: "$profileId", views: { $sum: isView }, clicks: { $sum: isClick } } },
                        { $sort: { views: -1, clicks: -1 } },
                        { $limit: 5 },
                        {
                            $lookup: {
                                from: Profile.collection.name,
                                localField: "_id",
                                foreignField: "profileId",
                                as: "profile"
                            }
                        },
                        { $unwind: { path: "$profile", preserveNullAndEmptyArrays: true } },
                        {
                            $project: {
                                _id: 0,
                                profileId: "$_id",
                                name: "$profile.profileDetails.businessName",
                                cardId: "$profile.cardId",
                                views: 1,
                                clicks: 1
                            }
                        }
                    ]
                }
            }
        ]);

        const totalsByType = Object.fromEntries(result.totals.map((item) => [item._id, item.count]));
        const sourceCounts = Object.fromEntries(result.sources.map((item) => [item._id, item.count]));
        const views = totalsByType.view || 0;

        const sources = SOURCES.map((source) => {
            const count = sourceCounts[source] || 0;
            return { source, count, percentage: views ? Math.round((count / views) * 1000) / 10 : 0 };
        });

        const series = result.series.map((item) => ({ period: item._id, views: item.views, clicks: item.clicks }));

        const ownedProfiles = await Profile.find({ userId: user.email })
            .sort({ createdAt: -1 })
            .select("profileId profileDetails.businessName")
            .lean();

        return res.json({
            success: true,
            data: {
                totals: {
                    views,
                    uniqueVisitors: result.unique[0]?.count || 0,
                    clicks: totalsByType.click || 0,
                    nfc: sourceCounts.nfc || 0,
                    qr: sourceCounts.qr || 0,
                    direct: sourceCounts.direct || 0
                },
                sources,
                series: interval === "day" ? fillDays(series, startMs, tzOffset) : series,
                clickBreakdown: result.clickBreakdown.map((item) => ({ linkType: item._id, count: item.count })),
                topLinks: result.topLinks.map((item) => ({
                    linkType: item._id.linkType,
                    label: item._id.label,
                    count: item.count
                })),
                topProfiles: result.topProfiles.map((item) => ({
                    ...item,
                    name: item.name || item.profileId,
                    cardId: item.cardId || null
                })),
                profiles: ownedProfiles.map((profile) => ({
                    profileId: profile.profileId,
                    name: profile.profileDetails?.businessName || profile.profileId
                }))
            }
        });
    } catch (error) {
        return res.status(500).json({ success: false, error: "Failed to fetch analytics" });
    }
};
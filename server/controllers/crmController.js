import { Profile } from "../models/Profile.js";
import { User } from "../models/user.js";
import { Lead, LEAD_STATUSES } from "../models/lead.js";

const WEEK = 7 * 24 * 60 * 60 * 1000;
const SUBMIT_WINDOW = 10 * 60 * 1000;
const SUBMIT_LIMIT = 5;
const submissions = new Map();

const text = (value, max = 200) => (typeof value === "string" ? value.trim().slice(0, max) : "");

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const parseDate = (value) => {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? null : date;
};

const getUser = async (req) => {
    const username = req.data?.username;
    if (!username) return null;
    return await User.findOne({ username });
};

const serializeLead = (lead) => ({
    leadId: String(lead._id),
    profileId: lead.profileId,
    name: lead.name,
    email: lead.email,
    phone: lead.phone,
    company: lead.company,
    message: lead.message,
    status: lead.status,
    source: lead.source,
    nextFollowUpAt: lead.nextFollowUpAt,
    notes: [...lead.notes]
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .map((note) => ({ noteId: String(note._id), text: note.text, createdAt: note.createdAt })),
    followUps: [...lead.followUps]
        .sort((a, b) => new Date(a.dueAt) - new Date(b.dueAt))
        .map((item) => ({
            followUpId: String(item._id),
            dueAt: item.dueAt,
            note: item.note,
            done: item.done,
            doneAt: item.doneAt
        })),
    createdAt: lead.createdAt,
    updatedAt: lead.updatedAt
});

const readFields = (body, partial = false) => {
    const fields = {
        name: text(body.name, 100),
        email: text(body.email, 120),
        phone: text(body.phone, 30),
        company: text(body.company, 100),
        message: text(body.message, 1000)
    };
    if (partial) {
        for (const key of Object.keys(fields)) {
            if (typeof body[key] !== "string") delete fields[key];
        }
    }
    return fields;
};

const loadLead = async (req, res) => {
    const user = await getUser(req);
    if (!user) {
        res.status(401).json({ success: false, error: "Unauthorized" });
        return null;
    }
    const leadId = String(req.body.leadId || "");
    if (!/^[a-f0-9]{24}$/i.test(leadId)) {
        res.status(400).json({ success: false, error: "Invalid lead" });
        return null;
    }
    const lead = await Lead.findOne({ _id: leadId, ownerId: user.email });
    if (!lead) {
        res.status(404).json({ success: false, error: "Lead not found" });
        return null;
    }
    return lead;
};

const rateLimited = (ip) => {
    const now = Date.now();
    const hits = (submissions.get(ip) || []).filter((time) => now - time < SUBMIT_WINDOW);
    if (hits.length >= SUBMIT_LIMIT) {
        submissions.set(ip, hits);
        return true;
    }
    hits.push(now);
    submissions.set(ip, hits);
    return false;
};

setInterval(() => {
    const now = Date.now();
    for (const [ip, hits] of submissions) {
        const fresh = hits.filter((time) => now - time < SUBMIT_WINDOW);
        if (fresh.length) submissions.set(ip, fresh);
        else submissions.delete(ip);
    }
}, SUBMIT_WINDOW).unref();

export const submitLead = async (req, res) => {
    try {
        const body = req.body || {};
        if (body.website) return res.status(201).json({ success: true });
        if (rateLimited(req.ip)) {
            return res.status(429).json({ success: false, error: "Too many submissions, try again later" });
        }

        const key = text(body.link, 100);
        if (!/^[a-zA-Z0-9_-]{1,100}$/.test(key)) {
            return res.status(400).json({ success: false, error: "Invalid link" });
        }

        const profile = await Profile.findOne({ $or: [{ profileId: key }, { cardId: key }] })
            .select("profileId userId profileDetails.leadForm")
            .lean();
        if (!profile || !profile.profileDetails?.leadForm?.enabled) {
            return res.status(404).json({ success: false, error: "Form is not available" });
        }

        const fields = readFields(body);
        if (!fields.name) return res.status(400).json({ success: false, error: "Name is required" });
        if (!fields.email && !fields.phone) {
            return res.status(400).json({ success: false, error: "Email or phone is required" });
        }
        if (fields.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email)) {
            return res.status(400).json({ success: false, error: "Invalid email" });
        }

        const match = [];
        if (fields.email) match.push({ email: new RegExp(`^${escapeRegex(fields.email)}$`, "i") });
        if (fields.phone) match.push({ phone: fields.phone });

        const existing = await Lead.findOne({ profileId: profile.profileId, ownerId: profile.userId, $or: match });
        if (existing) {
            if (fields.message) existing.notes.push({ text: `Resubmitted: ${fields.message}` });
            else existing.notes.push({ text: "Resubmitted the form" });
            await existing.save();
            return res.status(201).json({ success: true });
        }

        await Lead.create({
            ...fields,
            profileId: profile.profileId,
            ownerId: profile.userId,
            source: "form"
        });

        return res.status(201).json({ success: true });
    } catch (error) {
        return res.status(500).json({ success: false, error: "Failed to submit" });
    }
};

export const getOverview = async (req, res) => {
    try {
        const user = await getUser(req);
        if (!user) return res.status(401).json({ success: false, error: "Unauthorized" });

        const now = new Date();
        const ownerId = user.email;

        const [profiles, byProfile, byStatus, due] = await Promise.all([
            Profile.find({ userId: ownerId }).select("profileId profileDetails.businessName profileDetails.leadForm").sort({ createdAt: -1 }).limit(100).lean(),
            Lead.aggregate([
                { $match: { ownerId } },
                {
                    $group: {
                        _id: "$profileId",
                        total: { $sum: 1 },
                        fresh: { $sum: { $cond: [{ $eq: ["$status", "new"] }, 1, 0] } },
                        due: { $sum: { $cond: [{ $and: [{ $ne: ["$nextFollowUpAt", null] }, { $lte: ["$nextFollowUpAt", now] }] }, 1, 0] } }
                    }
                }
            ]),
            Lead.aggregate([{ $match: { ownerId } }, { $group: { _id: "$status", count: { $sum: 1 } } }]),
            Lead.find({ ownerId, nextFollowUpAt: { $ne: null, $lte: new Date(now.getTime() + WEEK) } })
                .sort({ nextFollowUpAt: 1 })
                .limit(50)
        ]);

        const counts = new Map(byProfile.map((item) => [item._id, item]));
        const names = new Map(profiles.map((profile) => [profile.profileId, profile.profileDetails?.businessName || profile.profileId]));

        const statuses = Object.fromEntries(LEAD_STATUSES.map((status) => [status, 0]));
        for (const item of byStatus) statuses[item._id] = item.count;

        const reminders = due.map((lead) => {
            const next = lead.followUps
                .filter((item) => !item.done)
                .sort((a, b) => a.dueAt - b.dueAt)[0];
            return {
                leadId: String(lead._id),
                followUpId: next ? String(next._id) : "",
                profileId: lead.profileId,
                profileName: names.get(lead.profileId) || lead.profileId,
                name: lead.name,
                note: next?.note || "",
                dueAt: lead.nextFollowUpAt
            };
        });

        return res.json({
            success: true,
            data: {
                statuses,
                totalLeads: Object.values(statuses).reduce((sum, value) => sum + value, 0),
                profiles: profiles.map((profile) => {
                    const stat = counts.get(profile.profileId);
                    return {
                        profileId: profile.profileId,
                        name: profile.profileDetails?.businessName || profile.profileId,
                        formEnabled: !!profile.profileDetails?.leadForm?.enabled,
                        total: stat?.total || 0,
                        fresh: stat?.fresh || 0,
                        due: stat?.due || 0
                    };
                }),
                reminders
            }
        });
    } catch (error) {
        return res.status(500).json({ success: false, error: "Failed to fetch CRM" });
    }
};

export const getLeads = async (req, res) => {
    try {
        const user = await getUser(req);
        if (!user) return res.status(401).json({ success: false, error: "Unauthorized" });

        const profile = await Profile.findOne({ profileId: String(req.body.profileId), userId: user.email })
            .select("profileId profileDetails.businessName profileDetails.leadForm")
            .lean();
        if (!profile) return res.status(404).json({ success: false, error: "Profile not found" });

        const page = Math.max(parseInt(req.body.page) || 1, 1);
        const limit = Math.min(Math.max(parseInt(req.body.limit) || 10, 1), 50);
        const filter = { ownerId: user.email, profileId: profile.profileId };

        if (LEAD_STATUSES.includes(req.body.status)) filter.status = req.body.status;
        if (req.body.due === true) filter.nextFollowUpAt = { $ne: null, $lte: new Date() };

        const search = text(req.body.search, 60);
        if (search) {
            const pattern = new RegExp(escapeRegex(search), "i");
            filter.$or = [{ name: pattern }, { email: pattern }, { phone: pattern }, { company: pattern }];
        }

        const [leads, totalItems] = await Promise.all([
            Lead.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
            Lead.countDocuments(filter)
        ]);

        return res.json({
            success: true,
            data: {
                profile: {
                    profileId: profile.profileId,
                    name: profile.profileDetails?.businessName || profile.profileId,
                    formEnabled: !!profile.profileDetails?.leadForm?.enabled
                },
                leads: leads.map(serializeLead),
                currentPage: page,
                totalPages: Math.max(Math.ceil(totalItems / limit), 1),
                totalItems
            }
        });
    } catch (error) {
        return res.status(500).json({ success: false, error: "Failed to fetch leads" });
    }
};

export const getLead = async (req, res) => {
    try {
        const lead = await loadLead(req, res);
        if (!lead) return;
        return res.json({ success: true, lead: serializeLead(lead) });
    } catch (error) {
        return res.status(500).json({ success: false, error: "Failed to fetch lead" });
    }
};

export const createLead = async (req, res) => {
    try {
        const user = await getUser(req);
        if (!user) return res.status(401).json({ success: false, error: "Unauthorized" });

        const profile = await Profile.exists({ profileId: String(req.body.profileId), userId: user.email });
        if (!profile) return res.status(404).json({ success: false, error: "Profile not found" });

        const fields = readFields(req.body);
        if (!fields.name) return res.status(400).json({ success: false, error: "Name is required" });

        const lead = await Lead.create({
            ...fields,
            profileId: String(req.body.profileId),
            ownerId: user.email,
            status: LEAD_STATUSES.includes(req.body.status) ? req.body.status : "new",
            source: "manual"
        });

        return res.status(201).json({ success: true, lead: serializeLead(lead) });
    } catch (error) {
        return res.status(500).json({ success: false, error: "Failed to create lead" });
    }
};

export const updateLead = async (req, res) => {
    try {
        const lead = await loadLead(req, res);
        if (!lead) return;

        const fields = readFields(req.body, true);
        if (fields.name === "") return res.status(400).json({ success: false, error: "Name is required" });

        Object.assign(lead, fields);
        if (LEAD_STATUSES.includes(req.body.status)) lead.status = req.body.status;

        await lead.save();
        return res.json({ success: true, lead: serializeLead(lead) });
    } catch (error) {
        return res.status(500).json({ success: false, error: "Failed to update lead" });
    }
};

export const deleteLead = async (req, res) => {
    try {
        const lead = await loadLead(req, res);
        if (!lead) return;
        await lead.deleteOne();
        return res.json({ success: true });
    } catch (error) {
        return res.status(500).json({ success: false, error: "Failed to delete lead" });
    }
};

export const addNote = async (req, res) => {
    try {
        const lead = await loadLead(req, res);
        if (!lead) return;

        const value = text(req.body.text, 1000);
        if (!value) return res.status(400).json({ success: false, error: "Note is empty" });

        lead.notes.push({ text: value });
        await lead.save();
        return res.json({ success: true, lead: serializeLead(lead) });
    } catch (error) {
        return res.status(500).json({ success: false, error: "Failed to add note" });
    }
};

export const deleteNote = async (req, res) => {
    try {
        const lead = await loadLead(req, res);
        if (!lead) return;

        const note = lead.notes.id(String(req.body.noteId));
        if (!note) return res.status(404).json({ success: false, error: "Note not found" });

        note.deleteOne();
        await lead.save();
        return res.json({ success: true, lead: serializeLead(lead) });
    } catch (error) {
        return res.status(500).json({ success: false, error: "Failed to delete note" });
    }
};

export const addFollowUp = async (req, res) => {
    try {
        const lead = await loadLead(req, res);
        if (!lead) return;

        const dueAt = parseDate(req.body.dueAt);
        if (!dueAt) return res.status(400).json({ success: false, error: "Invalid date" });
        if (lead.followUps.filter((item) => !item.done).length >= 20) {
            return res.status(400).json({ success: false, error: "Too many open follow-ups" });
        }

        lead.followUps.push({ dueAt, note: text(req.body.note, 300) });
        await lead.save();
        return res.json({ success: true, lead: serializeLead(lead) });
    } catch (error) {
        return res.status(500).json({ success: false, error: "Failed to add follow-up" });
    }
};

export const updateFollowUp = async (req, res) => {
    try {
        const lead = await loadLead(req, res);
        if (!lead) return;

        const item = lead.followUps.id(String(req.body.followUpId));
        if (!item) return res.status(404).json({ success: false, error: "Follow-up not found" });

        if (req.body.dueAt !== undefined) {
            const dueAt = parseDate(req.body.dueAt);
            if (!dueAt) return res.status(400).json({ success: false, error: "Invalid date" });
            item.dueAt = dueAt;
            item.notified = false;
        }
        if (typeof req.body.note === "string") item.note = text(req.body.note, 300);
        if (typeof req.body.done === "boolean") {
            item.done = req.body.done;
            item.doneAt = req.body.done ? new Date() : null;
            if (req.body.done && lead.status === "new") lead.status = "contacted";
        }

        await lead.save();
        return res.json({ success: true, lead: serializeLead(lead) });
    } catch (error) {
        return res.status(500).json({ success: false, error: "Failed to update follow-up" });
    }
};

export const deleteFollowUp = async (req, res) => {
    try {
        const lead = await loadLead(req, res);
        if (!lead) return;

        const item = lead.followUps.id(String(req.body.followUpId));
        if (!item) return res.status(404).json({ success: false, error: "Follow-up not found" });

        item.deleteOne();
        await lead.save();
        return res.json({ success: true, lead: serializeLead(lead) });
    } catch (error) {
        return res.status(500).json({ success: false, error: "Failed to delete follow-up" });
    }
};
import cron from "node-cron";
import { Lead } from "../models/lead.js";
import { Profile } from "../models/Profile.js";
import transporter from "../middlewares/transporter.js";

const esc = (value) => String(value).replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]));

let running = false;

const run = async () => {
    if (running) return;
    running = true;
    try {
        const now = new Date();
        const dueFilter = { done: false, notified: false, dueAt: { $lte: now } };
        const leads = await Lead.find({ followUps: { $elemMatch: dueFilter } }).limit(500);
        if (!leads.length) return;

        const byOwner = new Map();
        for (const lead of leads) {
            const items = lead.followUps.filter((item) => !item.done && !item.notified && item.dueAt <= now);
            if (!items.length) continue;
            const list = byOwner.get(lead.ownerId) || [];
            list.push({ lead, items });
            byOwner.set(lead.ownerId, list);
        }

        for (const [ownerId, entries] of byOwner) {
            const profileIds = [...new Set(entries.map(({ lead }) => lead.profileId))];
            const profiles = await Profile.find({ profileId: { $in: profileIds } }).select("profileId profileDetails.businessName").lean();
            const names = new Map(profiles.map((profile) => [profile.profileId, profile.profileDetails?.businessName || profile.profileId]));

            const rows = entries.flatMap(({ lead, items }) =>
                items.map((item) => `<li><b>${esc(lead.name)}</b> (${esc(names.get(lead.profileId) || lead.profileId)}) — ${esc(item.dueAt.toUTCString())}${item.note ? `<br>${esc(item.note)}` : ""}</li>`)
            );

            try {
                await transporter.sendMail({
                    from: "'Tapi' <noreply@tapi.cards>",
                    to: ownerId,
                    subject: `${rows.length} follow-up${rows.length > 1 ? "s" : ""} due - Tapi CRM`,
                    html: `<p>These follow-ups are due:</p><ul>${rows.join("")}</ul><p>${process.env.MAIN_WEB_URL}/crm</p>`
                });
            } catch (error) {
                console.log("Reminder email failed:", error.message);
                continue;
            }

            await Lead.updateMany(
                { _id: { $in: entries.map(({ lead }) => lead._id) } },
                { $set: { "followUps.$[f].notified": true } },
                { arrayFilters: [{ "f.done": false, "f.notified": false, "f.dueAt": { $lte: now } }] }
            );
        }
    } catch (error) {
        console.log("Reminder job failed:", error.message);
    } finally {
        running = false;
    }
};

export const startReminderJob = () => {
    cron.schedule("*/5 * * * *", run);
};
import mongoose from "mongoose";

export const LEAD_STATUSES = ["new", "contacted", "qualified", "won", "lost"];
export const LEAD_SOURCES = ["form", "manual"];

const noteSchema = new mongoose.Schema({
    text: { type: String, required: true, maxlength: 1000 },
    createdAt: { type: Date, default: Date.now }
});

const followUpSchema = new mongoose.Schema({
    dueAt: { type: Date, required: true },
    note: { type: String, default: "", maxlength: 300 },
    done: { type: Boolean, default: false },
    doneAt: { type: Date, default: null },
    notified: { type: Boolean, default: false }
});

const leadSchema = new mongoose.Schema({
    profileId: { type: String, required: true },
    ownerId: { type: String, required: true },
    name: { type: String, required: true, maxlength: 100 },
    email: { type: String, default: "", maxlength: 120 },
    phone: { type: String, default: "", maxlength: 30 },
    company: { type: String, default: "", maxlength: 100 },
    message: { type: String, default: "", maxlength: 1000 },
    status: { type: String, enum: LEAD_STATUSES, default: "new" },
    source: { type: String, enum: LEAD_SOURCES, default: "manual" },
    notes: { type: [noteSchema], default: [] },
    followUps: { type: [followUpSchema], default: [] },
    nextFollowUpAt: { type: Date, default: null }
}, { timestamps: true });

leadSchema.pre("save", function () {
    const open = this.followUps.filter((item) => !item.done).map((item) => item.dueAt.getTime());
    this.nextFollowUpAt = open.length ? new Date(Math.min(...open)) : null;
});

leadSchema.index({ ownerId: 1, profileId: 1, createdAt: -1 });
leadSchema.index({ ownerId: 1, nextFollowUpAt: 1 });
leadSchema.index({ "followUps.done": 1, "followUps.notified": 1, "followUps.dueAt": 1 });

export const Lead = mongoose.model("Lead", leadSchema);
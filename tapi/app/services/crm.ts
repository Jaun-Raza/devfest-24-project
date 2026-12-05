const BASE_URL = process.env.NEXT_PUBLIC_BACKEND_URL ?? "";

export type LeadStatus = "new" | "contacted" | "qualified" | "won" | "lost";

export const LEAD_STATUSES: LeadStatus[] = ["new", "contacted", "qualified", "won", "lost"];

export interface Note {
    noteId: string;
    text: string;
    createdAt: string;
}

export interface FollowUp {
    followUpId: string;
    dueAt: string;
    note: string;
    done: boolean;
    doneAt: string | null;
}

export interface Lead {
    leadId: string;
    profileId: string;
    name: string;
    email: string;
    phone: string;
    company: string;
    message: string;
    status: LeadStatus;
    source: "form" | "manual";
    nextFollowUpAt: string | null;
    notes: Note[];
    followUps: FollowUp[];
    createdAt: string;
    updatedAt: string;
}

export interface LeadFields {
    name: string;
    email: string;
    phone: string;
    company: string;
    message: string;
}

export interface Reminder {
    leadId: string;
    followUpId: string;
    profileId: string;
    profileName: string;
    name: string;
    note: string;
    dueAt: string;
}

export interface CrmProfile {
    profileId: string;
    name: string;
    formEnabled: boolean;
    total: number;
    fresh: number;
    due: number;
}

export interface CrmOverviewData {
    statuses: Record<LeadStatus, number>;
    totalLeads: number;
    profiles: CrmProfile[];
    reminders: Reminder[];
}

export interface LeadListData {
    profile: { profileId: string; name: string; formEnabled: boolean };
    leads: Lead[];
    currentPage: number;
    totalPages: number;
    totalItems: number;
}

export type CrmResult<T extends object = object> = { success: boolean; error?: string } & Partial<T>;

type LeadResult = CrmResult<{ lead: Lead }>;

const request = async <T extends object = object>(
    path: string,
    body: Record<string, unknown>,
    token?: string
): Promise<CrmResult<T>> => {
    try {
        const res = await fetch(`${BASE_URL}${path}`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                ...(token ? { Authorization: `Bearer ${token}` } : {})
            },
            body: JSON.stringify(body)
        });
        return await res.json();
    } catch {
        return { success: false, error: "Something went wrong, try again later." } as CrmResult<T>;
    }
};

export const submitLead = (link: string, fields: LeadFields & { website?: string }) =>
    request("/crm/submit", { link, ...fields });

export const getCrmOverview = (token: string) =>
    request<{ data: CrmOverviewData }>("/crm/overview", {}, token);

export const getLeads = (
    token: string,
    query: { profileId: string; status?: LeadStatus; search?: string; due?: boolean; page: number; limit: number }
) => request<{ data: LeadListData }>("/crm/leads", query, token);

export const getLead = (token: string, leadId: string): Promise<LeadResult> =>
    request("/crm/lead/get", { leadId }, token);

export const createLead = (token: string, profileId: string, fields: LeadFields): Promise<LeadResult> =>
    request("/crm/lead/create", { profileId, ...fields }, token);

export const updateLead = (
    token: string,
    leadId: string,
    patch: Partial<LeadFields> & { status?: LeadStatus }
): Promise<LeadResult> => request("/crm/lead/update", { leadId, ...patch }, token);

export const deleteLead = (token: string, leadId: string) =>
    request("/crm/lead/delete", { leadId }, token);

export const addNote = (token: string, leadId: string, text: string): Promise<LeadResult> =>
    request("/crm/lead/note", { leadId, text }, token);

export const deleteNote = (token: string, leadId: string, noteId: string): Promise<LeadResult> =>
    request("/crm/lead/note/delete", { leadId, noteId }, token);

export const addFollowUp = (token: string, leadId: string, dueAt: string, note: string): Promise<LeadResult> =>
    request("/crm/lead/followup", { leadId, dueAt, note }, token);

export const updateFollowUp = (
    token: string,
    leadId: string,
    followUpId: string,
    patch: { done?: boolean; dueAt?: string; note?: string }
): Promise<LeadResult> => request("/crm/lead/followup/update", { leadId, followUpId, ...patch }, token);

export const deleteFollowUp = (token: string, leadId: string, followUpId: string): Promise<LeadResult> =>
    request("/crm/lead/followup/delete", { leadId, followUpId }, token);
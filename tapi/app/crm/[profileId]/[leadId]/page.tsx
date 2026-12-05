"use client"
import React, { useCallback, useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Cookies from 'js-cookie'
import { Bell, Check, Circle, Trash2, Mail, Phone } from 'lucide-react'
import PageNav from '@/components/PageNav'
import { panelClass, primaryButton } from '@/components/styles'
import { Spinner, fieldClass, formatDateTime, inDays, isOverdue, rowClass, smallButton } from '@/components/crm/ui'
import {
    addFollowUp, addNote, deleteFollowUp, deleteLead, deleteNote, getLead, updateFollowUp, updateLead,
    CrmResult, Lead, LeadFields, LeadStatus, LEAD_STATUSES
} from '@/app/services/crm'

type LeadAction = (token: string) => Promise<CrmResult<{ lead: Lead }>>;

const toFields = (lead: Lead): LeadFields => ({
    name: lead.name,
    email: lead.email,
    phone: lead.phone,
    company: lead.company,
    message: lead.message
});

const QUICK_DATES: { label: string; days: number }[] = [
    { label: 'Tomorrow', days: 1 },
    { label: '3 days', days: 3 },
    { label: '1 week', days: 7 }
];

export default function LeadDetailPage() {
    const { profileId, leadId } = useParams<{ profileId: string; leadId: string }>();
    const router = useRouter();
    const [lead, setLead] = useState<Lead | null>(null);
    const [fields, setFields] = useState<LeadFields | null>(null);
    const [loading, setLoading] = useState<boolean>(true);
    const [busy, setBusy] = useState<boolean>(false);
    const [error, setError] = useState<string>('');
    const [note, setNote] = useState<string>('');
    const [dueAt, setDueAt] = useState<string>(inDays(1));
    const [followNote, setFollowNote] = useState<string>('');

    const load = useCallback(async (): Promise<void> => {
        const token = Cookies.get('token');
        if (!token) {
            router.push('/auth/login');
            return;
        }
        const res = await getLead(token, String(leadId));
        if (res.success && res.lead) {
            setLead(res.lead);
            setFields(toFields(res.lead));
        } else {
            setError(res.error || 'Lead not found');
        }
        setLoading(false);
    }, [leadId, router]);

    useEffect(() => {
        load();
    }, [load]);

    const run = async (action: LeadAction, resetFields = false): Promise<boolean> => {
        const token = Cookies.get('token');
        if (!token) {
            router.push('/auth/login');
            return false;
        }
        setBusy(true);
        setError('');
        const res = await action(token);
        setBusy(false);
        if (!res.success || !res.lead) {
            setError(res.error || 'Something went wrong');
            return false;
        }
        setLead(res.lead);
        if (resetFields) setFields(toFields(res.lead));
        return true;
    };

    const handleSave = (): void => {
        if (fields) run((token) => updateLead(token, String(leadId), fields), true);
    };

    const handleStatus = (status: LeadStatus): void => {
        run((token) => updateLead(token, String(leadId), { status }));
    };

    const handleDelete = async (): Promise<void> => {
        if (!window.confirm('Delete this lead? This cannot be undone.')) return;
        const token = Cookies.get('token');
        if (!token) return;
        const res = await deleteLead(token, String(leadId));
        if (res.success) router.push(`/crm/${profileId}`);
        else setError(res.error || 'Could not delete lead');
    };

    const handleAddNote = async (): Promise<void> => {
        if (!note.trim()) return;
        if (await run((token) => addNote(token, String(leadId), note))) setNote('');
    };

    const handleAddFollowUp = async (): Promise<void> => {
        const date = new Date(dueAt);
        if (Number.isNaN(date.getTime())) {
            setError('Pick a valid date');
            return;
        }
        if (await run((token) => addFollowUp(token, String(leadId), date.toISOString(), followNote))) {
            setFollowNote('');
            setDueAt(inDays(1));
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-purple-50/30 flex items-center justify-center">
                <Spinner />
            </div>
        );
    }

    if (!lead || !fields) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-purple-50/30 flex items-center justify-center px-4">
                <div className="text-center">
                    <p className="text-slate-700 text-lg mb-4">{error || 'Lead not found'}</p>
                    <button onClick={() => router.push(`/crm/${profileId}`)} className={primaryButton}>Back to leads</button>
                </div>
            </div>
        );
    }

    const open = lead.followUps.filter((item) => !item.done);
    const done = lead.followUps.filter((item) => item.done);
    const setField = (key: keyof LeadFields, value: string): void => setFields((prev) => (prev ? { ...prev, [key]: value } : prev));

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-purple-50/30 py-8 px-4">
            <div className="max-w-5xl mx-auto relative mt-25">
                <PageNav className="mb-8" />

                {error && <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">{error}</div>}

                <div className="grid lg:grid-cols-2 gap-6 items-start">
                    <div className={`${panelClass} space-y-4`}>
                        <div className="flex items-center justify-between gap-3">
                            <h2 className="text-2xl font-bold text-slate-800 truncate">{lead.name}</h2>
                            <select
                                className={`${fieldClass} !w-36 capitalize`}
                                value={lead.status}
                                disabled={busy}
                                onChange={(e) => handleStatus(e.target.value as LeadStatus)}
                            >
                                {LEAD_STATUSES.map((item) => (
                                    <option key={item} value={item}>{item}</option>
                                ))}
                            </select>
                        </div>

                        <div className="flex flex-wrap gap-2">
                            {lead.email && (
                                <a href={`mailto:${lead.email}`} className={smallButton}><Mail className="w-4 h-4" />Email</a>
                            )}
                            {lead.phone && (
                                <a href={`tel:${lead.phone}`} className={smallButton}><Phone className="w-4 h-4" />Call</a>
                            )}
                        </div>

                        <input className={fieldClass} placeholder="Name" maxLength={100} value={fields.name} onChange={(e) => setField('name', e.target.value)} />
                        <input type="email" className={fieldClass} placeholder="Email" maxLength={120} value={fields.email} onChange={(e) => setField('email', e.target.value)} />
                        <input type="tel" className={fieldClass} placeholder="Phone" maxLength={30} value={fields.phone} onChange={(e) => setField('phone', e.target.value)} />
                        <input className={fieldClass} placeholder="Company" maxLength={100} value={fields.company} onChange={(e) => setField('company', e.target.value)} />
                        <textarea className={`${fieldClass} resize-none`} rows={3} placeholder="Message" maxLength={1000} value={fields.message} onChange={(e) => setField('message', e.target.value)} />

                        <div className="flex items-center justify-between gap-3">
                            <button onClick={handleSave} disabled={busy} className={`${primaryButton} !py-2 text-sm`}>
                                {busy ? 'Saving...' : 'Save changes'}
                            </button>
                            <button onClick={handleDelete} className="inline-flex items-center text-sm text-red-600 hover:underline cursor-pointer">
                                <Trash2 className="w-4 h-4 mr-1" />
                                Delete
                            </button>
                        </div>
                    </div>

                    <div className="space-y-6">
                        <div className={panelClass}>
                            <h3 className="text-xl font-bold text-slate-800 flex items-center mb-4">
                                <Bell className="mr-3 w-5 h-5 text-purple-600" />
                                Follow-ups
                            </h3>

                            <div className="space-y-3 mb-5">
                                <input type="datetime-local" className={fieldClass} value={dueAt} onChange={(e) => setDueAt(e.target.value)} />
                                <div className="flex flex-wrap gap-2">
                                    {QUICK_DATES.map((item) => (
                                        <button key={item.days} onClick={() => setDueAt(inDays(item.days))} className={smallButton}>
                                            {item.label}
                                        </button>
                                    ))}
                                </div>
                                <input className={fieldClass} placeholder="What to follow up on (optional)" maxLength={300} value={followNote} onChange={(e) => setFollowNote(e.target.value)} />
                                <button onClick={handleAddFollowUp} disabled={busy} className={`${primaryButton} !py-2 text-sm`}>
                                    Set reminder
                                </button>
                            </div>

                            {open.length === 0 && done.length === 0 && <p className="text-sm text-slate-500">No follow-ups yet.</p>}

                            <div className="space-y-2">
                                {open.map((item) => (
                                    <div key={item.followUpId} className={`${rowClass} flex items-center gap-3`}>
                                        <button
                                            onClick={() => run((token) => updateFollowUp(token, String(leadId), item.followUpId, { done: true }))}
                                            aria-label="Mark done"
                                            className="cursor-pointer"
                                        >
                                            <Circle className="w-5 h-5 text-slate-400 hover:text-green-600" />
                                        </button>
                                        <div className="flex-1 min-w-0">
                                            <p className={`text-sm font-medium ${isOverdue(item.dueAt) ? 'text-red-600' : 'text-slate-800'}`}>
                                                {formatDateTime(item.dueAt)}
                                            </p>
                                            {item.note && <p className="text-sm text-slate-500 truncate">{item.note}</p>}
                                        </div>
                                        <button
                                            onClick={() => run((token) => deleteFollowUp(token, String(leadId), item.followUpId))}
                                            aria-label="Delete follow-up"
                                            className="p-1.5 hover:bg-red-50 rounded-lg cursor-pointer"
                                        >
                                            <Trash2 className="w-4 h-4 text-red-600" />
                                        </button>
                                    </div>
                                ))}
                                {done.map((item) => (
                                    <div key={item.followUpId} className={`${rowClass} flex items-center gap-3 opacity-60`}>
                                        <button
                                            onClick={() => run((token) => updateFollowUp(token, String(leadId), item.followUpId, { done: false }))}
                                            aria-label="Reopen"
                                            className="cursor-pointer"
                                        >
                                            <Check className="w-5 h-5 text-green-600" />
                                        </button>
                                        <div className="flex-1 min-w-0">
                                            <p className="text-sm text-slate-700 line-through">{formatDateTime(item.dueAt)}</p>
                                            {item.note && <p className="text-sm text-slate-500 truncate">{item.note}</p>}
                                        </div>
                                        <button
                                            onClick={() => run((token) => deleteFollowUp(token, String(leadId), item.followUpId))}
                                            aria-label="Delete follow-up"
                                            className="p-1.5 hover:bg-red-50 rounded-lg cursor-pointer"
                                        >
                                            <Trash2 className="w-4 h-4 text-red-600" />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className={panelClass}>
                            <h3 className="text-xl font-bold text-slate-800 mb-4">Notes</h3>
                            <div className="space-y-3 mb-5">
                                <textarea className={`${fieldClass} resize-none`} rows={2} placeholder="Add a note" maxLength={1000} value={note} onChange={(e) => setNote(e.target.value)} />
                                <button onClick={handleAddNote} disabled={busy || !note.trim()} className={`${primaryButton} !py-2 text-sm`}>
                                    Add note
                                </button>
                            </div>
                            {lead.notes.length === 0 ? (
                                <p className="text-sm text-slate-500">No notes yet.</p>
                            ) : (
                                <div className="space-y-2">
                                    {lead.notes.map((item) => (
                                        <div key={item.noteId} className={`${rowClass} flex items-start gap-3`}>
                                            <div className="flex-1 min-w-0">
                                                <p className="text-sm text-slate-800 whitespace-pre-wrap break-words">{item.text}</p>
                                                <p className="text-xs text-slate-400 mt-1">{formatDateTime(item.createdAt)}</p>
                                            </div>
                                            <button
                                                onClick={() => run((token) => deleteNote(token, String(leadId), item.noteId))}
                                                aria-label="Delete note"
                                                className="p-1.5 hover:bg-red-50 rounded-lg cursor-pointer"
                                            >
                                                <Trash2 className="w-4 h-4 text-red-600" />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
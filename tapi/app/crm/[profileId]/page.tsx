"use client"
import React, { useCallback, useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Cookies from 'js-cookie'
import { Users, Plus, Search, Mail, Phone, Building2, Bell } from 'lucide-react'
import PageNav from '@/components/PageNav'
import Pagination from '@/components/Pagination'
import { panelClass, primaryButton } from '@/components/styles'
import { StatusBadge, Spinner, fieldClass, formatDate, formatDateTime, isOverdue, rowClass } from '@/components/crm/ui'
import { createLead, getLeads, LEAD_STATUSES, LeadFields, LeadListData, LeadStatus } from '@/app/services/crm'

const emptyFields: LeadFields = { name: '', email: '', phone: '', company: '', message: '' };
const PAGE_SIZE = 10;

export default function LeadsPage() {
    const { profileId } = useParams<{ profileId: string }>();
    const router = useRouter();
    const [data, setData] = useState<LeadListData | null>(null);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string>('');
    const [status, setStatus] = useState<'all' | LeadStatus>('all');
    const [dueOnly, setDueOnly] = useState<boolean>(false);
    const [search, setSearch] = useState<string>('');
    const [query, setQuery] = useState<string>('');
    const [page, setPage] = useState<number>(1);
    const [adding, setAdding] = useState<boolean>(false);
    const [fields, setFields] = useState<LeadFields>(emptyFields);
    const [saving, setSaving] = useState<boolean>(false);

    useEffect(() => {
        const timer = setTimeout(() => {
            setQuery(search.trim());
            setPage(1);
        }, 300);
        return () => clearTimeout(timer);
    }, [search]);

    const load = useCallback(async (): Promise<void> => {
        const token = Cookies.get('token');
        if (!token) {
            router.push('/auth/login');
            return;
        }
        setLoading(true);
        const res = await getLeads(token, {
            profileId: String(profileId),
            status: status === 'all' ? undefined : status,
            search: query,
            due: dueOnly,
            page,
            limit: PAGE_SIZE
        });
        if (res.success && res.data) {
            setData(res.data);
            setError('');
        } else {
            setError(res.error || 'Failed to load leads');
        }
        setLoading(false);
    }, [profileId, status, query, dueOnly, page, router]);

    useEffect(() => {
        load();
    }, [load]);

    const setField = (key: keyof LeadFields, value: string): void => setFields((prev) => ({ ...prev, [key]: value }));

    const handleAdd = async (): Promise<void> => {
        const token = Cookies.get('token');
        if (!token) return;
        if (!fields.name.trim()) {
            setError('Name is required');
            return;
        }
        setSaving(true);
        const res = await createLead(token, String(profileId), fields);
        setSaving(false);
        if (!res.success) {
            setError(res.error || 'Could not add lead');
            return;
        }
        setFields(emptyFields);
        setAdding(false);
        setError('');
        if (page === 1) load();
        else setPage(1);
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-purple-50/30 py-8 px-4">
            <div className="max-w-5xl mx-auto relative mt-25">
                <PageNav className="mb-8" />

                <div className={panelClass}>
                    <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
                        <div className="min-w-0">
                            <h2 className="text-2xl font-bold text-slate-800 flex items-center">
                                <Users className="mr-3 text-purple-600 shrink-0" />
                                <span className="truncate">{data?.profile.name || 'Leads'}</span>
                            </h2>
                            {data && (
                                <p className="text-sm text-slate-500 mt-1">
                                    {data.totalItems} leads · Lead form {data.profile.formEnabled ? 'on' : 'off'}
                                    {!data.profile.formEnabled && (
                                        <button onClick={() => router.push(`/profile/edit/${profileId}`)} className="ml-2 text-purple-600 hover:underline cursor-pointer">
                                            Enable
                                        </button>
                                    )}
                                </p>
                            )}
                        </div>
                        <button onClick={() => setAdding((prev) => !prev)} className={`${primaryButton} !py-2 text-sm inline-flex items-center`}>
                            <Plus className="w-4 h-4 mr-1" />
                            Add lead
                        </button>
                    </div>

                    {error && <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">{error}</div>}

                    {adding && (
                        <div className="border border-slate-200 rounded-xl p-4 bg-white/50 mb-6 space-y-3">
                            <div className="grid sm:grid-cols-2 gap-3">
                                <input className={fieldClass} placeholder="Name" maxLength={100} value={fields.name} onChange={(e) => setField('name', e.target.value)} />
                                <input className={fieldClass} placeholder="Company" maxLength={100} value={fields.company} onChange={(e) => setField('company', e.target.value)} />
                                <input type="email" className={fieldClass} placeholder="Email" maxLength={120} value={fields.email} onChange={(e) => setField('email', e.target.value)} />
                                <input type="tel" className={fieldClass} placeholder="Phone" maxLength={30} value={fields.phone} onChange={(e) => setField('phone', e.target.value)} />
                            </div>
                            <textarea className={`${fieldClass} resize-none`} rows={2} placeholder="Message" maxLength={1000} value={fields.message} onChange={(e) => setField('message', e.target.value)} />
                            <div className="flex gap-2">
                                <button onClick={handleAdd} disabled={saving} className={`${primaryButton} !py-2 text-sm`}>
                                    {saving ? 'Saving...' : 'Save lead'}
                                </button>
                                <button onClick={() => { setAdding(false); setFields(emptyFields); }} className="px-4 py-2 border border-slate-200 rounded-xl text-sm text-slate-700 bg-white hover:bg-slate-50 cursor-pointer">
                                    Cancel
                                </button>
                            </div>
                        </div>
                    )}

                    <div className="flex flex-col gap-3 sm:flex-row mb-6">
                        <div className="relative flex-1">
                            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                            <input className={`${fieldClass} !pl-9`} placeholder="Search leads" value={search} onChange={(e) => setSearch(e.target.value)} />
                        </div>
                        <select
                            className={`${fieldClass} sm:!w-40 capitalize`}
                            value={status}
                            onChange={(e) => { setStatus(e.target.value as 'all' | LeadStatus); setPage(1); }}
                        >
                            <option value="all">All statuses</option>
                            {LEAD_STATUSES.map((item) => (
                                <option key={item} value={item}>{item}</option>
                            ))}
                        </select>
                        <button
                            onClick={() => { setDueOnly((prev) => !prev); setPage(1); }}
                            className={`px-4 py-2.5 border rounded-xl text-sm font-medium cursor-pointer ${dueOnly ? 'bg-purple-100 border-purple-400 text-purple-700' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'}`}
                        >
                            Due
                        </button>
                    </div>

                    {loading ? (
                        <Spinner />
                    ) : !data || data.leads.length === 0 ? (
                        <div className="text-center py-12">
                            <Users className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                            <p className="text-slate-600 text-lg">No leads yet</p>
                        </div>
                    ) : (
                        <>
                            <div className="space-y-3">
                                {data.leads.map((lead) => (
                                    <button
                                        key={lead.leadId}
                                        onClick={() => router.push(`/crm/${profileId}/${lead.leadId}`)}
                                        className={`${rowClass} w-full text-left cursor-pointer`}
                                    >
                                        <div className="flex items-start justify-between gap-3">
                                            <div className="min-w-0">
                                                <p className="font-semibold text-slate-800 truncate">{lead.name}</p>
                                                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-500 mt-1">
                                                    {lead.email && <span className="flex items-center"><Mail className="w-3.5 h-3.5 mr-1" />{lead.email}</span>}
                                                    {lead.phone && <span className="flex items-center"><Phone className="w-3.5 h-3.5 mr-1" />{lead.phone}</span>}
                                                    {lead.company && <span className="flex items-center"><Building2 className="w-3.5 h-3.5 mr-1" />{lead.company}</span>}
                                                </div>
                                            </div>
                                            <StatusBadge status={lead.status} />
                                        </div>
                                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 mt-3">
                                            <span>{formatDate(lead.createdAt)} · {lead.source === 'form' ? 'Form' : 'Manual'}</span>
                                            {lead.nextFollowUpAt && (
                                                <span className={`flex items-center ${isOverdue(lead.nextFollowUpAt) ? 'text-red-600 font-medium' : ''}`}>
                                                    <Bell className="w-3.5 h-3.5 mr-1" />
                                                    {formatDateTime(lead.nextFollowUpAt)}
                                                </span>
                                            )}
                                        </div>
                                    </button>
                                ))}
                            </div>
                            <Pagination
                                pagination={{ currentPage: data.currentPage, totalPages: data.totalPages, totalItems: data.totalItems }}
                                pageSize={PAGE_SIZE}
                                onPageChange={setPage}
                            />
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}
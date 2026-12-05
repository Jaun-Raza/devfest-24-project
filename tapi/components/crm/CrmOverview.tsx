"use client"
import React, { useCallback, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Cookies from 'js-cookie'
import { Users, Bell, Check, ChevronRight } from 'lucide-react'
import { getCrmOverview, updateFollowUp, CrmOverviewData, Reminder } from '@/app/services/crm'
import { panelClass } from '@/components/styles'
import { Spinner, formatDateTime, rowClass } from '@/components/crm/ui'

const Stat: React.FC<{ label: string; value: number; tone?: string }> = ({ label, value, tone = 'text-slate-800' }) => (
    <div className="border border-slate-200 rounded-xl p-4 bg-white/50">
        <p className="text-sm text-slate-500">{label}</p>
        <p className={`text-2xl font-bold mt-1 ${tone}`}>{value}</p>
    </div>
);

const Group: React.FC<{
    title: string;
    tone: string;
    items: Reminder[];
    onOpen: (item: Reminder) => void;
    onDone: (item: Reminder) => void;
}> = ({ title, tone, items, onOpen, onDone }) => {
    if (items.length === 0) return null;
    return (
        <div>
            <p className={`text-sm font-semibold mb-2 ${tone}`}>{title} ({items.length})</p>
            <div className="space-y-2">
                {items.map((item) => (
                    <div key={`${item.leadId}-${item.followUpId}`} className={`${rowClass} flex items-center gap-3`}>
                        <button onClick={() => onOpen(item)} className="flex-1 min-w-0 text-left cursor-pointer">
                            <p className="font-medium text-slate-800 truncate">{item.name}</p>
                            <p className="text-sm text-slate-500 truncate">
                                {item.profileName} · {formatDateTime(item.dueAt)}
                                {item.note ? ` · ${item.note}` : ''}
                            </p>
                        </button>
                        <button
                            onClick={() => onDone(item)}
                            aria-label="Mark done"
                            className="p-2 border border-slate-200 rounded-lg hover:bg-green-50 cursor-pointer"
                        >
                            <Check className="w-4 h-4 text-green-600" />
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default function CrmOverview() {
    const router = useRouter();
    const [data, setData] = useState<CrmOverviewData | null>(null);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string>('');

    const load = useCallback(async (): Promise<void> => {
        const token = Cookies.get('token');
        if (!token) {
            router.push('/auth/login');
            return;
        }
        const res = await getCrmOverview(token);
        if (res.success && res.data) {
            setData(res.data);
            setError('');
        } else {
            setError(res.error || 'Failed to load CRM');
        }
        setLoading(false);
    }, [router]);

    useEffect(() => {
        load();
    }, [load]);

    const markDone = async (item: Reminder): Promise<void> => {
        const token = Cookies.get('token');
        if (!token || !item.followUpId) return;
        const res = await updateFollowUp(token, item.leadId, item.followUpId, { done: true });
        if (!res.success) setError(res.error || 'Could not update follow-up');
        else load();
    };

    const open = (item: Reminder): void => router.push(`/crm/${item.profileId}/${item.leadId}`);

    if (loading) return <div className={panelClass}><Spinner /></div>;

    const reminders = data?.reminders ?? [];
    const now = Date.now();
    const endOfToday = new Date();
    endOfToday.setHours(23, 59, 59, 999);
    const overdue = reminders.filter((item) => new Date(item.dueAt).getTime() < now);
    const today = reminders.filter((item) => {
        const time = new Date(item.dueAt).getTime();
        return time >= now && time <= endOfToday.getTime();
    });
    const upcoming = reminders.filter((item) => new Date(item.dueAt).getTime() > endOfToday.getTime());

    return (
        <div className="space-y-6">
            {error && <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">{error}</div>}

            <div className={panelClass}>
                <h2 className="text-2xl font-bold text-slate-800 flex items-center mb-6">
                    <Users className="mr-3 text-purple-600" />
                    CRM
                </h2>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                    <Stat label="Total leads" value={data?.totalLeads ?? 0} />
                    <Stat label="New" value={data?.statuses.new ?? 0} tone="text-purple-700" />
                    <Stat label="Overdue" value={overdue.length} tone={overdue.length ? 'text-red-600' : 'text-slate-800'} />
                    <Stat label="Due today" value={today.length} />
                </div>
            </div>

            <div className={panelClass}>
                <h3 className="text-xl font-bold text-slate-800 flex items-center mb-4">
                    <Bell className="mr-3 w-5 h-5 text-purple-600" />
                    Follow-up reminders
                </h3>
                {reminders.length === 0 ? (
                    <p className="text-slate-500 text-sm">Nothing due in the next 7 days.</p>
                ) : (
                    <div className="space-y-5">
                        <Group title="Overdue" tone="text-red-600" items={overdue} onOpen={open} onDone={markDone} />
                        <Group title="Today" tone="text-purple-700" items={today} onOpen={open} onDone={markDone} />
                        <Group title="Next 7 days" tone="text-slate-600" items={upcoming} onOpen={open} onDone={markDone} />
                    </div>
                )}
            </div>

            <div className={panelClass}>
                <h3 className="text-xl font-bold text-slate-800 mb-4">Profile leads</h3>
                {!data || data.profiles.length === 0 ? (
                    <p className="text-slate-500 text-sm">Create a profile to start collecting leads.</p>
                ) : (
                    <div className="space-y-3">
                        {data.profiles.map((profile) => (
                            <button
                                key={profile.profileId}
                                onClick={() => router.push(`/crm/${profile.profileId}`)}
                                className={`${rowClass} w-full flex items-center gap-3 text-left cursor-pointer`}
                            >
                                <div className="flex-1 min-w-0">
                                    <p className="font-medium text-slate-800 truncate">{profile.name}</p>
                                    <p className="text-sm text-slate-500">
                                        {profile.total} leads
                                        {profile.fresh > 0 && ` · ${profile.fresh} new`}
                                        {profile.due > 0 && ` · ${profile.due} due`}
                                        {` · Form ${profile.formEnabled ? 'on' : 'off'}`}
                                    </p>
                                </div>
                                <ChevronRight className="w-4 h-4 text-slate-400" />
                            </button>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
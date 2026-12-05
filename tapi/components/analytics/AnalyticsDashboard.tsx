"use client"
import React, { useEffect, useState } from 'react'
import {
    ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, Legend,
    PieChart, Pie, Cell, BarChart, Bar
} from 'recharts'
import Cookies from 'js-cookie'
import {
    getAnalytics, AnalyticsData, AnalyticsRange, AnalyticsInterval, LinkType, TrafficSource
} from '@/app/services/analytics'

const RANGES: { value: AnalyticsRange; label: string }[] = [
    { value: 'today', label: 'Today' },
    { value: '7d', label: 'Last 7 days' },
    { value: '30d', label: 'Last 30 days' },
    { value: 'all', label: 'All time' }
];

const INTERVALS: { value: AnalyticsInterval; label: string }[] = [
    { value: 'day', label: 'Daily' },
    { value: 'week', label: 'Weekly' },
    { value: 'month', label: 'Monthly' }
];

const SOURCE_META: Record<TrafficSource, { label: string; color: string }> = {
    nfc: { label: 'NFC taps', color: '#7c3aed' },
    qr: { label: 'QR scans', color: '#0ea5e9' },
    direct: { label: 'Direct visits', color: '#94a3b8' }
};

const LINK_LABELS: Record<LinkType, string> = {
    instagram: 'Instagram',
    facebook: 'Facebook',
    twitter: 'Twitter / X',
    snapchat: 'Snapchat',
    tiktok: 'TikTok',
    website: 'Website',
    email: 'Email',
    phone: 'Phone',
    whatsapp: 'WhatsApp',
    other: 'Other'
};

const formatPeriod = (period: string, interval: AnalyticsInterval): string => {
    if (interval === 'day') {
        return new Date(`${period}T00:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }
    if (interval === 'month') {
        return new Date(`${period}-01T00:00:00`).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
    }
    return `Week ${period.slice(6)}`;
};

const linkName = (linkType: LinkType, label: string): string => {
    if (linkType === 'website' && label && label !== 'website') return label;
    return LINK_LABELS[linkType] ?? 'Other';
};

const StatCard = ({ label, value, accent }: { label: string; value: number; accent?: string }) => (
    <div className="bg-white rounded-xl border border-slate-200 p-4">
        <div className="flex items-center gap-2">
            {accent && <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: accent }}></span>}
            <p className="text-sm text-slate-500">{label}</p>
        </div>
        <p className="mt-2 text-2xl font-bold text-slate-800">{value.toLocaleString()}</p>
    </div>
);

const Panel = ({ title, action, children }: { title: string; action?: React.ReactNode; children: React.ReactNode }) => (
    <section className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <h2 className="text-base font-semibold text-slate-800">{title}</h2>
            {action}
        </div>
        {children}
    </section>
);

const Segmented = <T extends string>({ options, value, onChange }: {
    options: { value: T; label: string }[];
    value: T;
    onChange: (value: T) => void;
}) => (
    <div className="inline-flex flex-wrap rounded-lg bg-slate-100 p-1">
        {options.map((option) => (
            <button
                key={option.value}
                type="button"
                onClick={() => onChange(option.value)}
                className={`px-3 py-1.5 text-sm rounded-md transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-500 ${
                    value === option.value ? 'bg-white text-purple-700 font-medium shadow-sm' : 'text-slate-600 hover:text-slate-800'
                }`}
            >
                {option.label}
            </button>
        ))}
    </div>
);

const Empty = ({ message }: { message: string }) => (
    <div className="flex items-center justify-center h-40 text-sm text-slate-500 text-center px-4">{message}</div>
);

export default function AnalyticsDashboard() {
    const [range, setRange] = useState<AnalyticsRange>('7d');
    const [interval, setInterval] = useState<AnalyticsInterval>('day');
    const [profileId, setProfileId] = useState<string>('all');
    const [data, setData] = useState<AnalyticsData | null>(null);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string>('');

    useEffect(() => {
        let active = true;
        setLoading(true);

        const load = async (): Promise<void> => {
            const token = Cookies.get('token');
            if (!token) {
                setError('Please log in again');
                setLoading(false);
                return;
            }
            const res = await getAnalytics({ token, range, interval, profileId });
            if (!active) return;
            if (res.success && res.data) {
                setData(res.data);
                setError('');
            } else {
                setError(res.error ?? 'Failed to load analytics');
            }
            setLoading(false);
        };

        load();

        return () => {
            active = false;
        };
    }, [range, interval, profileId]);

    if (!data && loading) {
        return (
            <div className="flex items-center justify-center py-24">
                <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-purple-600"></div>
            </div>
        );
    }

    if (!data) {
        return (
            <div className="text-center py-24">
                <p className="text-slate-800 font-semibold mb-1">Analytics unavailable</p>
                <p className="text-slate-600 text-sm">{error || 'Please try again later.'}</p>
            </div>
        );
    }

    const { totals, sources, series, clickBreakdown, topLinks, topProfiles, profiles } = data;
    const maxLinkClicks = Math.max(...topLinks.map((item) => item.count), 1);
    const chartSeries = series.map((item) => ({ ...item, label: formatPeriod(item.period, interval) }));
    const breakdown = clickBreakdown.map((item) => ({ name: LINK_LABELS[item.linkType] ?? 'Other', count: item.count }));

    return (
        <div className={`space-y-5 transition-opacity ${loading ? 'opacity-60' : 'opacity-100'}`}>
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">Analytics</h1>
                    <p className="text-sm text-slate-500">See how people find and use your profiles.</p>
                </div>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                    <select
                        value={profileId}
                        onChange={(event) => setProfileId(event.target.value)}
                        className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-purple-500"
                        aria-label="Profile"
                    >
                        <option value="all">All profiles</option>
                        {profiles.map((profile) => (
                            <option key={profile.profileId} value={profile.profileId}>{profile.name}</option>
                        ))}
                    </select>
                    <Segmented options={RANGES} value={range} onChange={setRange} />
                </div>
            </div>

            {error && <p className="text-sm text-red-600">{error}</p>}

            <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
                <StatCard label="Profile views" value={totals.views} />
                <StatCard label="Unique visitors" value={totals.uniqueVisitors} />
                <StatCard label="NFC taps" value={totals.nfc} accent={SOURCE_META.nfc.color} />
                <StatCard label="QR scans" value={totals.qr} accent={SOURCE_META.qr.color} />
                <StatCard label="Direct visits" value={totals.direct} accent={SOURCE_META.direct.color} />
                <StatCard label="Link clicks" value={totals.clicks} />
            </div>

            <Panel
                title="Activity over time"
                action={<Segmented options={INTERVALS} value={interval} onChange={setInterval} />}
            >
                {chartSeries.length === 0 ? (
                    <Empty message="No activity yet for this period." />
                ) : (
                    <div className="h-72">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={chartSeries} margin={{ top: 5, right: 12, left: -16, bottom: 0 }}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                                <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#64748b' }} tickLine={false} minTickGap={24} />
                                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748b' }} tickLine={false} axisLine={false} />
                                <Tooltip />
                                <Legend />
                                <Line type="monotone" dataKey="views" name="Views" stroke="#7c3aed" strokeWidth={2} dot={false} />
                                <Line type="monotone" dataKey="clicks" name="Link clicks" stroke="#0ea5e9" strokeWidth={2} dot={false} />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                )}
            </Panel>

            <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                <Panel title="Traffic sources">
                    {totals.views === 0 ? (
                        <Empty message="Share your profile through an NFC card or QR code to see where visits come from." />
                    ) : (
                        <div className="flex flex-col items-center gap-4 sm:flex-row">
                            <div className="h-48 w-48 shrink-0">
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie data={sources} dataKey="count" nameKey="source" innerRadius={50} outerRadius={80} paddingAngle={2}>
                                            {sources.map((item) => (
                                                <Cell key={item.source} fill={SOURCE_META[item.source].color} />
                                            ))}
                                        </Pie>
                                        <Tooltip formatter={(value, _name, item) => [value, SOURCE_META[item.payload.source as TrafficSource].label]} />
                                    </PieChart>
                                </ResponsiveContainer>
                            </div>
                            <ul className="w-full space-y-3">
                                {sources.map((item) => (
                                    <li key={item.source} className="flex items-center justify-between text-sm">
                                        <span className="flex items-center gap-2 text-slate-700">
                                            <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: SOURCE_META[item.source].color }}></span>
                                            {SOURCE_META[item.source].label}
                                        </span>
                                        <span className="text-slate-800 font-medium">
                                            {item.count.toLocaleString()} <span className="text-slate-500 font-normal">({item.percentage}%)</span>
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                </Panel>

                <Panel title="Link click breakdown">
                    {breakdown.length === 0 ? (
                        <Empty message="No link clicks yet for this period." />
                    ) : (
                        <div style={{ height: Math.max(180, breakdown.length * 40) }}>
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={breakdown} layout="vertical" margin={{ top: 0, right: 16, left: 8, bottom: 0 }}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
                                    <XAxis type="number" allowDecimals={false} tick={{ fontSize: 12, fill: '#64748b' }} tickLine={false} />
                                    <YAxis type="category" dataKey="name" width={84} tick={{ fontSize: 12, fill: '#475569' }} tickLine={false} axisLine={false} />
                                    <Tooltip cursor={{ fill: '#f1f5f9' }} />
                                    <Bar dataKey="count" name="Clicks" fill="#7c3aed" radius={[0, 4, 4, 0]} barSize={18} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    )}
                </Panel>
            </div>

            <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                <Panel title="Most clicked links">
                    {topLinks.length === 0 ? (
                        <Empty message="Links your visitors click will appear here." />
                    ) : (
                        <ul className="space-y-4">
                            {topLinks.map((item) => (
                                <li key={`${item.linkType}-${item.label}`}>
                                    <div className="flex items-center justify-between text-sm mb-1.5">
                                        <span className="text-slate-700 truncate pr-3">{linkName(item.linkType, item.label)}</span>
                                        <span className="text-slate-800 font-medium">{item.count.toLocaleString()}</span>
                                    </div>
                                    <div className="h-2 rounded-full bg-slate-100">
                                        <div className="h-2 rounded-full bg-purple-600" style={{ width: `${(item.count / maxLinkClicks) * 100}%` }}></div>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    )}
                </Panel>

                {profileId === 'all' && (
                    <Panel title="Top performing profiles">
                        {topProfiles.length === 0 ? (
                            <Empty message="Profile comparisons will appear once your profiles get visits." />
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-sm">
                                    <thead>
                                        <tr className="text-left text-slate-500 border-b border-slate-200">
                                            <th className="py-2 pr-3 font-medium">Profile</th>
                                            <th className="py-2 pr-3 font-medium">Card</th>
                                            <th className="py-2 pr-3 font-medium text-right">Views</th>
                                            <th className="py-2 pr-3 font-medium text-right">Clicks</th>
                                            <th className="py-2 font-medium text-right">Engagement</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {topProfiles.map((item) => (
                                            <tr key={item.profileId} className="border-b border-slate-100 last:border-0">
                                                <td className="py-2.5 pr-3 text-slate-800 font-medium">{item.name}</td>
                                                <td className="py-2.5 pr-3 text-slate-500">{item.cardId ?? 'Not assigned'}</td>
                                                <td className="py-2.5 pr-3 text-right text-slate-700">{item.views.toLocaleString()}</td>
                                                <td className="py-2.5 pr-3 text-right text-slate-700">{item.clicks.toLocaleString()}</td>
                                                <td className="py-2.5 text-right text-slate-700">
                                                    {item.views ? `${Math.round((item.clicks / item.views) * 100)}%` : '0%'}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </Panel>
                )}
            </div>
        </div>
    );
}
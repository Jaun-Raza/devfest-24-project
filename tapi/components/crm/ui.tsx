import React from 'react'
import { LeadStatus } from '@/app/services/crm'

const STATUS_STYLES: Record<LeadStatus, string> = {
    new: 'bg-purple-100 text-purple-700',
    contacted: 'bg-blue-100 text-blue-700',
    qualified: 'bg-amber-100 text-amber-700',
    won: 'bg-green-100 text-green-700',
    lost: 'bg-slate-100 text-slate-600'
};

export const fieldClass = 'w-full px-4 py-2.5 border border-slate-200 rounded-xl bg-white text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500';

export const smallButton = 'inline-flex items-center gap-1.5 px-3 py-1.5 border border-slate-200 rounded-lg bg-white text-sm text-slate-700 hover:bg-slate-50 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed';

export const rowClass = 'border border-slate-200 rounded-xl p-4 bg-white/50 hover:bg-white/70 transition-colors duration-200';

export const StatusBadge: React.FC<{ status: LeadStatus }> = ({ status }) => (
    <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${STATUS_STYLES[status]}`}>{status}</span>
);

export const Spinner: React.FC = () => (
    <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
    </div>
);

export const formatDateTime = (value: string): string =>
    new Date(value).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });

export const formatDate = (value: string): string =>
    new Date(value).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });

export const isOverdue = (value: string | null): boolean => !!value && new Date(value).getTime() < Date.now();

const pad = (value: number): string => String(value).padStart(2, '0');

export const toInputValue = (date: Date): string =>
    `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;

export const inDays = (days: number): string => {
    const date = new Date();
    date.setDate(date.getDate() + days);
    date.setHours(9, 0, 0, 0);
    return toInputValue(date);
};
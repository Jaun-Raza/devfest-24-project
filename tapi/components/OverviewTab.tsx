"use client"
import React from 'react'
import { CreditCard, User, BadgeCheck, Calendar, Mail, MapPin, Hash, Plus, BarChart3, Users, KeyRound, ShoppingBag } from 'lucide-react'
import { AccountTab, UserData } from './types'
import { panelClass } from './styles'

interface Props {
    user: UserData | null;
    ordersCount: number;
    profilesCount: number;
    onNavigate: (tab: AccountTab) => void;
}

const formatDate = (value: string): string => {
    if (!value) return '—';
    return new Date(value).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
};

export default function OverviewTab({ user, ordersCount, profilesCount, onNavigate }: Props) {
    const details = [
        { label: 'Username', value: user?.username || '—', icon: User },
        { label: 'Email', value: user?.email || '—', icon: Mail },
        { label: 'City', value: user?.city || '—', icon: MapPin },
        { label: 'Member since', value: formatDate(user?.createdAt || ''), icon: Calendar }
    ];

    const actions = [
        { label: 'Order a card', icon: ShoppingBag, onClick: () => { window.location.href = '/design/basic'; } },
        { label: 'Create a profile', icon: Plus, onClick: () => { window.location.href = '/profile/create'; } },
        { label: 'View analytics', icon: BarChart3, onClick: () => onNavigate('analytics') },
        { label: 'Open CRM', icon: Users, onClick: () => onNavigate('crm') },
        { label: 'Change password', icon: KeyRound, onClick: () => onNavigate('security') }
    ];

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold text-slate-800 capitalize">Welcome back, {user?.username || 'User'}</h1>
                <p className="text-slate-600 mt-1">Manage your NFC cards, profiles and account settings.</p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className={`${panelClass} !p-5`}>
                    <CreditCard className="w-5 h-5 text-purple-600 mb-3" />
                    <p className="text-3xl font-bold text-slate-800">{ordersCount}</p>
                    <p className="text-sm text-slate-500">Card orders</p>
                </div>
                <div className={`${panelClass} !p-5`}>
                    <User className="w-5 h-5 text-purple-600 mb-3" />
                    <p className="text-3xl font-bold text-slate-800">{profilesCount}</p>
                    <p className="text-sm text-slate-500">Profiles</p>
                </div>
                <div className={`${panelClass} !p-5`}>
                    <BadgeCheck className={`w-5 h-5 mb-3 ${user?.isVerified ? 'text-green-600' : 'text-yellow-600'}`} />
                    <p className="text-3xl font-bold text-slate-800">{user?.isVerified ? 'Verified' : 'Pending'}</p>
                    <p className="text-sm text-slate-500">Account status</p>
                </div>
            </div>

            <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
                <div className={panelClass}>
                    <h2 className="text-xl font-bold text-slate-800 mb-4">Account details</h2>
                    <dl className="divide-y divide-slate-100">
                        {details.map(({ label, value, icon: Icon }) => (
                            <div key={label} className="flex items-center justify-between gap-4 py-3">
                                <dt className="flex items-center gap-2 text-sm text-slate-500">
                                    <Icon className="w-4 h-4" />
                                    {label}
                                </dt>
                                <dd className="text-sm font-medium text-slate-800 truncate">{value}</dd>
                            </div>
                        ))}
                    </dl>
                </div>

                <div className={panelClass}>
                    <h2 className="text-xl font-bold text-slate-800 mb-4">Quick actions</h2>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        {actions.map(({ label, icon: Icon, onClick }) => (
                            <button
                                key={label}
                                onClick={onClick}
                                className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white/60 px-4 py-4 text-left text-sm font-medium text-slate-700 hover:bg-white cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-500"
                            >
                                <span className="rounded-lg bg-purple-100 p-2 text-purple-700">
                                    <Icon className="w-4 h-4" />
                                </span>
                                {label}
                            </button>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
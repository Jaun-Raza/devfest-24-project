"use client"
import React from 'react'
import { LayoutDashboard, CreditCard, User, BarChart3, Users, ShieldCheck, LogOut } from 'lucide-react'
import { AccountTab, UserData } from './types'

interface Props {
    user: UserData | null;
    activeTab: AccountTab;
    onChange: (tab: AccountTab) => void;
    onLogout: () => void;
}

const ITEMS: { id: AccountTab; label: string; icon: React.ElementType }[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'orders', label: 'Orders', icon: CreditCard },
    { id: 'profiles', label: 'Profiles', icon: User },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'crm', label: 'CRM', icon: Users },
    { id: 'security', label: 'Security', icon: ShieldCheck }
];

export default function AccountSidebar({ user, activeTab, onChange, onLogout }: Props) {
    return (
        <aside className="lg:w-72 shrink-0">
            <div className="bg-white/80 backdrop-blur-xl shadow-xl rounded-3xl border border-white/20 p-3 lg:p-4 lg:sticky lg:top-8">
                <div className="hidden lg:flex items-center gap-3 p-2 mb-3">
                    <div className="h-12 w-12 rounded-full bg-gradient-to-r from-purple-600 to-blue-600 text-white flex items-center justify-center text-lg font-bold uppercase">
                        {user?.username?.charAt(0) || 'U'}
                    </div>
                    <div className="min-w-0">
                        <p className="font-semibold text-slate-800 truncate capitalize">{user?.username || 'User'}</p>
                        <p className="text-sm text-slate-500 truncate">{user?.email}</p>
                    </div>
                </div>

                <nav className="flex lg:flex-col gap-1 overflow-x-auto">
                    {ITEMS.map(({ id, label, icon: Icon }) => (
                        <button
                            key={id}
                            onClick={() => onChange(id)}
                            className={`shrink-0 whitespace-nowrap flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium cursor-pointer transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-500 ${
                                activeTab === id
                                    ? 'bg-purple-100 text-purple-700'
                                    : 'text-slate-600 hover:bg-slate-100'
                            }`}
                        >
                            <Icon className="w-4 h-4" />
                            {label}
                        </button>
                    ))}
                    <button
                        onClick={onLogout}
                        className="shrink-0 whitespace-nowrap flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium text-red-600 hover:bg-red-50 cursor-pointer lg:mt-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
                    >
                        <LogOut className="w-4 h-4" />
                        Log out
                    </button>
                </nav>
            </div>
        </aside>
    );
}
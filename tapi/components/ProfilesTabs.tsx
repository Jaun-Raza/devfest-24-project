"use client"
import React, { useState } from 'react'
import { User, CreditCard, MoreVertical, Edit, Trash2, Link, Unlink, ExternalLink, Calendar, Hash, Target, Users } from 'lucide-react'
import { OrderedCard, PaginationData, Profile } from './types'
import { panelClass, primaryButton } from './styles'
import Pagination from './Pagination'

interface Props {
    profiles: Profile[];
    loading: boolean;
    pagination: PaginationData;
    activeCards: OrderedCard[];
    onPageChange: (page: number) => void;
    onDelete: (profileId: string) => Promise<void>;
    onAssign: (profileId: string, cardId: string) => Promise<void>;
    onUnassign: (profileId: string) => Promise<void>;
}

const formatDate = (value: string): string => {
    return new Date(value).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
};

const itemClass = 'w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 cursor-pointer flex items-center';

export default function ProfilesTab({ profiles, loading, pagination, activeCards, onPageChange, onDelete, onAssign, onUnassign }: Props) {
    const [menu, setMenu] = useState<string | null>(null);
    const [assigning, setAssigning] = useState<string | null>(null);

    const closeMenus = (): void => {
        setMenu(null);
        setAssigning(null);
    };

    const run = async (action: () => Promise<void>): Promise<void> => {
        closeMenus();
        await action();
    };

    return (
        <div className={panelClass}>
            {menu && <div className="fixed inset-0 z-10" onClick={closeMenus}></div>}

            <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
                <h2 className="text-2xl font-bold text-slate-800 flex items-center">
                    <User className="mr-3 text-purple-600" />
                    Your profiles
                </h2>
                <button onClick={() => { window.location.href = '/profile/create'; }} className={`${primaryButton} !py-2 text-sm`}>
                    New profile
                </button>
            </div>

            {loading ? (
                <div className="flex items-center justify-center py-12">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
                </div>
            ) : profiles.length === 0 ? (
                <div className="text-center py-12">
                    <User className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                    <p className="text-slate-600 text-lg">No profiles created yet</p>
                    <button onClick={() => { window.location.href = '/profile/create'; }} className={`mt-4 ${primaryButton}`}>
                        Create your first profile
                    </button>
                </div>
            ) : (
                <>
                    <div className="space-y-4">
                        {profiles.map((profile) => (
                            <div key={profile.profileId} className="border border-slate-200 rounded-xl p-5 bg-white/50 hover:bg-white/70 transition-colors duration-200">
                                <div className="flex items-start justify-between gap-3">
                                    <div className="flex-1 min-w-0">
                                        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-slate-600 mb-3">
                                            <span className="flex items-center">
                                                <Hash className="w-4 h-4 mr-1" />
                                                {profile.profileId}
                                            </span>
                                            <span className="flex items-center">
                                                <CreditCard className="w-4 h-4 mr-1" />
                                                Template {profile.templateNumber}
                                            </span>
                                            <span className="flex items-center">
                                                <Calendar className="w-4 h-4 mr-1" />
                                                {formatDate(profile.createdAt)}
                                            </span>
                                        </div>
                                        {profile.assignedTo ? (
                                            <div className="flex items-center text-sm">
                                                <Target className="w-4 h-4 mr-1 text-green-600" />
                                                <span className="text-green-700 font-medium">Assigned to: {profile.assignedTo}</span>
                                            </div>
                                        ) : (
                                            <p className="text-sm text-slate-500">No card assigned</p>
                                        )}
                                    </div>

                                    <div className="relative">
                                        <button
                                            onClick={() => { setAssigning(null); setMenu(menu === profile.profileId ? null : profile.profileId); }}
                                            className="p-2 hover:bg-slate-100 rounded-lg transition-colors duration-200 cursor-pointer relative z-20"
                                            aria-label="Profile actions"
                                        >
                                            <MoreVertical className="w-5 h-5 text-slate-600" />
                                        </button>

                                        {menu === profile.profileId && (
                                            <div className="absolute right-0 mt-2 w-48 bg-white border border-slate-200 rounded-xl shadow-lg z-20 py-2">
                                                {profile.assignedTo ? (
                                                    <button onClick={() => run(() => onUnassign(profile.profileId))} className={itemClass}>
                                                        <Unlink className="w-4 h-4 mr-2" />
                                                        Unassign card
                                                    </button>
                                                ) : (
                                                    <div className="relative">
                                                        <button
                                                            onClick={() => setAssigning(assigning === profile.profileId ? null : profile.profileId)}
                                                            className={itemClass}
                                                        >
                                                            <Link className="w-4 h-4 mr-2" />
                                                            Assign card
                                                        </button>
                                                        {assigning === profile.profileId && (
                                                            <div className="absolute right-full top-0 mr-1 w-48 bg-white border border-slate-200 rounded-xl shadow-lg py-2 max-h-40 overflow-y-auto">
                                                                {activeCards.length === 0 ? (
                                                                    <div className="px-4 py-2 text-sm text-slate-500">No active cards available</div>
                                                                ) : (
                                                                    activeCards.map((card) => (
                                                                        <button
                                                                            key={card.cardId}
                                                                            onClick={() => run(() => onAssign(profile.profileId, card.cardId))}
                                                                            className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 cursor-pointer"
                                                                        >
                                                                            {card.displayName}
                                                                        </button>
                                                                    ))
                                                                )}
                                                            </div>
                                                        )}
                                                    </div>
                                                )}

                                                <button
                                                    onClick={() => { window.open(`/profile/${profile.profileId}?preview=1`, '_blank'); closeMenus(); }}
                                                    className={itemClass}
                                                >
                                                    <ExternalLink className="w-4 h-4 mr-2" />
                                                    View
                                                </button>

                                                <button
                                                    onClick={() => { window.location.href = `/crm/${profile.profileId}`; }}
                                                    className={itemClass}
                                                >
                                                    <Users className="w-4 h-4 mr-2" />
                                                    CRM
                                                </button>

                                                <button
                                                    onClick={() => { window.location.href = `/profile/edit/${profile.profileId}`; }}
                                                    className={itemClass}
                                                >
                                                    <Edit className="w-4 h-4 mr-2" />
                                                    Edit
                                                </button>

                                                <button
                                                    onClick={() => {
                                                        if (window.confirm('Delete this profile? This cannot be undone.')) run(() => onDelete(profile.profileId));
                                                    }}
                                                    className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 cursor-pointer flex items-center"
                                                >
                                                    <Trash2 className="w-4 h-4 mr-2" />
                                                    Delete
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                    <Pagination pagination={pagination} onPageChange={onPageChange} />
                </>
            )}
        </div>
    );
}
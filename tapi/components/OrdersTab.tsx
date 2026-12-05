"use client"
import React from 'react'
import { CreditCard, Hash } from 'lucide-react'
import { OrderedCard, PaginationData } from './types'
import { panelClass, primaryButton } from './styles'
import Pagination from './Pagination'

interface Props {
    cards: OrderedCard[];
    loading: boolean;
    pagination: PaginationData;
    onPageChange: (page: number) => void;
}

const STATUSES = ['pending', 'processing', 'delivered', 'cancelled'];

const getStatusColor = (status: string): string => {
    switch (status.toLowerCase()) {
        case 'pending': return 'bg-yellow-100 text-yellow-800';
        case 'processing': return 'bg-blue-100 text-blue-800';
        case 'delivered': return 'bg-green-100 text-green-800';
        case 'cancelled': return 'bg-red-100 text-red-800';
        default: return 'bg-gray-100 text-gray-800';
    }
};

const statusLabel = (status: string): string => {
    if (STATUSES.includes(status)) return status;
    const start = new Date(status);
    if (Number.isNaN(start.getTime())) return status;
    const end = new Date(start.getTime() + 7 * 24 * 60 * 60 * 1000);
    return `Expected delivery: ${start.toISOString().slice(0, 10)} - ${end.toISOString().slice(0, 10)}`;
};

export default function OrdersTab({ cards, loading, pagination, onPageChange }: Props) {
    return (
        <div className={panelClass}>
            <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
                <h2 className="text-2xl font-bold text-slate-800 flex items-center">
                    <CreditCard className="mr-3 text-purple-600" />
                    Your orders
                </h2>
                <button onClick={() => { window.location.href = '/design/basic'; }} className={`${primaryButton} !py-2 text-sm`}>
                    Order a card
                </button>
            </div>

            {loading ? (
                <div className="flex items-center justify-center py-12">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
                </div>
            ) : cards.length === 0 ? (
                <div className="text-center py-12">
                    <CreditCard className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                    <p className="text-slate-600 text-lg">No orders found</p>
                    <button onClick={() => { window.location.href = '/design/basic'; }} className={`mt-4 ${primaryButton}`}>
                        Create your first card
                    </button>
                </div>
            ) : (
                <>
                    <div className="space-y-4">
                        {cards.map((card) => {
                            const delivered = card.status.toLowerCase() === 'delivered';
                            return (
                                <div key={card.cardId} className="border border-slate-200 rounded-xl p-5 bg-white/50 hover:bg-white/70 transition-colors duration-200">
                                    <h3 className="text-lg font-semibold text-slate-800 mb-2">{card.displayName}</h3>
                                    <div className="flex flex-wrap items-center gap-3 text-sm text-slate-600">
                                        <span className="flex items-center">
                                            <Hash className="w-4 h-4 mr-1" />
                                            {card.cardId}
                                        </span>
                                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(card.status)}`}>
                                            {statusLabel(card.status)}
                                        </span>
                                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${delivered ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                            {delivered ? 'Active' : 'Inactive'}
                                        </span>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                    <Pagination pagination={pagination} onPageChange={onPageChange} />
                </>
            )}
        </div>
    );
}
"use client"
import React from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { PaginationData } from './types'

interface Props {
    pagination: PaginationData;
    onPageChange: (page: number) => void;
    pageSize?: number;
}

export default function Pagination({ pagination, onPageChange, pageSize = 5 }: Props) {
    return (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mt-6">
            <p className="text-sm text-slate-600">
                Showing {Math.min((pagination.currentPage - 1) * pageSize + 1, pagination.totalItems)} to{' '}
                {Math.min(pagination.currentPage * pageSize, pagination.totalItems)} of {pagination.totalItems} items
            </p>
            <div className="flex items-center space-x-2">
                <button
                    onClick={() => onPageChange(pagination.currentPage - 1)}
                    disabled={pagination.currentPage === 1}
                    className="p-2 border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                    aria-label="Previous page"
                >
                    <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="px-3 py-1 bg-purple-100 text-purple-700 rounded-lg font-medium">
                    {pagination.currentPage} of {pagination.totalPages}
                </span>
                <button
                    onClick={() => onPageChange(pagination.currentPage + 1)}
                    disabled={pagination.currentPage === pagination.totalPages}
                    className="p-2 border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                    aria-label="Next page"
                >
                    <ChevronRight className="w-4 h-4" />
                </button>
            </div>
        </div>
    );
}
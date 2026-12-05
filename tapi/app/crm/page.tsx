"use client"
import React from 'react'
import PageNav from '@/components/PageNav'
import CrmOverview from '@/components/crm/CrmOverview'

export default function CrmPage() {
    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-purple-50/30 py-8 px-4">
            <div className="max-w-5xl mx-auto relative mt-25">
                <PageNav className="mb-8" />
                <CrmOverview />
            </div>
        </div>
    );
}
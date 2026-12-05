"use client"
import React from 'react'
import PageNav from '@/components/PageNav'
import AnalyticsDashboard from '@/components/analytics/AnalyticsDashboard';

export default function AnalyticsPage() {
    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-purple-50/30 py-8 px-4">
            <div className="max-w-7xl mx-auto relative mt-25">
                <PageNav className="mb-8" />
                <AnalyticsDashboard />
            </div>
        </div>
    );
}
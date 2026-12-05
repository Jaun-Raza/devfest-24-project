"use client"
import React from 'react'
import { useRouter } from 'next/navigation'
import { ArrowLeft, Home } from 'lucide-react'

const buttonClass = "inline-flex items-center px-4 py-2 border border-slate-200 rounded-xl bg-white/80 text-sm font-medium text-slate-700 hover:bg-white transition-colors cursor-pointer";

const PageNav: React.FC<{ className?: string }> = ({ className = '' }) => {
    const router = useRouter();

    return (
        <div className={`flex items-center justify-between ${className}`}>
            <button onClick={() => router.back()} className={buttonClass}>
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back
            </button>
            <button onClick={() => router.push('/')} className={buttonClass}>
                <Home className="w-4 h-4 mr-2" />
                Home
            </button>
        </div>
    );
};

export default PageNav;
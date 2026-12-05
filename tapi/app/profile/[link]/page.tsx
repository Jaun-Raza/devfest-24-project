"use client"
import React, { useEffect, useRef, useState } from 'react'
import { useParams } from 'next/navigation'
import ProfileRenderer, { ProfileDetails, normalizeDetails } from '@/components/profileRenderer'
import { getPublicProfile } from '@/app/services/product'
import { trackView, trackClick } from '@/app/services/analytics'

interface PublicProfile {
    template: number;
    isPremium: boolean;
    details: ProfileDetails;
}

export default function ProfilePage() {
    const { link } = useParams<{ link: string }>();
    const [profile, setProfile] = useState<PublicProfile | null>(null);
    const [loading, setLoading] = useState<boolean>(true);
    const trackedKey = useRef<string | null>(null);

    useEffect(() => {
        let active = true;

        const load = async (): Promise<void> => {
            const res = await getPublicProfile(String(link));
            if (!active) return;
            if (res.success) {
                setProfile({
                    template: res.profile.template,
                    isPremium: !!res.profile.isPremium,
                    details: normalizeDetails(res.profile.profileDetails)
                });

                const params = new URLSearchParams(window.location.search);
                const source = params.get("source");
                const key = `${link}:${source ?? ""}`;
                if (!params.has("preview") && trackedKey.current !== key) {
                    trackedKey.current = key;
                    trackView(String(link), source);
                }
            }
            setLoading(false);
        };

        load();

        return () => {
            active = false;
        };
    }, [link]);

    const handleClick = (event: React.MouseEvent<HTMLDivElement>): void => {
        const anchor = (event.target as HTMLElement).closest("a");
        const href = anchor?.getAttribute("href");
        if (!anchor || !href || href.startsWith("#")) return;
        const params = new URLSearchParams(window.location.search);
        if (params.has("preview")) return;
        const source = params.get("source");
        trackClick(String(link), source, href, anchor.textContent ?? "");
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-slate-100 flex items-center justify-center">
                <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-purple-600"></div>
            </div>
        );
    }

    if (!profile) {
        return (
            <div className="min-h-screen bg-slate-100 flex items-center justify-center px-4">
                <div className="text-center">
                    <h1 className="text-2xl font-bold text-slate-800 mb-2">Profile not found</h1>
                    <p className="text-slate-600">This link is invalid or the profile was deleted.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-100 py-6 px-3" onClick={handleClick}>
            <ProfileRenderer template={profile.template} details={profile.details} isPremium={profile.isPremium} profileKey={String(link)} />
        </div>
    );
}
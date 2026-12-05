"use client"
import React, { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Cookies from 'js-cookie'
import ProfileForm from '@/components/Profileform'
import { ProfileDetails, normalizeDetails } from '@/components/profileRenderer'
import { getProfile, updateProfile } from '@/app/services/product'

interface LoadedProfile {
    template: number;
    isPremium: boolean;
    details: ProfileDetails;
}

const EditProfilePage: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const router = useRouter();
    const [loaded, setLoaded] = useState<LoadedProfile | null>(null);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string>('');

    useEffect(() => {
        let active = true;

        const load = async (): Promise<void> => {
            const token = Cookies.get('token');
            if (!token) {
                router.push('/auth');
                return;
            }
            const res = await getProfile({ token, profileId: String(id) });
            if (!active) return;
            if (res.success) {
                setLoaded({
                    template: res.profile.template,
                    isPremium: !!res.profile.isPremium,
                    details: normalizeDetails(res.profile.profileDetails)
                });
            } else {
                setError(res.message || 'Profile not found');
            }
            setLoading(false);
        };

        load();

        return () => {
            active = false;
        };
    }, [id, router]);

    const handleSubmit = async (template: number, details: ProfileDetails): Promise<string | null> => {
        const token = Cookies.get('token');
        if (!token) return 'Please log in to continue';

        const res = await updateProfile({ token, profileId: String(id), template, profileDetails: { ...details } });
        if (!res.success) return res.message || 'Could not update profile';

        router.push('/acc');
        return null;
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-purple-50/30 flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
                    <p className="text-slate-600">Loading profile...</p>
                </div>
            </div>
        );
    }

    if (!loaded) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-purple-50/30 flex items-center justify-center px-4">
                <div className="text-center">
                    <p className="text-slate-700 text-lg mb-4">{error}</p>
                    <button
                        onClick={() => router.push('/acc')}
                        className="bg-gradient-to-r from-purple-600 to-blue-600 text-white px-6 py-3 rounded-xl font-semibold cursor-pointer"
                    >
                        Back to account
                    </button>
                </div>
            </div>
        );
    }

    return (
        <ProfileForm
            title="Edit your profile"
            submitLabel="Save changes"
            initialTemplate={loaded.template}
            initialDetails={loaded.details}
            isPremium={loaded.isPremium}
            onSubmit={handleSubmit}
        />
    );
};

export default EditProfilePage;
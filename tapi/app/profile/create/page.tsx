"use client"
import React from 'react'
import { useRouter } from 'next/navigation'
import Cookies from 'js-cookie'
import ProfileForm from '@/components/Profileform'
import { ProfileDetails } from '@/components/profileRenderer'
import { createProfile } from '@/app/services/product'

const CreateProfilePage: React.FC = () => {
    const router = useRouter();

    const handleSubmit = async (template: number, details: ProfileDetails): Promise<string | null> => {
        const token = Cookies.get('token');
        if (!token) return 'Please log in to continue';

        const res = await createProfile({ token, template, profileDetails: { ...details } });
        if (!res.success) return res.message || 'Could not create profile';

        router.push('/acc');
        return null;
    };

    return (
        <ProfileForm
            title="Create your profile"
            submitLabel="Create profile"
            onSubmit={handleSubmit}
        />
    );
};

export default CreateProfilePage;
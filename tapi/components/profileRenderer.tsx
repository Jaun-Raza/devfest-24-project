import React, { ComponentProps } from 'react'
import ProfileTemplate1 from '@/components/template1'
import ProfileTemplate2 from '@/components/template2'
import ProfileTemplate3 from '@/components/template3'
import LeadCaptureForm from '@/components/LeadCaptureForm'

export interface WebsiteLink {
    title: string;
    url: string;
}

export interface LeadFormSettings {
    enabled: boolean;
    title: string;
    buttonLabel: string;
}

export interface ProfileDetails {
    bannerColor: string;
    bannerImage: string;
    backgroundColor: string;
    textColor: string;
    logo: string;
    businessName: string;
    username: string;
    location: string;
    email: string;
    address: string;
    productImages: string[];
    socialLinks: Record<string, string>;
    websiteLinks: WebsiteLink[];
    paymentMethods: Record<string, Record<string, string>>;
    leadForm: LeadFormSettings;
}

export const emptyDetails: ProfileDetails = {
    bannerColor: '#4F46E5',
    bannerImage: '',
    backgroundColor: '#FFFFFF',
    textColor: '#1F2937',
    logo: '',
    businessName: '',
    username: '',
    location: '',
    email: '',
    address: '',
    productImages: [],
    socialLinks: { instagram: '', facebook: '', twitter: '', snapchat: '', tiktok: '' },
    websiteLinks: [],
    paymentMethods: {},
    leadForm: { enabled: false, title: 'Get in touch', buttonLabel: 'Send' }
}

export const normalizeDetails = (raw?: Partial<ProfileDetails> | null): ProfileDetails => ({
    ...emptyDetails,
    ...(raw || {}),
    productImages: raw?.productImages || [],
    socialLinks: { ...emptyDetails.socialLinks, ...(raw?.socialLinks || {}) },
    websiteLinks: raw?.websiteLinks || [],
    paymentMethods: raw?.paymentMethods || {},
    leadForm: { ...emptyDetails.leadForm, ...(raw?.leadForm || {}) }
})

type TemplateProps = ComponentProps<typeof ProfileTemplate1>

const templates: Record<number, React.ComponentType<TemplateProps>> = {
    1: ProfileTemplate1,
    2: ProfileTemplate2 as unknown as React.ComponentType<TemplateProps>,
    3: ProfileTemplate3 as unknown as React.ComponentType<TemplateProps>
}

interface ProfileRendererProps {
    template: number;
    details: ProfileDetails;
    isPremium?: boolean;
    profileKey?: string;
}

const ProfileRenderer: React.FC<ProfileRendererProps> = ({ template, details, isPremium = false, profileKey }) => {
    const Template = templates[template] || ProfileTemplate1;

    return (
        <Template
            bannerColor={details.bannerColor}
            bannerImage={details.bannerImage || undefined}
            backgroundColor={details.backgroundColor}
            textColor={details.textColor}
            logo={details.logo || undefined}
            brandingLogo="/logo.png"
            businessName={details.businessName}
            username={details.username}
            location={details.location}
            email={details.email}
            address={details.address}
            productImages={details.productImages}
            socialLinks={details.socialLinks}
            websiteLinks={details.websiteLinks}
            paymentMethods={details.paymentMethods}
            isPremium={isPremium}
            showBranding={true}
            leadSlot={details.leadForm.enabled ? (
                <LeadCaptureForm
                    title={details.leadForm.title || 'Get in touch'}
                    buttonLabel={details.leadForm.buttonLabel || 'Send'}
                    textColor={details.textColor}
                    backgroundColor={details.backgroundColor}
                    profileKey={profileKey}
                />
            ) : undefined}
        />
    )
}

export default ProfileRenderer
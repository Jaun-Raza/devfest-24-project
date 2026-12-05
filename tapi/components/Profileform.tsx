"use client"
import React, { useState } from 'react'
import { ImagePlus, Trash2, Plus } from 'lucide-react'
import ProfileRenderer, { ProfileDetails, emptyDetails } from '@/components/profileRenderer'
import { uploadImage } from '@/app/services/product'
import PageNav from '@/components/PageNav'
import { PROFILE_LIMITS } from '@/components/planLimits'

const PAYMENT_OPTIONS: Record<string, string[]> = {
    easypaisa: ['Account Name', 'Account Number'],
    jazzcash: ['Account Name', 'Account Number'],
    bank: ['Bank Name', 'Account Name', 'Account Number']
};

const SOCIAL_KEYS = ['instagram', 'facebook', 'twitter', 'snapchat', 'tiktok'];

const inputClass = "w-full px-4 py-2.5 border border-slate-200 rounded-xl bg-white text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500";

type UploadResponse = {
    success: boolean;
    url?: string;
    message?: string;
};

const toBase64 = (file: File): Promise<string> =>
    new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = () => reject(new Error('Could not read the selected file'));
        reader.readAsDataURL(file);
    });

const uploadFile = async (file: File): Promise<string> => {
    const imageBase64 = await toBase64(file);
    const res = (await uploadImage({ imageBase64 })) as UploadResponse;
    if (!res.success || !res.url) throw new Error(res.message || 'Image upload failed');
    return res.url;
};

const cleanDetails = (details: ProfileDetails): ProfileDetails => {
    const paymentMethods: Record<string, Record<string, string>> = {};
    Object.entries(details.paymentMethods).forEach(([method, fields]) => {
        const filled = Object.fromEntries(Object.entries(fields).filter(([, value]) => value.trim()));
        if (Object.keys(filled).length > 0) paymentMethods[method] = filled;
    });
    return {
        ...details,
        websiteLinks: details.websiteLinks.filter((item) => item.title.trim() && item.url.trim()),
        paymentMethods
    };
};

const Section: React.FC<{ title: string; hint?: string; children: React.ReactNode }> = ({ title, hint, children }) => (
    <div className="bg-white/80 backdrop-blur-xl shadow-xl rounded-3xl p-6 border border-white/20">
        <h3 className="text-xl font-bold text-slate-800">{title}</h3>
        {hint && <p className="text-sm text-slate-500 mt-1">{hint}</p>}
        <div className="space-y-4 mt-4">{children}</div>
    </div>
);

const Field: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
    <label className="block">
        <span className="block text-sm font-medium text-slate-700 mb-1">{label}</span>
        {children}
    </label>
);

const ColorField: React.FC<{ label: string; value: string; onChange: (value: string) => void }> = ({ label, value, onChange }) => (
    <Field label={label}>
        <div className="flex items-center gap-2">
            <input
                type="color"
                value={value}
                onChange={(e) => onChange(e.target.value)}
                className="h-10 w-12 rounded-lg border border-slate-200 bg-white cursor-pointer p-1"
            />
            <input
                type="text"
                value={value}
                onChange={(e) => onChange(e.target.value)}
                className={inputClass}
            />
        </div>
    </Field>
);

const ImageUpload: React.FC<{
    label: string;
    value: string;
    onChange: (url: string) => void;
    onError: (message: string) => void;
}> = ({ label, value, onChange, onError }) => {
    const [uploading, setUploading] = useState<boolean>(false);
    const handleFile = async (e: React.ChangeEvent<HTMLInputElement>): Promise<void> => {
        const file = e.target.files?.[0];
        e.target.value = '';
        if (!file) return;
        setUploading(true);
        try {
            onChange(await uploadFile(file));
        } catch (err) {
            onError(err instanceof Error ? err.message : 'Image upload failed');
        } finally {
            setUploading(false);
        }
    };

    return (
        <div>
            <span className="block text-sm font-medium text-slate-700 mb-1">{label}</span>
            <div className="flex items-center gap-3">
                {value ? (
                    <img src={value} alt={label} className="w-14 h-14 rounded-xl object-cover border border-slate-200" />
                ) : (
                    <div className="w-14 h-14 rounded-xl bg-slate-100 border border-dashed border-slate-300" />
                )}
                <label className="inline-flex items-center px-4 py-2 border border-slate-200 rounded-xl text-sm text-slate-700 bg-white hover:bg-slate-50 cursor-pointer">
                    <ImagePlus className="w-4 h-4 mr-2" />
                    {uploading ? 'Uploading...' : value ? 'Change' : 'Upload'}
                    <input type="file" accept="image/*" className="hidden" onChange={handleFile} disabled={uploading} />
                </label>
                {value && (
                    <button
                        type="button"
                        onClick={() => onChange('')}
                        className="text-sm text-red-600 hover:underline cursor-pointer"
                    >
                        Remove
                    </button>
                )}
            </div>
        </div>
    );
};

interface ProfileFormProps {
    title: string;
    submitLabel: string;
    initialTemplate?: number;
    initialDetails?: ProfileDetails;
    isPremium?: boolean;
    onSubmit: (template: number, details: ProfileDetails) => Promise<string | null>;
}

const ProfileForm: React.FC<ProfileFormProps> = ({
    title,
    submitLabel,
    initialTemplate = 1,
    initialDetails = emptyDetails,
    isPremium = false,
    onSubmit
}) => {
    const [template, setTemplate] = useState<number>(initialTemplate);
    const [details, setDetails] = useState<ProfileDetails>(initialDetails);
    const [error, setError] = useState<string>('');
    const [saving, setSaving] = useState<boolean>(false);
    const [uploadingProducts, setUploadingProducts] = useState<boolean>(false);

    const setField = <K extends keyof ProfileDetails>(key: K, value: ProfileDetails[K]): void => {
        setDetails((prev) => ({ ...prev, [key]: value }));
    };

    const setSocial = (key: string, value: string): void => {
        setDetails((prev) => ({ ...prev, socialLinks: { ...prev.socialLinks, [key]: value } }));
    };

    const setPayment = (method: string, field: string, value: string): void => {
        setDetails((prev) => ({
            ...prev,
            paymentMethods: {
                ...prev.paymentMethods,
                [method]: { ...(prev.paymentMethods[method] || {}), [field]: value }
            }
        }));
    };

    const setLeadForm = <K extends keyof ProfileDetails['leadForm']>(key: K, value: ProfileDetails['leadForm'][K]): void => {
        setDetails((prev) => ({ ...prev, leadForm: { ...prev.leadForm, [key]: value } }));
    };

    const setWebsite = (index: number, key: 'title' | 'url', value: string): void => {
        setDetails((prev) => ({
            ...prev,
            websiteLinks: prev.websiteLinks.map((item, i) => (i === index ? { ...item, [key]: value } : item))
        }));
    };

    const addWebsite = (): void => {
        setDetails((prev) => ({ ...prev, websiteLinks: [...prev.websiteLinks, { title: '', url: '' }] }));
    };

    const removeWebsite = (index: number): void => {
        setDetails((prev) => ({ ...prev, websiteLinks: prev.websiteLinks.filter((_, i) => i !== index) }));
    };

    const removeProduct = (index: number): void => {
        setDetails((prev) => ({ ...prev, productImages: prev.productImages.filter((_, i) => i !== index) }));
    };

    const handleProducts = async (e: React.ChangeEvent<HTMLInputElement>): Promise<void> => {
        const files = Array.from(e.target.files || []);
        e.target.value = '';
        const room = PROFILE_LIMITS.products - details.productImages.length;
        if (files.length === 0 || room <= 0) return;
        setUploadingProducts(true);
        try {
            const urls: string[] = [];
            for (const file of files.slice(0, room)) {
                urls.push(await uploadFile(file));
            }
            setDetails((prev) => ({ ...prev, productImages: [...prev.productImages, ...urls] }));
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Image upload failed');
        } finally {
            setUploadingProducts(false);
        }
    };

    const cleaned = cleanDetails(details);

    const handleSubmit = async (): Promise<void> => {
        setError('');
        if (!cleaned.businessName.trim()) {
            setError('Business name is required');
            return;
        }
        if (!cleaned.username.trim()) {
            setError('Username is required');
            return;
        }
        setSaving(true);
        const message = await onSubmit(template, cleaned);
        if (message) setError(message);
        setSaving(false);
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-purple-50/30 py-8 px-4">
            <PageNav className="mt-8" />
            <div className="max-w-7xl mx-auto mt-25">
                <h1 className="text-4xl font-bold mb-8 text-center">
                    <span className="bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
                        {title}
                    </span>
                </h1>

                {error && (
                    <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm max-w-4xl mx-auto">
                        {error}
                    </div>
                )}

                <div className="grid lg:grid-cols-2 gap-8 items-start">
                    <div className="space-y-6">
                        <Section title="Template">
                            <div className="grid grid-cols-3 gap-3">
                                {[1, 2, 3].map((number) => (
                                    <button
                                        key={number}
                                        type="button"
                                        onClick={() => setTemplate(number)}
                                        className={`py-3 rounded-xl border text-sm font-semibold cursor-pointer transition-colors ${
                                            template === number
                                                ? 'bg-purple-100 border-purple-400 text-purple-700'
                                                : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                                        }`}
                                    >
                                        Template {number}
                                    </button>
                                ))}
                            </div>
                        </Section>

                        <Section title="Appearance">
                            <div className="grid sm:grid-cols-3 gap-4">
                                <ColorField label="Banner color" value={details.bannerColor} onChange={(v) => setField('bannerColor', v)} />
                                <ColorField label="Background" value={details.backgroundColor} onChange={(v) => setField('backgroundColor', v)} />
                                <ColorField label="Text" value={details.textColor} onChange={(v) => setField('textColor', v)} />
                            </div>
                            <ImageUpload label="Banner image" value={details.bannerImage} onChange={(v) => setField('bannerImage', v)} onError={setError} />
                            <p>Image should be under 2 MB.</p>
                            <ImageUpload label="Logo" value={details.logo} onChange={(v) => setField('logo', v)} onError={setError} />
                            <p>Image should be under 2 MB.</p>
                        </Section>

                        <Section title="Business details">
                            <Field label="Business name">
                                <input className={inputClass} value={details.businessName} maxLength={80} onChange={(e) => setField('businessName', e.target.value)} />
                            </Field>
                            <Field label="Username">
                                <input className={inputClass} value={details.username} maxLength={50} placeholder="@yourname" onChange={(e) => setField('username', e.target.value)} />
                            </Field>
                            <Field label="Email">
                                <input type="email" className={inputClass} value={details.email} maxLength={120} onChange={(e) => setField('email', e.target.value)} />
                            </Field>
                            <Field label="Location">
                                <input className={inputClass} value={details.location} maxLength={100} placeholder="City, Country" onChange={(e) => setField('location', e.target.value)} />
                            </Field>
                            <Field label="Address">
                                <input className={inputClass} value={details.address} maxLength={200} onChange={(e) => setField('address', e.target.value)} />
                            </Field>
                        </Section>

                        <Section title="Products" hint={`Up to ${PROFILE_LIMITS.products} images`}>
                            <div className="flex flex-wrap gap-3">
                                {details.productImages.map((url, index) => (
                                    <div key={`${url}-${index}`} className="relative w-20 h-20">
                                        <img src={url} alt={`Product ${index + 1}`} className="w-full h-full object-cover rounded-xl border border-slate-200" />
                                        <button
                                            type="button"
                                            onClick={() => removeProduct(index)}
                                            className="absolute -top-2 -right-2 p-1 bg-white border border-slate-200 rounded-full shadow cursor-pointer"
                                        >
                                            <Trash2 className="w-3 h-3 text-red-600" />
                                        </button>
                                    </div>
                                ))}
                                {details.productImages.length < PROFILE_LIMITS.products && (
                                    <label className="w-20 h-20 flex flex-col items-center justify-center border border-dashed border-slate-300 rounded-xl text-xs text-slate-500 hover:bg-slate-50 cursor-pointer">
                                        <ImagePlus className="w-5 h-5 mb-1" />
                                        {uploadingProducts ? 'Uploading' : 'Add'}
                                        <input type="file" accept="image/*" multiple className="hidden" onChange={handleProducts} disabled={uploadingProducts} />
                                    </label>
                                )}
                            </div>
                        </Section>

                        <Section title="Social links" hint={`Up to ${PROFILE_LIMITS.socials} links`}>
                            {SOCIAL_KEYS.map((key) => (
                                <Field key={key} label={key.charAt(0).toUpperCase() + key.slice(1)}>
                                    <input
                                        className={inputClass}
                                        value={details.socialLinks[key] || ''}
                                        placeholder={`https://${key}.com/yourname`}
                                        onChange={(e) => setSocial(key, e.target.value)}
                                    />
                                </Field>
                            ))}
                        </Section>

                        <Section title="Website links" hint={`Up to ${PROFILE_LIMITS.websites} links`}>
                            {details.websiteLinks.map((item, index) => (
                                <div key={index} className="flex items-start gap-2">
                                    <input className={inputClass} placeholder="Title" value={item.title} maxLength={60} onChange={(e) => setWebsite(index, 'title', e.target.value)} />
                                    <input className={inputClass} placeholder="https://example.com" value={item.url} onChange={(e) => setWebsite(index, 'url', e.target.value)} />
                                    <button type="button" onClick={() => removeWebsite(index)} className="p-2.5 border border-slate-200 rounded-xl hover:bg-red-50 cursor-pointer">
                                        <Trash2 className="w-4 h-4 text-red-600" />
                                    </button>
                                </div>
                            ))}
                            {details.websiteLinks.length < PROFILE_LIMITS.websites && (
                                <button
                                    type="button"
                                    onClick={addWebsite}
                                    className="inline-flex items-center px-4 py-2 border border-slate-200 rounded-xl text-sm text-slate-700 hover:bg-slate-50 cursor-pointer"
                                >
                                    <Plus className="w-4 h-4 mr-2" />
                                    Add link
                                </button>
                            )}
                        </Section>

                        <Section title="Payment options" hint={`Up to ${PROFILE_LIMITS.payments} options`}>
                            {Object.entries(PAYMENT_OPTIONS).map(([method, fields]) => (
                                <div key={method} className="border border-slate-200 rounded-xl p-4 bg-white/50 space-y-3">
                                    <p className="text-sm font-semibold text-slate-800 capitalize">{method}</p>
                                    {fields.map((field) => (
                                        <Field key={field} label={field}>
                                            <input
                                                className={inputClass}
                                                value={details.paymentMethods[method]?.[field] || ''}
                                                maxLength={100}
                                                onChange={(e) => setPayment(method, field, e.target.value)}
                                            />
                                        </Field>
                                    ))}
                                </div>
                            ))}
                        </Section>

                        <Section title="Lead form" hint="Visitors can leave their details. Leads are saved to this profile's CRM.">
                            <label className="flex items-center gap-3 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={details.leadForm.enabled}
                                    onChange={(e) => setLeadForm('enabled', e.target.checked)}
                                    className="h-4 w-4 accent-purple-600 cursor-pointer"
                                />
                                <span className="text-sm font-medium text-slate-700">Show lead form on this profile</span>
                            </label>
                            {details.leadForm.enabled && (
                                <div className="grid sm:grid-cols-2 gap-4">
                                    <Field label="Form title">
                                        <input className={inputClass} value={details.leadForm.title} maxLength={60} onChange={(e) => setLeadForm('title', e.target.value)} />
                                    </Field>
                                    <Field label="Button text">
                                        <input className={inputClass} value={details.leadForm.buttonLabel} maxLength={30} onChange={(e) => setLeadForm('buttonLabel', e.target.value)} />
                                    </Field>
                                </div>
                            )}
                        </Section>

                        <button
                            type="button"
                            onClick={handleSubmit}
                            disabled={saving || uploadingProducts}
                            className="w-full bg-gradient-to-r from-purple-600 to-blue-600 text-white px-6 py-3 rounded-xl font-semibold cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {saving ? 'Saving...' : submitLabel}
                        </button>
                    </div>

                    <div className="lg:sticky lg:top-24">
                        <p className="text-sm font-medium text-slate-600 mb-3 text-center">Live preview</p>
                        <ProfileRenderer template={template} details={cleaned} isPremium={isPremium} />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProfileForm;

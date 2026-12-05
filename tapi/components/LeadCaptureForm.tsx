"use client"
import React, { useState } from 'react'
import { submitLead } from '@/app/services/crm'

interface Props {
    title: string;
    buttonLabel: string;
    textColor: string;
    backgroundColor: string;
    profileKey?: string;
}

const empty = { name: '', email: '', phone: '', company: '', message: '' };

const LeadCaptureForm: React.FC<Props> = ({ title, buttonLabel, textColor, backgroundColor, profileKey }) => {
    const [fields, setFields] = useState(empty);
    const [website, setWebsite] = useState('');
    const [state, setState] = useState<'idle' | 'sending' | 'done'>('idle');
    const [error, setError] = useState('');

    const line = 'color-mix(in srgb, currentColor 25%, transparent)';
    const inputStyle: React.CSSProperties = { borderColor: line, backgroundColor: 'transparent', color: 'inherit' };
    const inputClass = 'w-full px-3 py-2 rounded-lg border text-sm bg-transparent placeholder:opacity-50 focus:outline-none';

    const set = (key: keyof typeof empty, value: string): void => setFields((prev) => ({ ...prev, [key]: value }));

    const submit = async (e: React.FormEvent): Promise<void> => {
        e.preventDefault();
        if (!profileKey || state === 'sending') return;
        setError('');
        if (!fields.name.trim()) return setError('Please enter your name');
        if (!fields.email.trim() && !fields.phone.trim()) return setError('Add an email or phone number');
        setState('sending');
        const res = await submitLead(profileKey, { ...fields, website });
        if (res.success) {
            setFields(empty);
            setState('done');
        } else {
            setError(res.error || 'Could not send, try again');
            setState('idle');
        }
    };

    return (
        <div style={{ color: textColor }}>
            <h3 className="text-lg font-semibold mb-3">{title}</h3>
            {state === 'done' ? (
                <div className="p-4 rounded-lg border text-sm text-center" style={{ borderColor: line }}>
                    Thanks, your details were sent.
                </div>
            ) : (
                <form onSubmit={submit} className="space-y-2">
                    <input className={inputClass} style={inputStyle} placeholder="Name" maxLength={100} value={fields.name} onChange={(e) => set('name', e.target.value)} />
                    <input type="email" className={inputClass} style={inputStyle} placeholder="Email" maxLength={120} value={fields.email} onChange={(e) => set('email', e.target.value)} />
                    <input type="tel" className={inputClass} style={inputStyle} placeholder="Phone" maxLength={30} value={fields.phone} onChange={(e) => set('phone', e.target.value)} />
                    <input className={inputClass} style={inputStyle} placeholder="Company (optional)" maxLength={100} value={fields.company} onChange={(e) => set('company', e.target.value)} />
                    <textarea className={`${inputClass} resize-none`} style={inputStyle} rows={3} placeholder="Message (optional)" maxLength={1000} value={fields.message} onChange={(e) => set('message', e.target.value)} />
                    <input
                        tabIndex={-1}
                        autoComplete="off"
                        aria-hidden="true"
                        className="hidden"
                        value={website}
                        onChange={(e) => setWebsite(e.target.value)}
                    />
                    {error && <p className="text-xs opacity-80">{error}</p>}
                    <button
                        type="submit"
                        disabled={!profileKey || state === 'sending'}
                        className="w-full py-2.5 rounded-lg text-sm font-semibold cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                        style={{ backgroundColor: textColor, color: backgroundColor }}
                    >
                        {state === 'sending' ? 'Sending...' : buttonLabel}
                    </button>
                </form>
            )}
        </div>
    );
};

export default LeadCaptureForm;
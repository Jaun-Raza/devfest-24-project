"use client"
import React, { useState } from 'react'
import { KeyRound, LogOut, Mail } from 'lucide-react'
import { forgotPassword, verifyResetOtp, resetPassword } from '@/app/services/auth'
import { panelClass, primaryButton, secondaryButton, inputClass } from './styles'

interface Props {
    email: string;
    onLogout: () => void;
}

type Step = 'idle' | 'otp' | 'password';

export default function SecurityTab({ email, onLogout }: Props) {
    const [step, setStep] = useState<Step>('idle');
    const [otp, setOtp] = useState<string>('');
    const [password, setPassword] = useState<string>('');
    const [confirm, setConfirm] = useState<string>('');
    const [busy, setBusy] = useState<boolean>(false);
    const [error, setError] = useState<string>('');
    const [notice, setNotice] = useState<string>('');

    const reset = (message: string): void => {
        setStep('idle');
        setOtp('');
        setPassword('');
        setConfirm('');
        setError('');
        setNotice(message);
    };

    const sendCode = async (): Promise<void> => {
        setBusy(true);
        setError('');
        setNotice('');
        const res = await forgotPassword({ email });
        setBusy(false);
        if (res.success) {
            setStep('otp');
            setNotice(`We sent a 6-digit code to ${email}. It expires in 10 minutes.`);
        } else {
            setError(res.message);
        }
    };

    const checkCode = async (event: React.FormEvent): Promise<void> => {
        event.preventDefault();
        if (!/^\d{6}$/.test(otp)) {
            setError('Enter the 6-digit code from your email.');
            return;
        }
        setBusy(true);
        setError('');
        const res = await verifyResetOtp({ email, otp });
        setBusy(false);
        if (res.success) {
            setStep('password');
            setNotice('Code verified. Choose your new password.');
        } else {
            setError(res.message);
        }
    };

    const savePassword = async (event: React.FormEvent): Promise<void> => {
        event.preventDefault();
        if (password.length < 8) {
            setError('Password must be at least 8 characters.');
            return;
        }
        if (password !== confirm) {
            setError('Passwords do not match.');
            return;
        }
        setBusy(true);
        setError('');
        const res = await resetPassword({ email, otp, password });
        setBusy(false);
        if (res.success) {
            reset('Your password has been changed.');
        } else {
            setError(res.message);
        }
    };

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold text-slate-800">Security</h1>
                <p className="text-slate-600 mt-1">Keep your account protected.</p>
            </div>

            <div className={panelClass}>
                <h2 className="text-xl font-bold text-slate-800 mb-1 flex items-center">
                    <KeyRound className="mr-3 text-purple-600" />
                    Change password
                </h2>
                <p className="text-sm text-slate-600 mb-6 flex items-center">
                    <Mail className="w-4 h-4 mr-2" />
                    We verify changes with a code sent to {email || 'your email'}.
                </p>

                {error && (
                    <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">{error}</div>
                )}
                {notice && (
                    <div className="mb-4 bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-xl text-sm">{notice}</div>
                )}

                {step === 'idle' && (
                    <button onClick={sendCode} disabled={busy || !email} className={primaryButton}>
                        {busy ? 'Sending code...' : 'Send verification code'}
                    </button>
                )}

                {step === 'otp' && (
                    <form onSubmit={checkCode} className="max-w-sm space-y-4">
                        <div>
                            <label htmlFor="otp" className="block text-sm font-medium text-slate-700 mb-1">Verification code</label>
                            <input
                                id="otp"
                                inputMode="numeric"
                                maxLength={6}
                                value={otp}
                                onChange={(event) => setOtp(event.target.value.replace(/\D/g, ''))}
                                className={`${inputClass} tracking-widest`}
                                placeholder="000000"
                                autoComplete="one-time-code"
                            />
                        </div>
                        <div className="flex flex-wrap gap-3">
                            <button type="submit" disabled={busy} className={primaryButton}>
                                {busy ? 'Verifying...' : 'Verify code'}
                            </button>
                            <button type="button" onClick={sendCode} disabled={busy} className={secondaryButton}>
                                Resend code
                            </button>
                        </div>
                    </form>
                )}

                {step === 'password' && (
                    <form onSubmit={savePassword} className="max-w-sm space-y-4">
                        <div>
                            <label htmlFor="new-password" className="block text-sm font-medium text-slate-700 mb-1">New password</label>
                            <input
                                id="new-password"
                                type="password"
                                value={password}
                                onChange={(event) => setPassword(event.target.value)}
                                className={inputClass}
                                autoComplete="new-password"
                            />
                        </div>
                        <div>
                            <label htmlFor="confirm-password" className="block text-sm font-medium text-slate-700 mb-1">Confirm new password</label>
                            <input
                                id="confirm-password"
                                type="password"
                                value={confirm}
                                onChange={(event) => setConfirm(event.target.value)}
                                className={inputClass}
                                autoComplete="new-password"
                            />
                        </div>
                        <div className="flex flex-wrap gap-3">
                            <button type="submit" disabled={busy} className={primaryButton}>
                                {busy ? 'Saving...' : 'Save password'}
                            </button>
                            <button type="button" onClick={() => reset('')} disabled={busy} className={secondaryButton}>
                                Cancel
                            </button>
                        </div>
                    </form>
                )}
            </div>

            <div className={panelClass}>
                <h2 className="text-xl font-bold text-slate-800 mb-1 flex items-center">
                    <LogOut className="mr-3 text-red-500" />
                    Log out
                </h2>
                <p className="text-sm text-slate-600 mb-4">End your session on this device.</p>
                <button onClick={onLogout} className="border border-red-200 bg-red-50 text-red-600 px-6 py-3 rounded-xl font-semibold cursor-pointer hover:bg-red-100">
                    Log out
                </button>
            </div>
        </div>
    );
}
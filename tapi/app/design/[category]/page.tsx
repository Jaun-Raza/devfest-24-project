"use client"
import React, { useEffect, useState } from 'react'
import { Palette, Eye, Settings, Link, QrCode, User, Type, ToggleLeft, ToggleRight, RotateCcw } from 'lucide-react'
import { useParams } from 'next/navigation';
import { uploadImage } from '@/app/services/product';
import PageNav from '@/components/PageNav';

type BasicCardState = {
    color: string;
    displayName: string;
    displayNameColor: string;
    qrCodeColor: string;
    customLink: string;
    enableCustomLink: boolean;
};

type CustomCardState = {
    frontColor: string;
    backColor: string;
    bg: string;
    logo: string;
    logoSize: number;
    displayName: string;
    displayNameColor: string;
    qrCodeColor: string;
    poweredBytaruf: boolean;
    qrPosition: string;
    namePosition: string;
    customLink: string;
    enableCustomLink: boolean;
};

const defaultBasicCard: BasicCardState = {
    color: 'blue',
    displayName: '',
    displayNameColor: '#ffffff',
    qrCodeColor: '#ffffff',
    customLink: '',
    enableCustomLink: false,
};

const defaultCustomCard: CustomCardState = {
    frontColor: '#6366f1',
    backColor: '#8b5cf6',
    bg: '',
    logo: '',
    logoSize: 128,
    displayName: '',
    displayNameColor: '#ffffff',
    qrCodeColor: '#ffffff',
    poweredBytaruf: true,
    qrPosition: 'center',
    namePosition: 'bottom-center',
    customLink: '',
    enableCustomLink: false,
};

const CardDesignerPage = () => {
    const params = useParams<{ category: string }>();
    const category = params?.category;

    const [error, setError] = useState<string>("");
    const [success, setSuccess] = useState<string>("");
    const [btnStatus, setBtnStatus] = useState<string>("Save & Checkout");

    const [basicCard, setBasicCard] = useState<BasicCardState>(defaultBasicCard);
    const [customCard, setCustomCard] = useState<CustomCardState>(defaultCustomCard);

    useEffect(() => {
        const alreadyDesigned = localStorage.getItem('pendingOrder');
        if (alreadyDesigned) {
            const parsed = JSON.parse(alreadyDesigned);
            if (parsed.frontColor) {
                setCustomCard(parsed as CustomCardState);
            } else {
                setBasicCard(parsed as BasicCardState);
            }
        }
    }, [])

    const cardColors = [
        { name: 'blue', value: '#3b82f6' },
        { name: 'black', value: '#000' },
        { name: 'purple', value: '#8b5cf6' },
        { name: 'green', value: '#10b981' },
        { name: 'red', value: '#ef4444' },
        { name: 'orange', value: '#f97316' },
        { name: 'pink', value: '#ec4899' },
    ];

    const positions = [
        { name: 'center', label: 'Center' },
        { name: 'bottom-center', label: 'Bottom Center' },
        { name: 'top-right', label: 'Top Right' },
        { name: 'top-left', label: 'Top Left' },
        { name: 'bottom-left', label: 'Bottom Left' },
        { name: 'bottom-right', label: 'Bottom Right' }
    ];

    const getPositionClasses = (position: string): string => {
        switch (position) {
            case 'top-right': return 'top-4 right-4';
            case 'top-left': return 'top-4 left-4';
            case 'bottom-left': return 'bottom-4 left-4';
            case 'bottom-right': return 'bottom-4 right-4';
            case 'bottom-center': return 'bottom-4 left-1/2 transform -translate-x-1/2';
            default: return 'top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2';
        }
    };

    const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL ?? '';

    const isAlreadyUploaded = (value: string): boolean => {
        return backendUrl !== '' && value.includes(backendUrl);
    };

    const readFileAsDataUrl = (
        event: React.ChangeEvent<HTMLInputElement>,
        onLoad: (result: string) => void
    ) => {
        const file = event.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (e: ProgressEvent<FileReader>) => {
            const result = e.target?.result;
            if (typeof result === 'string') {
                onLoad(result);
            }
        };
        reader.readAsDataURL(file);
    };

    const handleBackgroundUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
        readFileAsDataUrl(event, (result) => {
            setCustomCard((prev) => ({ ...prev, bg: result }));
        });
    };

    const handleLogoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
        readFileAsDataUrl(event, (result) => {
            setCustomCard((prev) => ({ ...prev, logo: result }));
        });
    };

    const resetBasicCard = () => {
        setBasicCard({ ...defaultBasicCard });
        localStorage.removeItem('pendingOrder')
    };

    const resetCustomCard = () => {
        setCustomCard({ ...defaultCustomCard });
        localStorage.removeItem('pendingOrder')
    };

    const saveBasicDesign = async () => {
        setSuccess('');
        setError('');
        setBtnStatus('loading...');

        if (basicCard.displayName.length > 28) {
            setError('Display name cannot exceed 28 characters.');
            setBtnStatus('Save & Checkout');
            return;
        }

        if (basicCard.enableCustomLink && basicCard.customLink === '') {
            setError('Please provide a username as you enabled a custom link.');
            setBtnStatus('Save & Checkout');
            return;
        }

        const basicCardDesign: BasicCardState = { ...basicCard };

        if (!basicCardDesign.enableCustomLink) {
            basicCardDesign.customLink = `${Math.floor(Math.random() * 99999999)}`
        }

        localStorage.setItem('pendingOrder', JSON.stringify(basicCardDesign))
        window.location.href = '/checkout'
    }

    const saveCustomDesign = async () => {
        setSuccess('')
        setError('')
        setBtnStatus('loading...');

        const customCardDesign: CustomCardState = { ...customCard }

        if (!customCard.displayName.length) {
            setError('Display name is required.');
            setBtnStatus('Save & Checkout')
            return;
        }

        if (customCard.displayName.length > 28) {
            setError('Display name cannot exceed 28 characters.');
            setBtnStatus('Save & Checkout')
            return;
        }

        if (customCard.enableCustomLink && customCard.customLink === '') {
            setError('Please provide a username to enable a custom link.');
            setBtnStatus('Save & Checkout');
            return;
        }

        if (customCard.bg !== '' && !isAlreadyUploaded(customCard.bg)) {
            setBtnStatus('Uploading background image...')
            const BgRes = await uploadImage({ imageBase64: customCard.bg });

            if (!BgRes.success) {
                setError(BgRes.message);
                setBtnStatus('Save & Checkout')
                return;
            }

            customCardDesign.bg = BgRes.url;
        }

        if (customCard.logo !== '' && !isAlreadyUploaded(customCard.logo)) {
            setBtnStatus('Uploading logo...')
            const logoRes = await uploadImage({ imageBase64: customCard.logo });

            if (!logoRes.success) {
                setError(logoRes.message);
                setBtnStatus('Save & Checkout')
                return;
            }

            customCardDesign.logo = logoRes.url;
        }

        if (!customCard.enableCustomLink) {
            customCardDesign.customLink = `${Math.floor(Math.random() * 99999999)}`
        }

        localStorage.setItem('pendingOrder', JSON.stringify(customCardDesign))
        window.location.href = '/checkout'
    }


    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-purple-50/30 py-8 px-4">
            <PageNav className="mt-8" />
            <div className="max-w-7xl mx-auto relative z-10 mt-20">
                <div className="text-center mb-12">
                    <h1 className="text-5xl font-bold mb-4">
                        <span className="bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
                            {category === 'basic' ? 'Basic' : 'Custom'} Card Designer
                        </span>
                    </h1>
                    <p className="text-slate-600 text-lg">
                        {category === 'basic'
                            ? 'Create your professional NFC card with our pre-designed templates'
                            : 'Design a fully customized NFC card that reflects your brand'
                        }
                    </p>
                </div>

                <div className="grid lg:grid-cols-2 gap-12">
                    <div className="bg-white/80 backdrop-blur-xl shadow-2xl rounded-3xl p-8 border border-white/20">


                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-2xl font-bold text-slate-800 flex items-center">
                                <Settings className="mr-3 text-purple-600" />
                                Card Settings
                            </h3>
                            <button
                                onClick={category === 'basic' ? resetBasicCard : resetCustomCard}
                                className="flex items-center px-3 py-2 text-slate-600 hover:text-red-600 transition-colors duration-200 bg-slate-100 hover:bg-red-50 rounded-lg cursor-pointer"
                                title="Reset all settings"
                            >
                                <RotateCcw className="w-4 h-4 mr-1" />
                                Reset
                            </button>
                        </div>

                        {category === 'basic' ? (
                            <div className="space-y-6">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-3">
                                        <Palette className="inline w-4 h-4 mr-2" />
                                        Choose Color
                                    </label>
                                    <div className="grid grid-cols-4 gap-3">
                                        {cardColors.map((color) => (
                                            <button
                                                key={color.name}
                                                type="button"
                                                onClick={() => setBasicCard({ ...basicCard, color: color.name })}
                                                className={`w-16 h-16 cursor-pointer rounded-xl shadow-lg transition-all duration-300 ${basicCard.color === color.name
                                                    ? 'ring-4 ring-purple-500 scale-110'
                                                    : 'hover:scale-105'
                                                    }`}
                                                style={{ backgroundColor: color.value }}
                                            />
                                        ))}
                                    </div>
                                </div>

                                <div className="relative group">
                                    <label className="block text-sm font-medium text-slate-700 mb-2">
                                        <User className="inline w-4 h-4 mr-2" />
                                        Display Name
                                    </label>
                                    <input
                                        type="text"
                                        placeholder="Enter your name"
                                        value={basicCard.displayName}
                                        onChange={(e) => setBasicCard({ ...basicCard, displayName: e.target.value })}
                                        className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500 transition-all duration-300 bg-white/50 backdrop-blur-sm"
                                    />
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-2">
                                            <Type className="inline w-4 h-4 mr-2" />
                                            Name Color
                                        </label>
                                        <input
                                            type="color"
                                            value={basicCard.displayNameColor}
                                            onChange={(e) => setBasicCard({ ...basicCard, displayNameColor: e.target.value })}
                                            className="w-full h-12 border-2 border-slate-200 rounded-xl cursor-pointer"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-2">
                                            <QrCode className="inline w-4 h-4 mr-2" />
                                            QR Color
                                        </label>
                                        <input
                                            type="color"
                                            value={basicCard.qrCodeColor}
                                            onChange={(e) => setBasicCard({ ...basicCard, qrCodeColor: e.target.value })}
                                            className="w-full h-12 border-2 border-slate-200 rounded-xl cursor-pointer"
                                        />
                                    </div>
                                </div>

                                <div className="bg-gradient-to-r from-purple-50 to-blue-50 p-4 rounded-xl">
                                    <div className="flex items-center justify-between mb-3">
                                        <label className="flex items-center text-sm font-medium text-slate-700">
                                            <Link className="w-4 h-4 mr-2" />
                                            Custom Domain Link (Username)
                                        </label>
                                        <button
                                            type="button"
                                            onClick={() => setBasicCard({ ...basicCard, enableCustomLink: !basicCard.enableCustomLink })}
                                            className="text-purple-600 cursor-pointer"
                                        >
                                            {basicCard.enableCustomLink ?
                                                <ToggleRight className="w-8 h-8" /> :
                                                <ToggleLeft className="w-8 h-8" />
                                            }
                                        </button>
                                    </div>
                                    {basicCard.enableCustomLink && (
                                        <>
                                            <div className="flex items-center space-x-1 mb-2">
                                                <span className="text-slate-500 text-sm">taruf.cards/</span>
                                                <input
                                                    type="text"
                                                    placeholder='username'
                                                    value={basicCard.customLink}
                                                    onChange={(e) => setBasicCard({ ...basicCard, customLink: e.target.value.toLowerCase() })}
                                                    className="flex-1 px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500/50 bg-white/70 text-sm"
                                                />
                                            </div>
                                            <div className="text-left flex flex-col gap-2">
                                                <span className="text-xs text-gray-400">eg: https://taruf.cards/hasan</span>
                                                <span className="text-xs text-gray-400">eg: https://taruf.cards/rafeh</span>
                                            </div>
                                            <div className="text-right">
                                                <span className="text-sm font-bold text-purple-600">+300 PKR</span>
                                            </div>
                                        </>
                                    )}
                                </div>

                                {error && (
                                    <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm animate-fadeIn">
                                        {error}
                                    </div>
                                )}
                                {success && (
                                    <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-xl text-sm animate-fadeIn">
                                        {success}
                                    </div>
                                )}

                                <button
                                    onClick={saveBasicDesign}
                                    disabled={btnStatus !== 'Save & Checkout'}
                                    className={`w-full bg-gradient-to-r from-purple-600 to-blue-600 text-white py-4 px-6 rounded-xl font-semibold text-lg transition-all duration-300 transform 
        ${btnStatus === 'Save & Checkout'
                                            ? "hover:from-purple-700 hover:to-blue-700 hover:scale-[1.02] hover:shadow-lg cursor-pointer"
                                            : "opacity-70 cursor-not-allowed"}`}
                                >
                                    {btnStatus}
                                </button>

                            </div>
                        ) : (
                            <div className="space-y-6">
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-2">
                                            Front Color
                                        </label>
                                        <input
                                            type="color"
                                            value={customCard.frontColor}
                                            onChange={(e) => setCustomCard({ ...customCard, frontColor: e.target.value })}
                                            className="w-full h-12 border-2 border-slate-200 rounded-xl cursor-pointer"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-2">
                                            Back Color
                                        </label>
                                        <input
                                            type="color"
                                            value={customCard.backColor}
                                            onChange={(e) => setCustomCard({ ...customCard, backColor: e.target.value })}
                                            className="w-full h-12 border-2 border-slate-200 rounded-xl cursor-pointer"
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-2">
                                            Background Image
                                        </label>
                                        <input
                                            type="file"
                                            accept="image/*"
                                            onChange={handleBackgroundUpload}
                                            className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/50"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-2">
                                            Logo
                                        </label>
                                        <input
                                            type="file"
                                            accept="image/*"
                                            onChange={handleLogoUpload}
                                            className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/50"
                                        />
                                    </div>
                                </div>

                                {customCard.logo && (
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-2">
                                            Logo Size: {customCard.logoSize}px
                                        </label>
                                        <input
                                            type="range"
                                            min="50"
                                            max="200"
                                            value={customCard.logoSize}
                                            onChange={(e) => setCustomCard({ ...customCard, logoSize: parseInt(e.target.value, 10) })}
                                            className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer"
                                        />
                                        <div className="flex justify-between text-xs text-slate-500 mt-1">
                                            <span>50px</span>
                                            <span>200px</span>
                                        </div>
                                    </div>
                                )}

                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-2">
                                        <User className="inline w-4 h-4 mr-2" />
                                        Display Name
                                    </label>
                                    <input
                                        type="text"
                                        placeholder="Enter your name"
                                        value={customCard.displayName}
                                        onChange={(e) => setCustomCard({ ...customCard, displayName: e.target.value })}
                                        className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/50 bg-white/50"
                                    />
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-2">
                                            <Type className="inline w-4 h-4 mr-2" />
                                            Name Color
                                        </label>
                                        <input
                                            type="color"
                                            value={customCard.displayNameColor}
                                            onChange={(e) => setCustomCard({ ...customCard, displayNameColor: e.target.value })}
                                            className="w-full h-12 border-2 border-slate-200 rounded-xl cursor-pointer"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-2">
                                            <QrCode className="inline w-4 h-4 mr-2" />
                                            QR Color
                                        </label>
                                        <input
                                            type="color"
                                            value={customCard.qrCodeColor}
                                            onChange={(e) => setCustomCard({ ...customCard, qrCodeColor: e.target.value })}
                                            className="w-full h-12 border-2 border-slate-200 rounded-xl cursor-pointer"
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-2">
                                            QR Position
                                        </label>
                                        <select
                                            value={customCard.qrPosition}
                                            onChange={(e) => setCustomCard({ ...customCard, qrPosition: e.target.value })}
                                            className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/50 bg-white/50"
                                        >
                                            {positions.map(pos => (
                                                <option key={pos.name} value={pos.name}>{pos.label}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-2">
                                            Name Position
                                        </label>
                                        <select
                                            value={customCard.namePosition}
                                            onChange={(e) => setCustomCard({ ...customCard, namePosition: e.target.value })}
                                            className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/50 bg-white/50"
                                        >
                                            {positions.map(pos => (
                                                <option key={pos.name} value={pos.name}>{pos.label}</option>
                                            ))}
                                        </select>
                                    </div>
                                </div>

                                <div className="bg-slate-50 p-4 rounded-xl">
                                    <div className="flex items-center justify-between">
                                        <label className="text-sm font-medium text-slate-700">
                                            Show &quot;Powered by taruf&quot;
                                        </label>
                                        <button
                                            type="button"
                                            onClick={() => setCustomCard({ ...customCard, poweredBytaruf: !customCard.poweredBytaruf })}
                                            className="text-purple-600 cursor-pointer"
                                        >
                                            {customCard.poweredBytaruf ?
                                                <ToggleRight className="w-8 h-8" /> :
                                                <ToggleLeft className="w-8 h-8" />
                                            }
                                        </button>
                                    </div>
                                </div>

                                <div className="bg-gradient-to-r from-purple-50 to-blue-50 p-4 rounded-xl">
                                    <div className="flex items-center justify-between mb-3">
                                        <label className="flex items-center text-sm font-medium text-slate-700">
                                            <Link className="w-4 h-4 mr-2" />
                                            Custom Domain Link
                                        </label>
                                        <button
                                            type="button"
                                            onClick={() => setCustomCard({ ...customCard, enableCustomLink: !customCard.enableCustomLink })}
                                            className="text-purple-600 cursor-pointer"
                                        >
                                            {customCard.enableCustomLink ?
                                                <ToggleRight className="w-8 h-8" /> :
                                                <ToggleLeft className="w-8 h-8" />
                                            }
                                        </button>
                                    </div>
                                    {customCard.enableCustomLink && (
                                        <>
                                            <div className="flex items-center space-x-1 mb-2">
                                                <span className="text-slate-500 text-sm">taruf.cards/</span>
                                                <input
                                                    type="text"
                                                    placeholder='username'
                                                    value={customCard.customLink}
                                                    onChange={(e) => setCustomCard({ ...customCard, customLink: e.target.value.toLowerCase() })}
                                                    className="flex-1 px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500/50 bg-white/70 text-sm"
                                                />
                                            </div>
                                            <div className="text-left flex flex-col gap-2">
                                                <span className="text-xs text-gray-400">eg: https://taruf.cards/hasan</span>
                                                <span className="text-xs text-gray-400">eg: https://taruf.cards/rafeh</span>
                                            </div>
                                            <div className="text-right">
                                                <span className="text-sm font-bold text-purple-600">+300 PKR</span>
                                            </div>
                                        </>
                                    )}
                                </div>

                                {error && (
                                    <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm animate-fadeIn">
                                        {error}
                                    </div>
                                )}
                                {success && (
                                    <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-xl text-sm animate-fadeIn">
                                        {success}
                                    </div>
                                )}

                                <button
                                    onClick={saveCustomDesign}
                                    disabled={btnStatus !== 'Save & Checkout'}

                                    className={`w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white py-4 px-6 rounded-xl font-semibold text-lg transition-all duration-300 transform 
        ${btnStatus === 'Save & Checkout' ? "hover:scale-[1.02] hover:shadow-lg cursor-pointer" : "opacity-70 cursor-not-allowed"}`}
                                >
                                    {btnStatus}
                                </button>
                            </div>
                        )}
                    </div>

                    <div className="space-y-8">
                        <div className="bg-white/80 backdrop-blur-xl shadow-2xl rounded-3xl p-8 border border-white/20 h-full">
                            <h3 className="text-2xl font-bold text-slate-800 mb-6 flex items-center">
                                <Eye className="mr-3 text-purple-600" />
                                Card Preview
                            </h3>

                            <div className="space-y-6 flex flex-col justify-around h-[80%]">
                                <div>
                                    <h4 className="text-lg font-semibold text-slate-700 mb-3">Front Side</h4>
                                    <div className="flex justify-center">
                                        {category === 'basic' ? (
                                            <div className="w-90 h-55 rounded-lg shadow-xl overflow-hidden">
                                                <img
                                                    src={`/cards/${basicCard.color}.png`}
                                                    alt="Basic card front"
                                                    className="w-full h-full"
                                                />
                                            </div>
                                        ) : (
                                            <div
                                                className="w-90 h-55 rounded-lg shadow-xl relative overflow-hidden flex items-center justify-center"
                                                style={{ backgroundColor: customCard.bg ? 'transparent' : customCard.frontColor }}
                                            >
                                                {customCard.bg && (
                                                    <img
                                                        src={customCard.bg}
                                                        alt="Background"
                                                        className="absolute inset-0 w-full h-full object-cover"
                                                    />
                                                )}
                                                {customCard.logo ? (
                                                    <img
                                                        src={customCard.logo}
                                                        alt="Logo"
                                                        className="object-contain z-10"
                                                        style={{
                                                            width: `${customCard.logoSize}px`,
                                                            height: `${customCard.logoSize}px`,
                                                            maxWidth: '80%',
                                                            maxHeight: '80%'
                                                        }}
                                                    />
                                                ) : null}

                                                {customCard.poweredBytaruf && (
                                                    <div className="absolute bottom-3 left-3 text-white/80 text-xs font-medium px-2 py-1">
                                                        powered by taruf
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                </div>

                                <div>
                                    <h4 className="text-lg font-semibold text-slate-700 mb-3">Back Side</h4>
                                    <div className="flex justify-center">
                                        <div
                                            className="w-90 h-55 rounded-lg shadow-xl relative overflow-hidden"
                                            style={{
                                                backgroundColor: category === 'basic'
                                                    ? cardColors.find(c => c.name === basicCard.color)?.value || '#3b82f6'
                                                    : customCard.backColor
                                            }}
                                        >
                                            <div className={`absolute ${category === 'basic' ? 'top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2' : getPositionClasses(customCard.qrPosition)}`}>
                                                <div className="w-24 h-24 rounded-lg flex items-center justify-center">
                                                    <QrCode
                                                        className="w-24 h-24"
                                                        style={{
                                                            color: category === 'basic' ? basicCard.qrCodeColor : customCard.qrCodeColor
                                                        }}
                                                    />
                                                </div>
                                            </div>

                                            <div className={`absolute font-semibold ${category === 'basic'
                                                ? 'bottom-6 left-1/2 transform -translate-x-1/2'
                                                : getPositionClasses(customCard.namePosition)
                                                } whitespace-nowrap`}>
                                                <p
                                                    className="text-center px-2"
                                                    style={{
                                                        color: category === 'basic' ? basicCard.displayNameColor : customCard.displayNameColor
                                                    }}
                                                >
                                                    {(category === 'basic' ? basicCard.displayName : customCard.displayName) || 'Your Name'}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CardDesignerPage;
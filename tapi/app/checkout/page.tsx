"use client"
import React, { useState, useEffect } from 'react'
import { ArrowLeft, User, Phone, MapPin, CreditCard, Truck, Gift, Check, Upload, X } from 'lucide-react'
import { applyCoupon, checkOut } from '@/app/services/product';
import Cookies from 'js-cookie'

interface CardData {
    color?: string;
    frontColor?: string;
    backColor?: string;
    bg?: string;
    logo?: string;
    logoSize?: number;
    displayName: string;
    displayNameColor?: string;
    qrCodeColor?: string;
    poweredBytaruf?: boolean;
    qrPosition?: string;
    namePosition?: string;
    customLink: string;
    enableCustomLink: boolean;
}

interface FormData {
    name: string;
    mobile: string;
    city: string;
    postalCode: string;
    address: string;
}

interface OnlinePaymentDetails {
    method: string;
    transactionPhoto: string;
}

interface AppliedCoupon {
    discount: number;
}

const CheckoutPage: React.FC = () => {
    const [cardData, setCardData] = useState<CardData | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [error, setError] = useState<string>("");
    const [success, setSuccess] = useState<string>("");
    const [btnStatus, setBtnStatus] = useState<string>("Place Order");
    const [couponLoading, setCouponLoading] = useState<boolean>(false);
    const token = Cookies.get('token');

    const [formData, setFormData] = useState<FormData>({
        name: '',
        mobile: '+92',
        city: 'karachi',
        postalCode: '',
        address: ''
    });

    const [paymentMethod, setPaymentMethod] = useState<string>('');
    const [onlinePaymentDetails, setOnlinePaymentDetails] = useState<OnlinePaymentDetails>({
        method: '',
        transactionPhoto: ''
    });

    const [couponCode, setCouponCode] = useState<string>('');
    const [appliedCoupon, setAppliedCoupon] = useState<AppliedCoupon | null>(null);

    useEffect(() => {
        const loadCardData = () => {
            try {
                const pendingOrder = localStorage.getItem('pendingOrder');
                if (pendingOrder) {
                    const parsedData = JSON.parse(pendingOrder) as CardData;
                    setCardData(parsedData);
                }
            } catch (err) {
                console.error('Error loading card data:', err);
            } finally {
                setIsLoading(false);
            }
        };

        const timer = setTimeout(loadCardData, 100);
        return () => clearTimeout(timer);
    }, []);

    const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                const result = e.target?.result as string;
                setOnlinePaymentDetails({ ...onlinePaymentDetails, transactionPhoto: result });
            };
            reader.readAsDataURL(file);
        }
    };

    const applyCouponFunc = async (): Promise<void> => {
        setCouponLoading(true);
        setError('');

        const res = await applyCoupon({ code: couponCode });

        if (!res.success) {
            setError(res.message);
            setCouponLoading(false);
            return;
        }

        if (res.discount === 100) {
            setPaymentMethod('')
            setOnlinePaymentDetails({
                method: '',
                transactionPhoto: ''
            })
        }

        setAppliedCoupon({ discount: parseInt(res.discount) });
        setSuccess(`%${res.discount} is applied to your order.`);
        setCouponLoading(false);
    };

    const removeCoupon = (): void => {
        setAppliedCoupon(null);
        setCouponCode('');
        setSuccess('');
    };

    const calculateTotal = (): number => {
        if (!cardData) return 0;

        const basePrice = cardData.frontColor ? 2500 : 1500;
        const customLinkPrice = cardData.enableCustomLink ? 300 : 0;
        const shippingCost = 200;
        const subtotal = basePrice + customLinkPrice + shippingCost;

        if (appliedCoupon) {
            const discount = (subtotal * appliedCoupon.discount) / 100;
            return Math.max(0, subtotal - discount);
        }

        return subtotal;
    };

    const getSubtotal = (): number => {
        if (!cardData) return 0;
        const basePrice = cardData.frontColor ? 2500 : 1500;
        const customLinkPrice = cardData.enableCustomLink ? 300 : 0;
        return basePrice + customLinkPrice;
    };

    const handleCheckout = async (): Promise<void> => {
        setError('');
        setSuccess('');
        setBtnStatus('Processing...');

        if (!formData.name || !formData.mobile || !formData.postalCode || !formData.address) {
            setError('Please fill all required fields');
            setBtnStatus('Place Order');
            return;
        }

        if (formData.mobile.length < 13) {
            setError('Please enter a valid mobile number');
            setBtnStatus('Place Order');
            return;
        }

        if (appliedCoupon?.discount !== 100 && paymentMethod === '') {
            setError('Please select a payment method');
            setBtnStatus('Place Order');
            return;
        }

        if (paymentMethod === 'online' && !onlinePaymentDetails.method) {
            setError('Please select online payment method');
            setBtnStatus('Place Order');
            return;
        }

        if (paymentMethod === 'online' && !onlinePaymentDetails.transactionPhoto) {
            setError('Please upload transaction screenshot');
            setBtnStatus('Place Order');
            return;
        }
        
        const checkoutData = {
            formData,
            cardData,
            paymentMethod,
            couponCode,
            discount: appliedCoupon?.discount == null ? '0' : appliedCoupon?.discount,
            onlinePaymentDetails,
            calculateTotal: calculateTotal(),
            token
        }

        const res = await checkOut({ checkoutData })

        if (!res.success) {
            setError(res.message);
            setBtnStatus('Place Order');
            return;
        }

        await localStorage.removeItem('pendingOrder');
        setSuccess('Order placed successfully! You will receive confirmation email shortly.');
        setBtnStatus('Order Placed');
        setTimeout(() => {
            window.location.href='/acc'
        }, 3000)
    };

    if (isLoading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-purple-50/30 flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
                    <p className="text-slate-600">Loading your order...</p>
                </div>
            </div>
        );
    }

    if (!cardData) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-purple-50/30 flex items-center justify-center">
                <div className="text-center">
                    <h2 className="text-2xl font-bold text-slate-800 mb-4">No Card Design Found</h2>
                    <p className="text-slate-600 mb-6">Please design your card first</p>
                    <button
                        onClick={() => window.location.href = '/design/basic'}
                        className="bg-gradient-to-r from-purple-600 to-blue-600 text-white px-6 py-3 rounded-xl font-semibold cursor-pointer"
                    >
                        Go to Design Page
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-purple-50/30 py-8 px-4">
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-gradient-to-r from-blue-400/5 to-purple-400/5 rounded-full blur-3xl"></div>
                <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-gradient-to-r from-purple-400/3 to-blue-400/3 rounded-full blur-3xl"></div>
            </div>

            <div className="max-w-6xl mx-auto relative z-10 mt-15">
                <div className="mb-8">
                    <button
                        onClick={() => window.history.back()}
                        className="flex items-center text-purple-600 hover:text-purple-700 transition-colors duration-200 cursor-pointer"
                    >
                        <ArrowLeft className="w-5 h-5 mr-2" />
                        Back to Design
                    </button>
                </div>

                <div className="text-center mb-12">
                    <h1 className="text-5xl font-bold mb-4">
                        <span className="bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
                            Checkout
                        </span>
                    </h1>
                    <p className="text-slate-600 text-lg">
                        Complete your order and get your custom NFC card delivered
                    </p>
                </div>

                <div className="grid lg:grid-cols-2 gap-12">
                    <div className="bg-white/80 backdrop-blur-xl shadow-2xl rounded-3xl p-8 border border-white/20">
                        <h3 className="text-2xl font-bold text-slate-800 mb-6 flex items-center">
                            <User className="mr-3 text-purple-600" />
                            Shipping Information
                        </h3>

                        <div className="space-y-6">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-2">
                                    <User className="inline w-4 h-4 mr-2" />
                                    Full Name *
                                </label>
                                <input
                                    type="text"
                                    placeholder="Enter your full name"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/50 bg-white/50"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-2">
                                    <Phone className="inline w-4 h-4 mr-2" />
                                    Mobile Number *
                                </label>
                                <input
                                    type="text"
                                    placeholder="+92 300 1234567"
                                    value={formData.mobile}
                                    onChange={(e) => {
                                        let value = e.target.value;
                                        if (!value.startsWith('+92')) {
                                            value = '+92' + value.replace('+92', '');
                                        }
                                        setFormData({ ...formData, mobile: value });
                                    }}
                                    className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/50 bg-white/50"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-2">
                                        <MapPin className="inline w-4 h-4 mr-2" />
                                        City *
                                    </label>
                                    <select
                                        value={formData.city}
                                        onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                                        className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/50 bg-white/50"
                                    >
                                        <option value="karachi">Karachi</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-2">
                                        Postal Code *
                                    </label>
                                    <input
                                        type="text"
                                        placeholder="75500"
                                        value={formData.postalCode}
                                        onChange={(e) => setFormData({ ...formData, postalCode: e.target.value })}
                                        className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/50 bg-white/50"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-2">
                                    Complete Address *
                                </label>
                                <textarea
                                    placeholder="House/Flat number, Street, Area"
                                    value={formData.address}
                                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                                    rows={3}
                                    className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/50 bg-white/50 resize-none"
                                />
                            </div>
                        </div>

                        <div className="mt-8">
                            <h3 className="text-xl font-bold text-slate-800 mb-4 flex items-center">
                                <CreditCard className="mr-3 text-purple-600" />
                                Payment Method
                            </h3>

                            <div className="space-y-4">
                                <div className="flex items-center">
                                    <input
                                        type="radio"
                                        id="online"
                                        name="payment"
                                        value="online"
                                        checked={paymentMethod === 'online'}
                                        onChange={(e) => setPaymentMethod(e.target.value)}
                                        disabled={appliedCoupon?.discount === 100}
                                        className="mr-3 cursor-pointer"
                                    />
                                    <label htmlFor="online" className="text-slate-700 font-medium cursor-pointer">
                                        Online Payment
                                    </label>
                                </div>

                                {paymentMethod === 'online' && appliedCoupon?.discount !== 100 && (
                                    <div className="bg-slate-50 p-4 rounded-xl ml-6 space-y-4">
                                        <div>
                                            <label className="block text-sm font-medium text-slate-700 mb-2">
                                                Select Payment Method
                                            </label>
                                            <div className="space-y-2">
                                                <div className="flex items-center">
                                                    <input
                                                        type="radio"
                                                        id="easypaisa"
                                                        name="onlineMethod"
                                                        value="easypaisa"
                                                        checked={onlinePaymentDetails.method === 'easypaisa'}
                                                        onChange={(e) => setOnlinePaymentDetails({ ...onlinePaymentDetails, method: e.target.value })}
                                                        className="mr-2 cursor-pointer"
                                                    />
                                                    <label htmlFor="easypaisa" className="cursor-pointer">
                                                        Easypaisa: <span className="font-mono text-purple-600">03XX-XXXXXXX</span>
                                                    </label>
                                                </div>
                                                <div className="flex items-center">
                                                    <input
                                                        type="radio"
                                                        id="bank"
                                                        name="onlineMethod"
                                                        value="bank"
                                                        checked={onlinePaymentDetails.method === 'bank'}
                                                        onChange={(e) => setOnlinePaymentDetails({ ...onlinePaymentDetails, method: e.target.value })}
                                                        className="mr-2 cursor-pointer"
                                                    />
                                                    <label htmlFor="bank" className="cursor-pointer">
                                                        Bank Account: <span className="font-mono text-purple-600">XXXX-XXXX-XXXX-XXXX</span>
                                                    </label>
                                                </div>
                                            </div>
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-slate-700 mb-2">
                                                <Upload className="inline w-4 h-4 mr-2" />
                                                Upload Transaction Screenshot *
                                            </label>
                                            <input
                                                type="file"
                                                accept="image/*"
                                                onChange={handleFileUpload}
                                                className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/50"
                                            />
                                            {onlinePaymentDetails.transactionPhoto && (
                                                <div className="mt-2 relative inline-block">
                                                    <img
                                                        src={onlinePaymentDetails.transactionPhoto}
                                                        alt="Transaction screenshot"
                                                        className="w-20 h-20 object-cover rounded-lg border-2 border-green-200"
                                                    />
                                                    <button
                                                        onClick={() => setOnlinePaymentDetails({ ...onlinePaymentDetails, transactionPhoto: '' })}
                                                        className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center cursor-pointer"
                                                    >
                                                        <X className="w-3 h-3" />
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                )}

                                <div className="flex items-center">
                                    <input
                                        type="radio"
                                        id="cod"
                                        name="payment"
                                        value="cod"
                                        checked={paymentMethod === 'cod'}
                                        onChange={(e) => setPaymentMethod(e.target.value)}
                                        disabled={appliedCoupon?.discount === 100}
                                        className="mr-3 cursor-pointer"
                                    />
                                    <label htmlFor="cod" className="text-slate-700 font-medium cursor-pointer">
                                        Cash on Delivery (COD)
                                    </label>
                                </div>
                            </div>
                        </div>

                        <div className="mt-8">
                            <h3 className="text-xl font-bold text-slate-800 mb-4 flex items-center">
                                <Gift className="mr-3 text-purple-600" />
                                Coupon Code
                            </h3>

                            {!appliedCoupon ? (
                                <div className="flex space-x-2">
                                    <input
                                        type="text"
                                        placeholder="Enter coupon code"
                                        value={couponCode}
                                        onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                                        className="flex-1 px-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/50 bg-white/50"
                                    />
                                    <button
                                        onClick={applyCouponFunc}
                                        disabled={!couponCode || couponLoading}
                                        className="px-6 py-3 bg-purple-600 text-white rounded-xl font-medium hover:bg-purple-700 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                                    >
                                        {couponLoading ? 'Applying...' : 'Apply'}
                                    </button>
                                </div>
                            ) : (
                                <div className="bg-green-50 border border-green-200 rounded-xl p-4 flex items-center justify-between">
                                    <div className="flex items-center">
                                        <Check className="w-5 h-5 text-green-600 mr-2" />
                                        <span className="text-green-700 font-medium">
                                            {couponCode} - {appliedCoupon.discount}% OFF
                                        </span>
                                    </div>
                                    <button
                                        onClick={removeCoupon}
                                        className="text-red-600 hover:text-red-700 cursor-pointer"
                                    >
                                        <X className="w-5 h-5" />
                                    </button>
                                </div>
                            )}
                        </div>

                        {error && (
                            <div className="mt-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">
                                {error}
                            </div>
                        )}
                        {success && (
                            <div className="mt-6 bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-xl text-sm">
                                {success}
                            </div>
                        )}
                    </div>

                    <div className="bg-white/80 backdrop-blur-xl shadow-2xl rounded-3xl p-8 border border-white/20">
                        <h3 className="text-2xl font-bold text-slate-800 mb-6">Order Summary</h3>

                        <div className="space-y-4 mb-6">
                            <div className="flex justify-between items-center py-2">
                                <span className="text-slate-600">
                                    {cardData.frontColor ? 'Custom' : 'Basic'} NFC Card
                                </span>
                                <span className="font-semibold">
                                    {cardData.frontColor ? 2500 : 1500} PKR
                                </span>
                            </div>

                            {cardData.enableCustomLink && (
                                <>
                                    <div className="flex justify-between items-center py-2">
                                        <span className="text-slate-600">Custom Domain Link</span>
                                        <span className="font-semibold">300 PKR</span>
                                    </div>
                                    <div className="bg-purple-50 p-3 rounded-lg">
                                        <p className="text-sm text-purple-700">
                                            Your custom link: <span className="font-mono">taruf.cards/{cardData.customLink}</span>
                                        </p>
                                    </div>
                                </>
                            )}

                            <div className="border-t pt-4">
                                <div className="flex justify-between items-center py-2">
                                    <span className="text-slate-600">Subtotal</span>
                                    <span className="font-semibold">{getSubtotal()} PKR</span>
                                </div>
                                <div className="flex justify-between items-center py-2">
                                    <span className="text-slate-600 flex items-center">
                                        <Truck className="w-4 h-4 mr-1" />
                                        Shipping
                                    </span>
                                    <span className="font-semibold">200 PKR</span>
                                </div>

                                {appliedCoupon && (
                                    <div className="flex justify-between items-center py-2 text-green-600">
                                        <span>Discount ({appliedCoupon.discount}%)</span>
                                        <span className="font-semibold">
                                            -{Math.round((getSubtotal() + 200) * appliedCoupon.discount / 100)} PKR
                                        </span>
                                    </div>
                                )}

                                <div className="border-t mt-4 pt-4">
                                    <div className="flex justify-between items-center">
                                        <span className="text-xl font-bold text-slate-800">Total</span>
                                        <span className="text-2xl font-bold text-purple-600">
                                            {calculateTotal()} PKR
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="bg-slate-50 p-4 rounded-xl mb-6">
                            <h4 className="font-semibold text-slate-700 mb-2">Card Details</h4>
                            <p className="text-sm text-slate-600">
                                Name: {cardData.displayName || 'Not specified'}
                            </p>
                            <p className="text-sm text-slate-600">
                                Type: {cardData.frontColor ? 'Custom Design' : 'Basic Design'}
                            </p>
                        </div>

                        <button
                            onClick={handleCheckout}
                            disabled={btnStatus !== 'Place Order'}
                            className={`w-full bg-gradient-to-r from-purple-600 to-blue-600 text-white py-4 px-6 rounded-xl font-semibold text-lg transition-all duration-300 transform 
                                ${btnStatus === 'Place Order'
                                    ? "hover:from-purple-700 hover:to-blue-700 hover:scale-[1.02] hover:shadow-lg cursor-pointer"
                                    : "opacity-70 cursor-not-allowed"}`}
                        >
                            {appliedCoupon?.discount === 100 ? 'Get Free Card' : btnStatus}
                        </button>

                        {appliedCoupon?.discount === 100 && (
                            <p className="text-center text-green-600 text-sm mt-2">
                                No payment required! Click to claim your free card.
                            </p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CheckoutPage;
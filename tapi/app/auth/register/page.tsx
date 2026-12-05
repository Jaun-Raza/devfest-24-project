"use client";
import { useState } from "react";
import { registerUser } from "../../services/auth";
import { User, Mail, Lock, MapPin, Eye, EyeOff } from 'lucide-react';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";

export default function RegisterPage() {
    const [username, setUsername] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [city, setCity] = useState("");
    const [agreeToTerms, setAgreeToTerms] = useState(true);
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    const cities = ["Karachi", "Islamabad", "Punjab", "Khyber Pakhtunkhwa"];

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        setSuccess("");
        setIsLoading(true);

        if (!email.includes('@')) {
            setError("Email must be valid");
            setIsLoading(false);
            return;
        }

        if (password.length < 8) {
            setError("Password must be 8 characters long");
            setIsLoading(false);
            return;
        }

        if (!city) {
            setError("Please select your city");
            setIsLoading(false);
            return;
        }

        if(!agreeToTerms) {
             setError("Please agree to the terms and policies");
            setIsLoading(false);
            return;
        }

        try {
            const res = await registerUser({ username, email, password, city, agreeToTerms });
            if (res.success) {
                setSuccess(res.message || "Account created! Please verify your email.");
            } else {
                setError(res.message || "Registration failed!");
            }
        } catch (error) {
            console.log(error);
            setError("Something went wrong!");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-purple-50/30 flex items-center justify-center p-4 relative overflow-hidden">
            {/* Background decorative elements */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-1/4 right-1/4 w-64 h-64 bg-gradient-to-r from-purple-400/10 to-blue-400/10 rounded-full blur-3xl animate-pulse"></div>
                <div className="absolute bottom-1/4 left-1/4 w-96 h-96 bg-gradient-to-r from-blue-400/5 to-purple-400/5 rounded-full blur-3xl animate-pulse delay-1000"></div>
            </div>

            <div className="w-full max-w-6xl mx-auto flex items-center justify-between relative z-10">
                {/* Left side - Branding */}
                <div className="hidden lg:flex flex-col items-start justify-center flex-1 px-8">
                    <div className="mb-8">
                        <h1 className="text-6xl font-bold mb-4">
                            <span className="bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
                                Join
                            </span>
                        </h1>
                        <div className="h-1 w-24 bg-gradient-to-r from-purple-600 to-blue-600 rounded-full"></div>
                    </div>

                    <h2 className="text-4xl font-light text-slate-700 mb-6 leading-tight">
                        <span className="block font-semibold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
                            taruf Community
                        </span>
                        Today
                    </h2>

                    <p className="text-lg text-slate-600 leading-relaxed max-w-md">
                        Create your account and explore our amazing cards, paper cards are old be digital and be professional.
                    </p>

                    {/* Decorative cards */}
                    <div className="mt-12 flex space-x-4">
                        <div className="w-20 h-14 bg-gradient-to-br from-blue-100 to-purple-100 rounded-xl shadow-lg transform rotate-12 hover:rotate-6 transition-transform duration-300 overflow-hidden">
                            <img
                                src="/cards/purple.png"
                                className="w-full h-full object-cover rounded-xl"
                                alt="Card"
                            />
                        </div>
                        <div className="w-20 h-14 bg-gradient-to-br from-purple-100 to-blue-100 rounded-xl shadow-lg transform -rotate-6 hover:rotate-0 transition-transform duration-300 overflow-hidden">
                            <img
                                src="/cards/blue.png"
                                className="w-full h-full object-cover rounded-xl"
                                alt="Card"
                            />
                        </div>
                        <div className="w-20 h-14 bg-gradient-to-br from-blue-50 to-purple-50 rounded-xl shadow-lg transform rotate-6 hover:rotate-12 transition-transform duration-300 overflow-hidden">
                            <img
                                src="/cards/green.png"
                                className="w-full h-full object-cover rounded-xl"
                                alt="Card"
                            />
                        </div>
                    </div>

                    {/* Feature highlights */}
                    <div className="mt-12 space-y-4">
                        <div className="flex items-center space-x-3 text-slate-600">
                            <div className="w-2 h-2 bg-gradient-to-r from-purple-600 to-blue-600 rounded-full"></div>
                            <span>Personalized dashboard</span>
                        </div>
                        <div className="flex items-center space-x-3 text-slate-600">
                            <div className="w-2 h-2 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full"></div>
                            <span>Customizable cards</span>
                        </div>
                        <div className="flex items-center space-x-3 text-slate-600">
                            <div className="w-2 h-2 bg-gradient-to-r from-purple-600 to-blue-600 rounded-full"></div>
                            <span>Be professional among the business owners</span>
                        </div>
                    </div>
                </div>

                {/* Right side - Registration form */}
                <div className="flex-1 max-w-md mx-auto lg:mx-0">
                    <div className="bg-white/80 backdrop-blur-xl shadow-2xl rounded-3xl p-8 border border-white/20 relative">
                        {/* Decorative gradient border */}
                        

                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div className="text-center mb-8">
                                <h3 className="text-3xl font-bold text-slate-800 mb-2">Create Account</h3>
                                <p className="text-slate-600">Join us and keep yourself professional</p>
                            </div>

                            {/* Username input */}
                            <div className="relative group">
                                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                    <User className="h-5 w-5 text-slate-400 group-focus-within:text-purple-600 transition-colors" />
                                </div>
                                <input
                                    type="text"
                                    placeholder="Username"
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                    className="w-full pl-12 pr-4 py-4 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500 transition-all duration-300 bg-white/50 backdrop-blur-sm placeholder-slate-400"
                                    required
                                />
                            </div>

                            {/* Email input */}
                            <div className="relative group">
                                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                    <Mail className="h-5 w-5 text-slate-400 group-focus-within:text-purple-600 transition-colors" />
                                </div>
                                <input
                                    type="email"
                                    placeholder="Email Address"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="w-full pl-12 pr-4 py-4 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500 transition-all duration-300 bg-white/50 backdrop-blur-sm placeholder-slate-400"
                                    required
                                />
                            </div>

                            {/* City select */}
                            <div className="relative group">
                                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none z-10">
                                    <MapPin className="h-5 w-5 text-slate-400 group-focus-within:text-purple-600 transition-colors" />
                                </div>
                                <Select onValueChange={setCity}>
                                    <SelectTrigger className="w-full pl-12 pr-4 py-4 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500 transition-all duration-300 bg-white/50 backdrop-blur-sm text-slate-700">
                                        <SelectValue placeholder="Select your city" className="text-slate-400" />
                                    </SelectTrigger>
                                    <SelectContent className="bg-white/95 backdrop-blur-xl border-slate-200 rounded-xl">
                                        {cities.map((cityOption) => (
                                            <SelectItem
                                                key={cityOption}
                                                value={cityOption}
                                                className="hover:bg-purple-50 focus:bg-purple-50"
                                            >
                                                {cityOption}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            {/* Password input */}
                            <div className="relative group">
                                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                    <Lock className="h-5 w-5 text-slate-400 group-focus-within:text-purple-600 transition-colors" />
                                </div>
                                <input
                                    type={showPassword ? "text" : "password"}
                                    placeholder="Password (min 8 characters)"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="w-full pl-12 pr-12 py-4 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500 transition-all duration-300 bg-white/50 backdrop-blur-sm placeholder-slate-400"
                                    required
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute inset-y-0 right-0 pr-4 flex items-center text-slate-400 hover:text-purple-600 transition-colors"
                                >
                                    {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                                </button>
                            </div>

                            <div className="flex items-center space-x-2">
                                <Checkbox
                                    id="agreeToTerms"
                                    checked={agreeToTerms}
                                    onCheckedChange={(checked) =>
                                        setAgreeToTerms(checked === true)
                                    }
                                />
                                <Label htmlFor="agreeToTerms" className="text-sm">
                                    I agree to the
                                    Terms of Service
                                    and the
                                    Policies
                                </Label>

                            </div>

                            <button
                                type="submit"
                                disabled={isLoading}
                                className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white py-4 px-6 rounded-xl font-semibold text-lg transition-all duration-300 transform hover:scale-[1.02] hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none relative overflow-hidden group cursor-pointer"
                            >
                                <span className="relative z-10">
                                    {isLoading ? "Creating Account..." : "Create Account"}
                                </span>
                                <div className="absolute inset-0 bg-gradient-to-r from-purple-700 to-blue-700 transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left"></div>
                            </button>

                            {/* Error/Success messages */}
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

                            {/* Links */}
                            <div className="text-center pt-4">
                                <p className="text-slate-600 text-sm">
                                    Already have an account?{' '}
                                    <a
                                        href="/auth/login"
                                        className="text-purple-600 hover:text-purple-800 font-medium transition-colors hover:underline"
                                    >
                                        Sign In
                                    </a>
                                </p>
                            </div>
                        </form>
                    </div>

                    {/* Mobile branding */}
                    <div className="lg:hidden text-center mt-8">
                        <span className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
                            taruf
                        </span>
                        <p className="text-slate-600 mt-2">Join us and start your journey</p>
                    </div>
                </div>
            </div>

            <style jsx>{`
                @keyframes fadeIn {
                    from { opacity: 0; transform: translateY(10px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                .animate-fadeIn {
                    animation: fadeIn 0.3s ease-out;
                }
            `}</style>
        </div>
    );
}
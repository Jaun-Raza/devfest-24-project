"use client"
import React, { useState } from 'react';
import Image from 'next/image';
import { CreditCard } from 'lucide-react';

type ProductProps = {
    id?: string;
};

const Product = ({ id }: ProductProps) => {
    const [selectedColor, setSelectedColor] = useState('#3B82F6');
    const [selectedPath, setSelectedPath] = useState('/cards/blue.png');

    const colors = [
        { name: 'Blue', value: '#3B82F6', path: '/cards/blue.png' },
        { name: 'Red', value: '#EF4444', path: '/cards/red.png' },
        { name: 'Green', value: '#10B981', path: '/cards/green.png' },
        { name: 'Purple', value: '#8B5CF6', path: '/cards/purple.png' },
        { name: 'Orange', value: '#F97316', path: '/cards/orange.png' },
        { name: 'Pink', value: '#EC4899', path: '/cards/pink.png' },
        { name: 'Black', value: '#000', path: '/cards/black.png' }
    ];

    return (
        <section id={id} className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-indigo-100 py-20 px-4 relative overflow-hidden">
            <div className="absolute top-20 left-10 opacity-10">
                <svg width="60" height="60" viewBox="0 0 60 60" fill="none">
                    <circle cx="5" cy="5" r="2" fill="currentColor" />
                    <circle cx="15" cy="5" r="2" fill="currentColor" />
                    <circle cx="25" cy="5" r="2" fill="currentColor" />
                    <circle cx="35" cy="5" r="2" fill="currentColor" />
                    <circle cx="45" cy="5" r="2" fill="currentColor" />
                    <circle cx="55" cy="5" r="2" fill="currentColor" />
                    <circle cx="5" cy="15" r="2" fill="currentColor" />
                    <circle cx="15" cy="15" r="2" fill="currentColor" />
                    <circle cx="25" cy="15" r="2" fill="currentColor" />
                    <circle cx="35" cy="15" r="2" fill="currentColor" />
                    <circle cx="45" cy="15" r="2" fill="currentColor" />
                    <circle cx="55" cy="15" r="2" fill="currentColor" />
                    <circle cx="5" cy="25" r="2" fill="currentColor" />
                    <circle cx="15" cy="25" r="2" fill="currentColor" />
                    <circle cx="25" cy="25" r="2" fill="currentColor" />
                    <circle cx="35" cy="25" r="2" fill="currentColor" />
                    <circle cx="45" cy="25" r="2" fill="currentColor" />
                    <circle cx="55" cy="25" r="2" fill="currentColor" />
                </svg>
            </div>

            <div className="absolute top-40 right-16 opacity-10">
                <svg width="80" height="80" viewBox="0 0 80 80" fill="none">
                    <path d="M20 10L30 20L20 30L10 20Z" fill="currentColor" />
                    <path d="M60 10L70 20L60 30L50 20Z" fill="currentColor" />
                    <path d="M40 30L50 40L40 50L30 40Z" fill="currentColor" />
                    <path d="M20 50L30 60L20 70L10 60Z" fill="currentColor" />
                    <path d="M60 50L70 60L60 70L50 60Z" fill="currentColor" />
                </svg>
            </div>

            <div className="absolute bottom-20 left-20 opacity-10">
                <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
                    <rect x="5" y="5" width="4" height="4" fill="currentColor" />
                    <rect x="15" y="5" width="4" height="4" fill="currentColor" />
                    <rect x="25" y="5" width="4" height="4" fill="currentColor" />
                    <rect x="35" y="5" width="4" height="4" fill="currentColor" />
                    <rect x="5" y="15" width="4" height="4" fill="currentColor" />
                    <rect x="25" y="15" width="4" height="4" fill="currentColor" />
                    <rect x="5" y="25" width="4" height="4" fill="currentColor" />
                    <rect x="15" y="25" width="4" height="4" fill="currentColor" />
                    <rect x="35" y="25" width="4" height="4" fill="currentColor" />
                    <rect x="15" y="35" width="4" height="4" fill="currentColor" />
                    <rect x="25" y="35" width="4" height="4" fill="currentColor" />
                </svg>
            </div>

            <div className="max-w-7xl mx-auto">
                <div className="mb-16 animate-fade-in">
                    <h2 className="text-5xl font-bold text-gray-900 mb-4">Our Products</h2>
                    <div className="w-24 h-1 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full"></div>
                </div>

                <div className="grid lg:grid-cols-2 gap-12 max-w-6xl mx-auto">

                    <div className="bg-white/80 backdrop-blur-xl shadow-2xl rounded-3xl p-8 border border-white/20 relative">
                        
                        <div className="text-center mb-8">
                            <h3 className="text-2xl font-bold text-gray-900 mb-2">Premium Card</h3>
                            <p className="text-slate-600">Choose your perfect color</p>
                        </div>

                        <div className="flex justify-center mb-8">
                            <div
                                className="w-80 h-48 rounded-lg shadow-xl relative overflow-hidden transform hover:scale-105 transition-all duration-300"
                                style={{
                                    background: `linear-gradient(135deg, ${selectedColor}, ${selectedColor}dd)`
                                }}
                            >
                                <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent"></div>

                                <div className="relative h-full flex flex-col justify-between">
                                    <Image
                                        src={selectedPath}
                                        alt="card"
                                        fill
                                        sizes="320px"
                                        className="object-cover"
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="mb-8">
                            <h4 className="text-lg font-semibold text-purple-800 mb-4">Choose Your Color</h4>
                            <div className="flex flex-wrap gap-3 justify-center">
                                {colors.map((color) => (
                                    <button
                                        key={color.value}
                                        onClick={() => {
                                            setSelectedPath(color.path)
                                            setSelectedColor(color.value)
                                        }}
                                        className={`w-12 h-12 cursor-pointer rounded-full border-4 transition-all duration-200 hover:scale-110 ${selectedColor === color.value
                                            ? 'border-gray-900 shadow-lg'
                                            : 'border-gray-300 hover:border-gray-600'
                                            }`}
                                        style={{ backgroundColor: color.value }}
                                        title={color.name}
                                    />
                                ))}
                            </div>
                        </div>

                        <button className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white py-4 px-6 rounded-xl font-semibold text-lg transition-all duration-300 transform hover:scale-[1.02] hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none relative overflow-hidden group cursor-pointer" onClick={(() => window.location.href='/design/basic')}>
                            <span className='relative z-10'>Design your card →</span>
                            <div className="absolute inset-0 bg-gradient-to-r from-purple-700 to-blue-700 transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left"></div>
                        </button>
                    </div>

                    <div className="bg-white/80 backdrop-blur-xl shadow-2xl rounded-3xl p-8 border border-white/20 relative">
                        
                        <div className="text-center mb-8">
                            <h3 className="text-2xl font-bold text-gray-900 mb-2">Custom Design Card</h3>
                            <p className="text-slate-600">Create your unique design</p>
                        </div>

                        <div className="flex justify-center mb-8">
                            <div className="w-80 h-48 rounded-2xl shadow-xl relative overflow-hidden transform hover:scale-105 transition-all duration-300 bg-gradient-to-br from-slate-800 to-slate-900">
                                <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent"></div>
                                <svg className="absolute inset-0 opacity-50" width="80" height="80" viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg" fill="none" fillRule="evenodd" aria-hidden="true">
                                    <path d="M0 0h40v40H0V0zm40 40h40v40H40V40zm0-40h2l-2 2V0zm0 4l4-4h2l-6 6V4zm0 4l8-8h2L40 10V8zm0 4L52 0h2L40 14v-2zm0 4L56 0h2L40 18v-2zm0 4L60 0h2L40 22v-2zm0 4L64 0h2L40 26v-2zm0 4L68 0h2L40 30v-2zm0 4L72 0h2L40 34v-2zm0 4L76 0h2L40 38v-2z" fill="#ffffff" fillOpacity="0.03" />
                                </svg>

                                <div className="relative h-full p-6 flex flex-col justify-between">
                                    <div className="flex justify-between items-start">
                                        <CreditCard className="text-white w-8 h-8" />
                                        <div className="text-white text-right">
                                            <div className="text-sm opacity-80">Custom</div>
                                            <div className="text-lg font-bold">DESIGN</div>
                                        </div>
                                    </div>

                                    <div>
                                        <div className="text-white text-xl font-mono mb-2">•••• •••• •••• 5678</div>
                                        <div className="flex justify-between items-end">
                                            <div>
                                                <div className="text-white/60 text-xs">CARDHOLDER</div>
                                                <div className="text-white text-sm font-semibold">YOUR NAME</div>
                                            </div>
                                            <div>
                                                <div className="text-white/60 text-xs">EXPIRES</div>
                                                <div className="text-white text-sm font-semibold">12/28</div>
                                            </div>
                                        </div>
                                    </div>
                                </div>


                                <div className="absolute top-4 right-4 text-white/20">
                                    <svg width="60" height="40" viewBox="0 0 60 40" fill="none">
                                        <path d="M10 20C15 10, 25 10, 30 20C35 30, 45 30, 50 20" stroke="currentColor" strokeWidth="2" fill="none" />
                                        <circle cx="15" cy="15" r="3" fill="currentColor" />
                                        <circle cx="45" cy="25" r="2" fill="currentColor" />
                                    </svg>

                                </div>

                            </div>

                        </div>


                        <div className="mb-8 space-y-3">
                            <div className="flex items-center text-gray-700">
                                <div className="w-2 h-2 bg-slate-800 rounded-full mr-3"></div>
                                <span className='text-slate-800'>Upload your own design</span>
                            </div>
                            <div className="flex items-center text-gray-700">
                                <div className="w-2 h-2 bg-slate-800 rounded-full mr-3"></div>
                                <span className='text-slate-800'>Professional printing quality</span>
                            </div>
                            <div className="flex items-center text-gray-700">
                                <div className="w-2 h-2 bg-slate-800 rounded-full mr-3"></div>
                                <span className='text-slate-800'>Unlimited customization</span>
                            </div>
                        </div>


                        <button className="w-full bg-gradient-to-r from-slate-700 to-black hover:from-slate-700 hover:to-black text-white py-4 px-6 rounded-xl font-semibold text-lg transition-all duration-300 transform hover:scale-[1.02] hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none relative overflow-hidden group cursor-pointer" onClick={(() => window.location.href='/design/custom')}>
                            <span className="relative z-10">Design your card →</span>
                            <div className="absolute inset-0 bg-gradient-to-r from-slate-700 to-slate-900 transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left"></div>
                        </button>

                    </div>
                </div>
            </div>
            <style>
                {`
          .animate-fade-in {
            animation: fadeIn 1s ease-out;
          }
          
          .animate-fade-in-up {
            animation: fadeInUp 1s ease-out;
          }
          
          .animate-fade-in-up-delay {
            animation: fadeInUp 1s ease-out 0.2s both;
          }
          
          @keyframes fadeIn {
            from {
              opacity: 0;
            }
            to {
              opacity: 1;
            }
          }
          
          @keyframes fadeInUp {
            from {
              opacity: 0;
              transform: translateY(30px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }
          
          .shadow-3xl {
            box-shadow: 0 35px 60px -12px rgba(0, 0, 0, 0.25);
          }
        `}
            </style>
        </section >
    );
};

export default Product;
"use client"

import React, { useState, useEffect } from 'react';
import { User, Menu, X } from 'lucide-react';
import Link from 'next/link';
import Cookies from 'js-cookie';

const Header = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [toggleLogin, setToggelLogin] = useState(false);

  useEffect(() => {
    const tok = Cookies.get('token');

    if (tok) {
      setToggelLogin(true);
    }
  })

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navItems = [
    { label: "Shop", href: "/#shop" },
    { label: "FAQs", href: "/faqs" },
  ];

  return (
    <>
      <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${isScrolled
        ? 'bg-white/95 backdrop-blur-md shadow-lg border-b border-white/20'
        : 'bg-transparent'
        }`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            <div className="flex-shrink-0">
              <Link href="/#home" className="group">
                <img src="/logo.png" alt="logo" width={'75px'} />
              </Link>
            </div>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center space-x-8">
              {navItems.map((item) => (
                <div key={item.label} className="relative group">
                  <Link
                    href={item.href}
                    className={`text-lg font-medium transition-all duration-300 hover:scale-105 ${isScrolled
                      ? 'text-gray-700 hover:text-[#0137a3]'
                      : 'text-slate-700 hover:text-[#0137a3]'
                      }`}
                  >
                    <span className="relative z-10 px-3 py-2 rounded-lg transition-all duration-300 group-hover:bg-blue-50/50">
                      {item.label}
                    </span>
                  </Link>

                  {/* Animated underline */}
                  <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-0 h-0.5 bg-gradient-to-r from-[#0137a3] to-purple-600 group-hover:w-full transition-all duration-300"></div>

                  {/* Glow effect */}
                  <div className="absolute inset-0 rounded-lg bg-gradient-to-r from-blue-400/0 to-purple-400/0 group-hover:from-blue-400/10 group-hover:to-purple-400/10 transition-all duration-300 -z-10"></div>
                </div>
              ))}
            </nav>

            {/* User Profile & Mobile Menu */}
            <div className="flex items-center space-x-4">
              {/* User Profile */}
              <Link
                href={!toggleLogin ? '/auth/login' : "/acc"}
                className="group relative p-2 rounded-full transition-all duration-300 hover:bg-blue-50 hover:scale-110"
              >
                <User className={`w-6 h-6 transition-all duration-300 ${isScrolled
                  ? 'text-[#0137a3] group-hover:text-purple-600'
                  : 'text-[#0137a3] group-hover:text-purple-600'
                  }`} />
                <div className="absolute inset-0 rounded-full bg-gradient-to-r from-blue-400/0 to-purple-400/0 group-hover:from-blue-400/20 group-hover:to-purple-400/20 transition-all duration-300"></div>
              </Link>

              {/* Mobile Menu Button */}
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="md:hidden p-2 rounded-lg hover:bg-blue-50 transition-all duration-300"
              >
                {isMobileMenuOpen ? (
                  <X className="w-6 h-6 text-gray-700" />
                ) : (
                  <Menu className="w-6 h-6 text-gray-700" />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Decorative border */}
        <div className={`h-px bg-gradient-to-r from-transparent via-blue-500/30 to-transparent transition-opacity duration-500 ${isScrolled ? 'opacity-100' : 'opacity-0'
          }`}></div>
      </header>

      {/* Mobile Menu */}
      <div className={`fixed inset-0 z-40 md:hidden transition-all duration-300 ${isMobileMenuOpen ? 'visible opacity-100' : 'invisible opacity-0'
        }`}>
        {/* Backdrop */}
        <div
          className="absolute inset-0 bg-black/20 backdrop-blur-sm"
          onClick={() => setIsMobileMenuOpen(false)}
        ></div>

        {/* Menu Panel */}
        <div className={`absolute top-0 right-0 w-80 h-full bg-white/95 backdrop-blur-md shadow-2xl transform transition-transform duration-300 ${isMobileMenuOpen ? 'translate-x-0' : 'translate-x-full'
          }`}>
          <div className="flex flex-col h-full">
            {/* Mobile Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-200/50">
              <span className="text-xl font-bold bg-gradient-to-r from-[#0137a3] to-purple-600 bg-clip-text text-transparent">
                Menu
              </span>
              <button
                onClick={() => setIsMobileMenuOpen(false)}
                className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <X className="w-5 h-5 text-gray-600" />
              </button>
            </div>

            {/* Mobile Navigation */}
            <nav className="flex-1 px-6 py-8">
              <div className="space-y-6">
                {navItems.map((item, index) => (
                  <div key={item.label} className="relative group">
                    <Link
                      href={item.href}
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="block text-lg font-medium text-gray-700 hover:text-[#0137a3] transition-all duration-300 p-3 rounded-lg hover:bg-blue-50/50 hover:scale-105"
                      style={{
                        animationDelay: `${index * 100}ms`,
                        animation: isMobileMenuOpen ? 'slideInRight 0.3s ease-out forwards' : 'none'
                      }}
                    >
                      {item.label}
                    </Link>
                    <div className="h-px bg-gradient-to-r from-transparent via-gray-200 to-transparent"></div>
                  </div>
                ))}
              </div>
            </nav>

            {/* Mobile Footer */}
            <div className="p-6 border-t border-gray-200/50">
              <Link
                href={!toggleLogin ? '/auth/login' : "/acc"}
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center space-x-3 p-3 rounded-lg hover:bg-blue-50 transition-all duration-300 group"
              >
                <User className="w-5 h-5 text-[#0137a3] group-hover:text-purple-600" />
                <span className="text-gray-700 group-hover:text-[#0137a3]">Profile</span>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Custom Styles */}
      <style>
        {`
          @keyframes slideInRight {
            from {
              opacity: 0;
              transform: translateX(20px);
            }
            to {
              opacity: 1;
              transform: translateX(0);
            }
          }

          /* Enhanced backdrop blur support */
          @supports (backdrop-filter: blur(0)) {
            .backdrop-blur-md {
              backdrop-filter: blur(12px);
            }
            .backdrop-blur-sm {
              backdrop-filter: blur(4px);
            }
          }
        `}
      </style>
    </>
  );
};

export default Header;
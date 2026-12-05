"use client"
import React, { useState, useEffect } from 'react';

type HeroProps = {
  id?: string;
};

const Hero = ({ id }: HeroProps) => {
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoaded(true);
    }, 500);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div id={id} className="relative w-full h-screen overflow-hidden bg-gradient-to-br from-gray-50 via-blue-50 to-indigo-100">

      <div className="absolute inset-0 bg-gradient-to-r from-blue-900/10 via-transparent to-purple-900/10 z-5"></div>

      <div className="absolute inset-0 z-5">
        <div className="absolute top-20 left-20 w-2 h-2 bg-white/20 rounded-full animate-pulse"></div>
        <div className="absolute top-40 right-32 w-1 h-1 bg-white/30 rounded-full animate-ping"></div>
        <div className="absolute bottom-40 left-40 w-3 h-3 bg-blue-400/20 rounded-full animate-bounce"></div>
        <div className="absolute bottom-20 right-20 w-1 h-1 bg-white/25 rounded-full animate-pulse"></div>
        
        <div className="absolute top-1/3 left-10 opacity-10 animate-float">
          <svg width="60" height="60" viewBox="0 0 60 60" fill="none">
            <path d="M30 5L45 20L30 35L15 20Z" fill="white" />
          </svg>
        </div>
        <div className="absolute top-1/4 right-16 opacity-10 animate-float-reverse">
          <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
            <circle cx="20" cy="20" r="15" stroke="white" strokeWidth="2" fill="none" />
            <circle cx="20" cy="20" r="8" fill="white" />
          </svg>
        </div>
      </div>

      <div className="relative z-10 flex flex-col items-center justify-center h-full text-center px-4">
        <div className="mb-8">
          <h1 className={`text-6xl md:text-9xl font-black tracking-tight transition-all duration-1500 ${
            isLoaded ? 'opacity-100 transform translate-y-0' : 'opacity-0 transform translate-y-8'
          }`}>
            <span className="bg-gradient-to-r from-[#0137a3] via-blue-600 to-purple-600 bg-clip-text text-transparent drop-shadow-2xl px-5">
              IT&apos;S {" "}
            </span>
            <span className="bg-gradient-to-r from-purple-600 via-blue-600 to-[#0137a3] bg-clip-text text-transparent drop-shadow-2xl animate-gradient">
              taruf
            </span>
          </h1>
          
          <div className={`mx-auto mt-6 h-1 bg-gradient-to-r from-transparent via-blue-500 to-transparent transition-all duration-1000 delay-700 ${
            isLoaded ? 'w-32 opacity-100' : 'w-0 opacity-0'
          }`}></div>
        </div>

        <div className={`max-w-4xl transition-all duration-1200 delay-300 ${
          isLoaded ? 'opacity-100 transform translate-y-0' : 'opacity-0 transform translate-y-4'
        }`}>
          <p className="text-xl md:text-3xl font-light text-slate-700 leading-relaxed">
            Cards are <span className="line-through text-slate-500">dead</span>,{' '}
            <span className="font-semibold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Tap into the future
            </span>
          </p>
        </div>

        <div className={`absolute bottom-8 left-1/2 transform -translate-x-1/2 transition-all duration-1800 delay-1000 ${
          isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
        }`}>
          <div className="flex flex-col items-center text-black/70 animate-bounce">
            <span className="text-sm font-medium mb-2">Scroll to explore</span>
            <svg 
              width="24" 
              height="24" 
              viewBox="0 0 24 24" 
              fill="none" 
              stroke="currentColor" 
              strokeWidth="2" 
              strokeLinecap="round" 
              strokeLinejoin="round"
            >
              <path d="m6 9 6 6 6-6"/>
            </svg>
          </div>
        </div>
      </div>

      <style>
        {`
          @keyframes gradient {
            0%, 100% {
              background-size: 200% 200%;
              background-position: left center;
            }
            50% {
              background-size: 200% 200%;
              background-position: right center;
            }
          }

          @keyframes float {
            0%, 100% {
              transform: translateY(0px) rotate(0deg);
            }
            33% {
              transform: translateY(-10px) rotate(5deg);
            }
            66% {
              transform: translateY(5px) rotate(-3deg);
            }
          }

          @keyframes float-reverse {
            0%, 100% {
              transform: translateY(0px) rotate(0deg);
            }
            33% {
              transform: translateY(8px) rotate(-4deg);
            }
            66% {
              transform: translateY(-6px) rotate(2deg);
            }
          }

          .animate-gradient {
            background-size: 200% 200%;
            animation: gradient 4s ease-in-out infinite;
          }

          .animate-float {
            animation: float 6s ease-in-out infinite;
          }

          .animate-float-reverse {
            animation: float-reverse 8s ease-in-out infinite reverse;
          }

          h1 {
            text-shadow: 0 4px 8px rgba(0, 0, 0, 0.3);
          }

          html {
            scroll-behavior: smooth;
          }

          button {
            background-size: 200% 200%;
          }

          video {
            animation: subtle-zoom 20s ease-in-out infinite alternate;
          }

          @keyframes subtle-zoom {
            0% {
              transform: scale(1.05);
            }
            100% {
              transform: scale(1.1);
            }
          }
        `}
      </style>
    </div>
  );
};

export default Hero;
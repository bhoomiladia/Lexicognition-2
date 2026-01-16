'use client';
import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const Navbar = () => {
  const pathname = usePathname();

  const navItems = [
    { name: 'Home', href: '/' },
    { name: 'New Viva', href: '/viva' },
    { name: 'History', href: '/history' },
    { name: 'Leaderboard', href: '/leaderboard' },
    { name: 'About', href: '/about' },
  ];

  return (
    <nav className="fixed top-0 left-0 w-full z-50 px-8 py-6 flex items-center justify-between">
      
      {/* 1. LEFT END: App Name */}
      <div className="flex-1">
        <Link href="/" className="text-2xl font-bold text-[#33414E] tracking-tight font-serif hover:opacity-80 transition-opacity">
          LexiProbe
        </Link>
      </div>

      {/* 2. CENTER: Main Navigation Pill */}
      <div className="bg-white px-2 py-2 rounded-full shadow-[0_10px_30px_rgba(0,0,0,0.08)] flex items-center gap-1 border border-gray-100 backdrop-blur-sm bg-white/90">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.name}
              href={item.href}
              className={`
                px-5 py-2 rounded-full transition-all duration-300 font-sans font-bold text-sm
                ${isActive 
                  ? 'bg-[#33414E] text-[#F1D6A7]' 
                  : 'text-[#33414E] hover:bg-gray-100'
                }
              `}
            >
              {item.name}
            </Link>
          );
        })}
      </div>

      {/* 3. RIGHT END: Profile Button */}
      <div className="flex-1 flex justify-end">
        <Link 
          href="/profile"
          className={`
            w-11 h-11 rounded-full flex items-center justify-center transition-all duration-300 shadow-md
            ${pathname === '/profile' 
              ? 'bg-[#33414E] text-[#F1D6A7]' 
              : 'bg-white text-[#33414E] hover:bg-[#33414E] hover:text-[#F1D6A7]'
            }
          `}
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
          </svg>
        </Link>
      </div>
    </nav>
  );
};

export default Navbar;
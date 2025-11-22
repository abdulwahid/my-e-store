'use client';

import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { useCart } from '@/contexts/cart-context';
import { useSearch } from '@/contexts/search-context';

interface ModernNavbarProps {
  onCartClick?: () => void;
}

export function ModernNavbar({ onCartClick }: ModernNavbarProps) {
  const navRef = useRef<HTMLElement>(null);
  const logoRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const [isScrolled, setIsScrolled] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  
  // Get cart data
  const { itemCount } = useCart();
  
  // Get search data
  const { searchQuery, setSearchQuery, isSearchVisible } = useSearch();

  useEffect(() => {
    if (typeof window === 'undefined') return;

    // Professional e-commerce: minimal animations on load
    const ctx = gsap.context(() => {
      // Subtle fade-in only - no dramatic movements
      gsap.fromTo(navRef.current, 
        { opacity: 0 },
        { opacity: 1, duration: 0.3, ease: 'power2.out' }
      );
    }, navRef);

    // Scroll effect for backdrop blur (professional touch)
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };

    window.addEventListener('scroll', handleScroll);

    return () => {
      ctx.revert();
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  return (
    <nav 
      ref={navRef}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled 
          ? 'bg-white shadow-sm border-b border-gray-100' 
          : 'bg-white/95 backdrop-blur-sm border-b border-gray-100'
      }`}
    >
      <div className="container mx-auto px-4 max-w-7xl">
        <div className="flex items-center justify-between h-16 lg:h-20">
          {/* Logo */}
          <div ref={logoRef} className="flex items-center gap-3">
            <Link href="/" className="flex items-center gap-3 group">
              <div className="w-10 h-10 lg:w-12 lg:h-12 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold text-lg lg:text-xl transition-colors duration-200 hover:bg-blue-700">
                🛍️
              </div>
              <div className="hidden sm:block">
                <h1 className="text-2xl lg:text-3xl font-bold text-gray-900">
                  Bazario
                </h1>
                <p className={`text-xs transition-all duration-300 ${
                  isScrolled ? 'text-gray-600' : 'text-gray-800/90 drop-shadow-sm'
                }`}>
                  Your Ultimate Marketplace
                </p>
              </div>
            </Link>
          </div>

          {/* Search Bar - Only visible on products page */}
          {isSearchVisible ? (
            <div ref={searchRef} className="flex-1 max-w-xl mx-4 lg:mx-8">
              <div className={`relative group ${searchFocused ? 'scale-105' : ''} transition-transform duration-300`}>
                <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-indigo-500 rounded-full blur-lg opacity-20 group-hover:opacity-30 transition-opacity duration-300"></div>
                <div className="relative flex items-center">
                  <Input
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search for products, brands, categories..."
                    className={`w-full pl-12 pr-4 py-3 lg:py-4 rounded-full text-sm lg:text-base ${
                      isScrolled 
                        ? 'bg-white/90 border-gray-200/50 text-gray-900 placeholder:text-gray-500' 
                        : 'bg-white/40 border-gray-300/50 text-gray-900 placeholder:text-gray-700'
                    } backdrop-blur-sm focus:ring-2 focus:ring-blue-500/50 transition-all duration-300 shadow-sm`}
                    onFocus={() => setSearchFocused(true)}
                    onBlur={() => setSearchFocused(false)}
                  />
                  <div className={`absolute left-4 transition-colors duration-300 ${
                    isScrolled ? 'text-gray-400' : 'text-gray-600'
                  }`}>
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                  </div>
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery('')}
                      className="absolute right-4 text-gray-400 hover:text-gray-600 transition-colors"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="flex-1 max-w-xl mx-4 lg:mx-8"></div>
          )}

          {/* Cart Bucket - Right Top */}
          <div ref={menuRef} className="hidden lg:flex items-center">
            {/* Bigger Cart Bucket */}
            <Button 
              variant="ghost" 
              size="lg"
              onClick={onCartClick}
              className={`relative p-4 rounded-2xl hover:scale-105 transition-all duration-300 shadow-lg ${
                isScrolled 
                  ? 'bg-blue-50 hover:bg-blue-100 border border-blue-200' 
                  : 'bg-white/20 hover:bg-white/30 border border-gray-300/50 backdrop-blur-sm'
              }`}
            >
              <div className="flex items-center gap-3">
                <svg className={`w-7 h-7 ${isScrolled ? 'text-blue-700' : 'text-gray-800'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4m0 0L7 13m0 0l-2.5 5M7 13l2.5 5m10-5v6a1 1 0 01-1 1H9a1 1 0 01-1-1v-6m8 0V9a1 1 0 00-1-1H9a1 1 0 00-1 1v4.01" />
                </svg>
                <div className={`flex flex-col items-start ${isScrolled ? 'text-blue-800' : 'text-gray-800'}`}>
                  <span className="text-xs font-medium">Cart</span>
                  <span className="text-sm font-bold">{itemCount} {itemCount === 1 ? 'item' : 'items'}</span>
                </div>
              </div>
              {itemCount > 0 && (
                <Badge className="absolute -top-2 -right-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white border-2 border-white min-w-[1.5rem] h-6 flex items-center justify-center text-sm font-bold animate-pulse shadow-lg">
                  {itemCount}
                </Badge>
              )}
            </Button>
          </div>

          {/* Mobile Cart */}
          <div className="lg:hidden">
            <Button 
              variant="ghost" 
              size="lg"
              onClick={onCartClick}
              className={`relative p-3 rounded-xl hover:scale-105 transition-all duration-300 shadow-lg ${
                isScrolled 
                  ? 'bg-blue-50 hover:bg-blue-100 border border-blue-200' 
                  : 'bg-white/20 hover:bg-white/30 border border-gray-300/50 backdrop-blur-sm'
              }`}
            >
              <svg className={`w-7 h-7 ${isScrolled ? 'text-blue-700' : 'text-gray-800'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4m0 0L7 13m0 0l-2.5 5M7 13l2.5 5m10-5v6a1 1 0 01-1 1H9a1 1 0 01-1-1v-6m8 0V9a1 1 0 00-1-1H9a1 1 0 00-1 1v4.01" />
              </svg>
              {itemCount > 0 && (
                <Badge className="absolute -top-2 -right-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white border-2 border-white min-w-[1.25rem] h-5 flex items-center justify-center text-sm font-bold animate-pulse shadow-lg">
                  {itemCount}
                </Badge>
              )}
            </Button>
          </div>
        </div>
      </div>

      {/* Decorative bottom border */}
      {isScrolled && (
        <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-blue-600 via-indigo-500 to-purple-500 opacity-60"></div>
      )}
    </nav>
  );
}

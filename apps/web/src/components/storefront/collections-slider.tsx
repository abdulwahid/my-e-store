'use client';

import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { Badge } from '@/components/ui/badge';

if (typeof window !== 'undefined') {
  gsap.registerPlugin();
}

export function CollectionsSlider() {
  const sliderRef = useRef<HTMLDivElement>(null);
  const slidesRef = useRef<HTMLDivElement>(null);

  const collections = [
    {
      id: 1,
      name: "Electronics",
      displayName: "Premium Electronics",
      image: "📱",
      description: "Latest smartphones, laptops, and gadgets",
      items: "2,500+ Products",
      partner: "technova-electronics"
    },
    {
      id: 2,
      name: "Fashion",
      displayName: "Fashion & Style",
      image: "👗",
      description: "Trendy clothing and accessories",
      items: "5,800+ Products",
      partner: "luxe-fashion"
    },
    {
      id: 3,
      name: "Home & Garden",
      displayName: "Home & Living",
      image: "🏠",
      description: "Furniture, decor, and home essentials",
      items: "3,200+ Products",
      partner: "artisan-home"
    },
    {
      id: 4,
      name: "Sports",
      displayName: "Sports & Fitness",
      image: "⚽",
      description: "Athletic wear and fitness equipment",
      items: "1,900+ Products",
      partner: "technova-electronics"
    },
    {
      id: 5,
      name: "Beauty",
      displayName: "Beauty & Care",
      image: "💄",
      description: "Skincare, makeup, and wellness",
      items: "2,100+ Products",
      partner: "luxe-fashion"
    },
    {
      id: 6,
      name: "Books",
      displayName: "Books & Learning",
      image: "📚",
      description: "Educational materials and literature",
      items: "8,500+ Products",
      partner: "artisan-home"
    }
  ];

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const timer = setTimeout(() => {
      const ctx = gsap.context(() => {
        // Initial setup
        gsap.set('.collection-slide', { opacity: 0, y: 50, scale: 0.9 });
        gsap.set('.slider-title', { opacity: 0, y: -30 });

        // Title animation
        gsap.to('.slider-title', {
          opacity: 1,
          y: 0,
          duration: 1,
          ease: 'power3.out'
        });

        // Slides entrance animation
        gsap.to('.collection-slide', {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.8,
          stagger: 0.15,
          ease: 'power3.out',
          delay: 0.3
        });

        // Auto-sliding animation
        const slides = gsap.utils.toArray('.collection-slide') as HTMLElement[];
        const totalSlides = slides.length;
        const slideWidth = 320; // Card width + gap
        
        if (slidesRef.current && slides.length > 0) {
          const timeline = gsap.timeline({ repeat: -1 });
          
          // Infinite loop sliding
          timeline.to(slidesRef.current, {
            x: -(slideWidth * totalSlides),
            duration: totalSlides * 4, // 4 seconds per slide (slower)
            ease: 'none'
          }).set(slidesRef.current, { x: 0 });
        }

        // Hover effects
        slides.forEach((slide) => {
          slide.addEventListener('mouseenter', () => {
            gsap.to(slide, {
              scale: 1.05,
              y: -10,
              duration: 0.3,
              ease: 'power2.out'
            });
          });

          slide.addEventListener('mouseleave', () => {
            gsap.to(slide, {
              scale: 1,
              y: 0,
              duration: 0.3,
              ease: 'power2.out'
            });
          });
        });

      }, sliderRef);

      return () => ctx.revert();
    }, 100);

    return () => clearTimeout(timer);
  }, []);

  return (
    <section ref={sliderRef} className="py-16 bg-gradient-to-br from-slate-50 via-white to-slate-100 overflow-hidden">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-12">
          <h2 className="slider-title text-4xl md:text-5xl font-bold text-slate-800 mb-4">
            Our <span className="bg-gradient-to-r from-emerald-700 to-teal-600 bg-clip-text text-transparent">Collections</span>
          </h2>
          <p className="text-slate-600 text-lg max-w-2xl mx-auto">
            Discover amazing products from our trusted partners across different categories
          </p>
        </div>

        {/* Slider Container */}
        <div className="relative overflow-hidden">
          <div 
            ref={slidesRef}
            className="flex gap-6"
            style={{ width: `${collections.length * 320 * 2}px` }} // Double width for seamless loop
          >
            {/* First set of slides */}
            {collections.map((collection) => (
              <div
                key={`first-${collection.id}`}
                className="collection-slide flex-shrink-0 w-80 bg-white rounded-2xl shadow-lg border border-slate-200 overflow-hidden hover:shadow-xl transition-all duration-300 cursor-pointer group"
              >
                {/* Card Header */}
                <div className="relative h-48 bg-gradient-to-br from-cyan-500/10 via-blue-500/10 to-slate-500/10 flex items-center justify-center">
                  <div className="text-8xl mb-4 group-hover:scale-110 transition-transform duration-300">
                    {collection.image}
                  </div>
                  <div className="absolute top-4 right-4">
                    <Badge className="bg-gradient-to-r from-emerald-500 to-teal-500 text-white border-0">
                      New
                    </Badge>
                  </div>
                  {/* Animated Background Elements */}
                  <div className="absolute inset-0 bg-gradient-to-br from-transparent via-white/5 to-white/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                </div>

                {/* Card Content */}
                <div className="p-6">
                  <h3 className="text-xl font-bold text-slate-800 mb-2 group-hover:text-cyan-600 transition-colors duration-300">
                    {collection.displayName}
                  </h3>
                  <p className="text-slate-600 text-sm mb-4 leading-relaxed">
                    {collection.description}
                  </p>
                  
                  {/* Stats */}
                  <div className="flex items-center justify-between mb-4">
                    <div className="text-sm">
                      <span className="text-slate-500">Items:</span>
                      <span className="text-slate-800 font-semibold ml-1">{collection.items}</span>
                    </div>
                    <div className="text-xs text-slate-500 bg-slate-100 px-3 py-1 rounded-full">
                      {collection.partner === 'technova-electronics' ? 'TechNova' : 
                       collection.partner === 'luxe-fashion' ? 'Luxe Fashion' : 
                       collection.partner === 'artisan-home' ? 'Artisan Home' : 
                       collection.partner}
                    </div>
                  </div>

                  {/* Action Button */}
                  <div className="flex items-center justify-between">
                    <a 
                      href={`/products?category=${collection.name}`}
                      className="text-emerald-600 hover:text-emerald-700 font-medium text-sm flex items-center gap-2 group-hover:gap-3 transition-all duration-300"
                    >
                      Explore Collection
                      <span className="group-hover:translate-x-1 transition-transform duration-300">→</span>
                    </a>
                    <div className="flex items-center gap-1">
                      <span className="text-yellow-400 text-sm">⭐</span>
                      <span className="text-slate-600 text-xs">4.8</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
            
            {/* Duplicate set for seamless loop */}
            {collections.map((collection) => (
              <div
                key={`second-${collection.id}`}
                className="collection-slide flex-shrink-0 w-80 bg-white rounded-2xl shadow-lg border border-slate-200 overflow-hidden hover:shadow-xl transition-all duration-300 cursor-pointer group"
              >
                {/* Card Header */}
                <div className="relative h-48 bg-gradient-to-br from-cyan-500/10 via-blue-500/10 to-slate-500/10 flex items-center justify-center">
                  <div className="text-8xl mb-4 group-hover:scale-110 transition-transform duration-300">
                    {collection.image}
                  </div>
                  <div className="absolute top-4 right-4">
                    <Badge className="bg-gradient-to-r from-emerald-500 to-teal-500 text-white border-0">
                      New
                    </Badge>
                  </div>
                  {/* Animated Background Elements */}
                  <div className="absolute inset-0 bg-gradient-to-br from-transparent via-white/5 to-white/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                </div>

                {/* Card Content */}
                <div className="p-6">
                  <h3 className="text-xl font-bold text-slate-800 mb-2 group-hover:text-cyan-600 transition-colors duration-300">
                    {collection.displayName}
                  </h3>
                  <p className="text-slate-600 text-sm mb-4 leading-relaxed">
                    {collection.description}
                  </p>
                  
                  {/* Stats */}
                  <div className="flex items-center justify-between mb-4">
                    <div className="text-sm">
                      <span className="text-slate-500">Items:</span>
                      <span className="text-slate-800 font-semibold ml-1">{collection.items}</span>
                    </div>
                    <div className="text-xs text-slate-500 bg-slate-100 px-3 py-1 rounded-full">
                      {collection.partner === 'technova-electronics' ? 'TechNova' : 
                       collection.partner === 'luxe-fashion' ? 'Luxe Fashion' : 
                       collection.partner === 'artisan-home' ? 'Artisan Home' : 
                       collection.partner}
                    </div>
                  </div>

                  {/* Action Button */}
                  <div className="flex items-center justify-between">
                    <a 
                      href={`/products?category=${collection.name}`}
                      className="text-emerald-600 hover:text-emerald-700 font-medium text-sm flex items-center gap-2 group-hover:gap-3 transition-all duration-300"
                    >
                      Explore Collection
                      <span className="group-hover:translate-x-1 transition-transform duration-300">→</span>
                    </a>
                    <div className="flex items-center gap-1">
                      <span className="text-yellow-400 text-sm">⭐</span>
                      <span className="text-slate-600 text-xs">4.8</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom CTA */}
        <div className="text-center mt-12">
          <a href="/products" className="inline-block">
            <button className="bg-gradient-to-r from-emerald-700 to-teal-600 text-white px-8 py-4 rounded-xl font-semibold hover:scale-105 transition-transform duration-300 shadow-lg hover:shadow-xl">
              View All Products
            </button>
          </a>
        </div>
      </div>
    </section>
  );
}

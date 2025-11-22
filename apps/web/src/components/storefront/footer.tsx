'use client';

import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';

// Register GSAP plugins
if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

export function Footer() {
  const footerRef = useRef<HTMLDivElement>(null);
  const newsletterRef = useRef<HTMLDivElement>(null);
  const linksRef = useRef<HTMLDivElement>(null);
  const socialRef = useRef<HTMLDivElement>(null);
  const logoRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    // Add a small delay to ensure DOM is fully hydrated
    const timer = setTimeout(() => {
      const ctx = gsap.context(() => {
      // Footer entrance animation
      gsap.fromTo(footerRef.current, 
        { y: 100, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 1.5,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: footerRef.current,
            start: 'top 80%',
            end: 'bottom bottom',
            toggleActions: 'play none none reverse',
          },
        }
      );

      // Newsletter section animation
      gsap.fromTo(newsletterRef.current?.children || [],
        { y: 50, opacity: 0, scale: 0.9 },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 1,
          stagger: 0.2,
          ease: 'back.out(1.7)',
          scrollTrigger: {
            trigger: newsletterRef.current,
            start: 'top 85%',
          },
        }
      );

      // Links animation
      gsap.fromTo(linksRef.current?.children || [],
        { y: 30, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.8,
          stagger: 0.1,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: linksRef.current,
            start: 'top 85%',
          },
        }
      );

      // Logo pulse animation
      gsap.to(logoRef.current, {
        scale: 1.05,
        duration: 2,
        repeat: -1,
        yoyo: true,
        ease: 'power1.inOut',
      });

      // Floating social icons
      gsap.to('.social-icon', {
        y: -5,
        duration: 2,
        repeat: -1,
        yoyo: true,
        stagger: 0.2,
        ease: 'power1.inOut',
      });

      // Background particle effect
      gsap.to('.footer-particle', {
        y: -20,
        x: 10,
        rotation: 360,
        duration: 8,
        repeat: -1,
        ease: 'none',
        stagger: 1,
      });

      }, footerRef);

      return () => ctx.revert();
    }, 100); // Small delay to ensure hydration is complete

    return () => clearTimeout(timer);
  }, []);

  return (
    <footer ref={footerRef} className="relative bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white overflow-hidden">
      {/* Animated Background Particles */}
      <div className="absolute inset-0 pointer-events-none">
        {[
          { left: 8, top: 15, delay: 0 },
          { left: 22, top: 65, delay: 1 },
          { left: 38, top: 25, delay: 2 },
          { left: 52, top: 85, delay: 3 },
          { left: 68, top: 35, delay: 4 },
          { left: 82, top: 75, delay: 0.5 },
          { left: 12, top: 95, delay: 1.5 },
          { left: 32, top: 45, delay: 2.5 },
          { left: 58, top: 5, delay: 3.5 },
          { left: 78, top: 55, delay: 4.5 },
          { left: 18, top: 80, delay: 0.8 },
          { left: 42, top: 20, delay: 1.8 },
          { left: 62, top: 70, delay: 2.8 },
          { left: 88, top: 40, delay: 3.8 },
          { left: 28, top: 10, delay: 4.8 },
        ].map((particle, i) => (
          <div
            key={i}
            className="footer-particle absolute w-1 h-1 bg-white/20 rounded-full"
            style={{
              left: `${particle.left}%`,
              top: `${particle.top}%`,
              animationDelay: `${particle.delay}s`,
            }}
          />
        ))}
        
        {/* Gradient Overlays */}
        <div className="absolute top-0 left-0 w-96 h-96 bg-violet-600/10 rounded-full blur-3xl -translate-x-48 -translate-y-48"></div>
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-cyan-600/10 rounded-full blur-3xl translate-x-48 translate-y-48"></div>
        <div className="absolute top-1/2 left-1/2 w-64 h-64 bg-blue-600/10 rounded-full blur-3xl -translate-x-32 -translate-y-32"></div>
      </div>

      {/* Newsletter Section */}
      <div ref={newsletterRef} className="relative z-10 border-b border-white/10">
        <div className="container mx-auto px-4 max-w-6xl py-16">
          <div className="text-center max-w-4xl mx-auto">
            <div className="mb-8">
              <Badge className="mb-4 bg-gradient-to-r from-violet-500 to-cyan-500 text-white border-0 text-lg py-2 px-6">
                ✨ Stay Connected
              </Badge>
              <h3 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-white via-cyan-200 to-violet-200 bg-clip-text text-transparent">
                Join Our Community
              </h3>
              <p className="text-xl text-white/80 leading-relaxed">
                Get exclusive access to new arrivals, special offers, and insider updates from our premium vendor network
              </p>
            </div>
            
            <div className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto mb-8">
              <Input 
                placeholder="Enter your email" 
                className="bg-white/10 border-white/20 text-white placeholder:text-white/60 backdrop-blur-sm focus:bg-white/20 transition-all duration-300"
              />
              <Button className="bg-gradient-to-r from-violet-600 to-cyan-600 hover:from-violet-700 hover:to-cyan-700 text-white border-0 px-8 py-3 font-semibold transform hover:scale-105 transition-all duration-300">
                Subscribe
              </Button>
            </div>
            
            <p className="text-sm text-white/60">
              Join 50,000+ subscribers and never miss a deal
            </p>
          </div>
        </div>
      </div>

      {/* Main Footer Content */}
      <div className="relative z-10 container mx-auto px-4 max-w-6xl py-16">
        <div ref={linksRef} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12">
          {/* Company Info */}
          <div className="lg:col-span-2">
            <div ref={logoRef} className="mb-6">
              <Link href="/" className="text-3xl font-bold bg-gradient-to-r from-emerald-400 to-teal-400 bg-clip-text text-transparent hover:from-emerald-300 hover:to-teal-300 transition-all duration-300">
                Bazario
              </Link>
            </div>
            <p className="text-white/80 mb-8 leading-relaxed text-lg">
              Your premier destination for quality products from trusted vendors worldwide. 
              We connect you with the best sellers and ensure a seamless shopping experience.
            </p>
            
            {/* Enhanced Contact Info */}
            <div className="space-y-4">
              <div className="flex items-center gap-4 group cursor-pointer">
                <div className="w-10 h-10 bg-gradient-to-br from-violet-500 to-cyan-500 rounded-full flex items-center justify-center text-white group-hover:scale-110 transition-transform duration-300">
                  📧
                </div>
                <div>
                  <p className="text-white font-medium">yasirmughal4701@gmail.com</p>
                  <p className="text-white/60 text-sm">24/7 Support</p>
                </div>
              </div>
              
              <div className="flex items-center gap-4 group cursor-pointer">
                <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-emerald-500 rounded-full flex items-center justify-center text-white group-hover:scale-110 transition-transform duration-300">
                  📞
                </div>
                <div>
                  <p className="text-white font-medium">+92 322 4701887</p>
                  <p className="text-white/60 text-sm">Mon-Fri 9AM-6PM</p>
                </div>
              </div>
              
              <div className="flex items-center gap-4 group cursor-pointer">
                <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-red-500 rounded-full flex items-center justify-center text-white group-hover:scale-110 transition-transform duration-300">
                  📍
                </div>
                <div>
                  <p className="text-white font-medium">Gulberg, Lahore</p>
                  <p className="text-white/60 text-sm">Pakistan</p>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-xl font-bold mb-6 text-white">Shop</h4>
            <ul className="space-y-3">
              {['All Products', 'Categories', 'Vendors', 'Deals & Offers', 'New Arrivals', 'Best Sellers'].map((item, i) => (
                <li key={i}>
                  <Link href="#" className="text-white/70 hover:text-white hover:translate-x-2 transition-all duration-300 flex items-center gap-2 group">
                    <span className="w-1 h-1 bg-violet-400 rounded-full group-hover:w-2 transition-all duration-300"></span>
                    {item}
                </Link>
              </li>
              ))}
            </ul>
          </div>

          {/* Support */}
          <div>
            <h4 className="text-xl font-bold mb-6 text-white">Support</h4>
            <ul className="space-y-3">
              {['Help Center', 'Shipping Info', 'Returns & Refunds', 'Size Guide', 'Contact Us', 'Live Chat'].map((item, i) => (
                <li key={i}>
                  <Link href="#" className="text-white/70 hover:text-white hover:translate-x-2 transition-all duration-300 flex items-center gap-2 group">
                    <span className="w-1 h-1 bg-cyan-400 rounded-full group-hover:w-2 transition-all duration-300"></span>
                    {item}
                </Link>
              </li>
              ))}
            </ul>
          </div>

          {/* Company */}
          <div>
            <h4 className="text-xl font-bold mb-6 text-white">Company</h4>
            <ul className="space-y-3">
              {['About Us', 'Careers', 'Press', 'Blog', 'Affiliate Program', 'Investor Relations'].map((item, i) => (
                <li key={i}>
                  <Link href="#" className="text-white/70 hover:text-white hover:translate-x-2 transition-all duration-300 flex items-center gap-2 group">
                    <span className="w-1 h-1 bg-pink-400 rounded-full group-hover:w-2 transition-all duration-300"></span>
                    {item}
                </Link>
              </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Social Media & Awards */}
        <div ref={socialRef} className="mt-16 pt-12 border-t border-white/10">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-8">
            {/* Social Icons */}
            <div className="flex items-center gap-6">
              <span className="text-white/80 font-medium">Follow Us:</span>
              {['Facebook', 'Twitter', 'Instagram', 'LinkedIn', 'YouTube'].map((platform, i) => (
                <div key={i} className="social-icon w-12 h-12 bg-gradient-to-br from-white/10 to-white/5 rounded-full flex items-center justify-center text-white cursor-pointer group hover:from-violet-500 hover:to-cyan-500 transition-all duration-300 transform hover:scale-110">
                  <span className="text-lg">{platform.charAt(0)}</span>
                </div>
              ))}
            </div>
            
            {/* Awards & Certifications */}
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-3">
                <div className="w-16 h-16 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-lg flex items-center justify-center text-white font-bold">
                  ⭐
                </div>
                <div>
                  <p className="text-white font-semibold">Best E-commerce</p>
                  <p className="text-white/60 text-sm">2024 Award</p>
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                <div className="w-16 h-16 bg-gradient-to-br from-green-400 to-emerald-500 rounded-lg flex items-center justify-center text-white font-bold">
                  🔒
                </div>
                <div>
                  <p className="text-white font-semibold">Secure Payments</p>
                  <p className="text-white/60 text-sm">SSL Certified</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-8 border-t border-white/10">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
            <div className="flex flex-wrap items-center gap-6 text-sm text-white/60">
              <span>© 2024 Bazario. All rights reserved.</span>
              <Link href="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link>
              <Link href="/terms" className="hover:text-white transition-colors">Terms of Service</Link>
              <Link href="/cookies" className="hover:text-white transition-colors">Cookie Policy</Link>
            </div>
            
            <div className="flex items-center gap-3 text-white/80">
              <span>Made with</span>
              <span className="text-red-400 animate-pulse">❤️</span>
              <span>for amazing shopping</span>
              <div className="flex gap-2 ml-4">
                <div className="w-2 h-2 bg-violet-400 rounded-full animate-ping"></div>
                <div className="w-2 h-2 bg-cyan-400 rounded-full animate-ping" style={{ animationDelay: '0.5s' }}></div>
                <div className="w-2 h-2 bg-pink-400 rounded-full animate-ping" style={{ animationDelay: '1s' }}></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Decorative Bottom Wave */}
      <div className="absolute bottom-0 left-0 right-0 h-2 bg-gradient-to-r from-violet-500 via-blue-500 via-cyan-500 to-pink-500"></div>
    </footer>
  );
}
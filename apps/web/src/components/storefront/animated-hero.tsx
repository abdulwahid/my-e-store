'use client';

import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

// Register GSAP plugins
if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

export function AnimatedHero() {
  const heroRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const subtitleRef = useRef<HTMLParagraphElement>(null);
  const buttonsRef = useRef<HTMLDivElement>(null);
  const statsRef = useRef<HTMLDivElement>(null);
  const badgeRef = useRef<HTMLDivElement>(null);
  const floatingElementsRef = useRef<HTMLDivElement>(null);
  const particlesRef = useRef<HTMLDivElement>(null);
  const productCardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    // Add a small delay to ensure DOM is fully hydrated
    const timer = setTimeout(() => {
      const ctx = gsap.context(() => {
      // Set initial states to prevent flashing
      gsap.set('.floating-element', { scale: 1, opacity: 0.6 });
      gsap.set(badgeRef.current, { opacity: 1, y: 0, scale: 1 });
      gsap.set(titleRef.current?.children || [], { opacity: 1, y: 0, rotationX: 0 });
      gsap.set(subtitleRef.current, { opacity: 1, y: 0 });
      gsap.set(buttonsRef.current?.children || [], { opacity: 1, y: 0, scale: 1 });
      gsap.set(statsRef.current?.children || [], { opacity: 1, y: 0, scale: 1 });
      gsap.set(productCardRef.current, { opacity: 1, x: 0, scale: 1, rotation: 0 });
      gsap.set('.floating-card', { opacity: 1, scale: 1, rotation: 0 });
      gsap.set('.value-point', { opacity: 1, x: 0 });
      gsap.set('.trust-metric', { opacity: 1, scale: 1 });

      // Professional minimal entrance - just fade in
      const tl = gsap.timeline({ delay: 0.1 });
      
      // Simple initial states - just opacity
      gsap.set(badgeRef.current, { opacity: 0 });
      gsap.set(titleRef.current?.children || [], { opacity: 0 });
      gsap.set(subtitleRef.current, { opacity: 0 });
      gsap.set(buttonsRef.current?.children || [], { opacity: 0 });
      gsap.set(statsRef.current?.children || [], { opacity: 0 });
      gsap.set(productCardRef.current, { opacity: 0 });
      gsap.set('.floating-card', { opacity: 0 });
      gsap.set('.value-point', { opacity: 0 });
      gsap.set('.trust-metric', { opacity: 0 });

      // Professional minimal animations - just fade in
      tl.to(badgeRef.current, {
        opacity: 1,
        duration: 0.4,
        ease: 'power2.out',
      });

      // Title simple fade in
      tl.to(titleRef.current?.children || [], {
        opacity: 1,
        duration: 0.5,
        stagger: 0.1,
        ease: 'power2.out',
      }, '-=0.2');

      // Subtitle fade in
      tl.to(subtitleRef.current, {
        opacity: 1,
        duration: 0.4,
        ease: 'power2.out',
      }, '-=0.3');

      // Buttons simple fade in
      tl.to(buttonsRef.current?.children || [], {
        opacity: 1,
        duration: 0.3,
        stagger: 0.05,
        ease: 'power2.out',
      }, '-=0.2');

      // Stats fade in
      tl.to(statsRef.current?.children || [], {
        opacity: 1,
        duration: 0.3,
        stagger: 0.05,
        ease: 'power2.out',
      }, '-=0.1');

      // Product card simple fade in
      tl.to(productCardRef.current, {
        opacity: 1,
        duration: 0.4,
        ease: 'power2.out',
      }, '-=0.1');

      // Floating cards fade in
      tl.to('.floating-card', {
        opacity: 1,
        duration: 0.3,
        stagger: 0.05,
        ease: 'power2.out',
      }, '-=0.2');

      // Value points fade in
      tl.to('.value-point', {
        opacity: 1,
        duration: 0.3,
        stagger: 0.05,
        ease: 'power2.out',
      }, '-=0.1');

      // Trust metrics fade in
      tl.to('.trust-metric', {
        opacity: 1,
        duration: 0.3,
        stagger: 0.05,
        ease: 'power2.out',
      }, '-=0.1');

      // Subtle parallax scroll effect
      gsap.to('.parallax-bg', {
        yPercent: -10,
        ease: 'none',
        scrollTrigger: {
          trigger: heroRef.current,
          start: 'top bottom',
          end: 'bottom top',
          scrub: 3,
        },
      });

      // Minimal particle animation
      gsap.set('.particle', { opacity: 0 });
      gsap.to('.particle', {
        opacity: 0.2,
        duration: 1.5,
        stagger: 0.2,
        repeat: -1,
        yoyo: true,
        ease: 'power1.inOut',
      });

      // Mouse movement parallax
      const handleMouseMove = (e: MouseEvent) => {
        const { clientX, clientY } = e;
        const { innerWidth, innerHeight } = window;
        
        const xPercent = (clientX / innerWidth - 0.5) * 2;
        const yPercent = (clientY / innerHeight - 0.5) * 2;

        gsap.to('.mouse-parallax-1', {
          x: xPercent * 5,
          y: yPercent * 5,
          duration: 1.5,
          ease: 'power2.out',
        });

        gsap.to('.mouse-parallax-2', {
          x: xPercent * -3,
          y: yPercent * -3,
          duration: 1.8,
          ease: 'power2.out',
        });

        gsap.to('.mouse-parallax-3', {
          x: xPercent * 7,
          y: yPercent * 7,
          duration: 1.2,
          ease: 'power2.out',
        });
      };

      // Subtle floating animations
      gsap.to('.floating-orb', {
        y: -5,
        duration: 8,
        repeat: -1,
        ease: 'power1.inOut',
        yoyo: true,
        stagger: 1.5
      });

      window.addEventListener('mousemove', handleMouseMove);

      return () => {
        window.removeEventListener('mousemove', handleMouseMove);
      };
      }, heroRef);

      return () => ctx.revert();
    }, 100); // Small delay to ensure hydration is complete

    return () => clearTimeout(timer);
  }, []);

  return (
    <section 
      ref={heroRef}
      className="parallax-bg relative w-full overflow-hidden pt-20 pb-8 bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50"
    >
      {/* Enhanced Background Pattern */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-100/50 via-indigo-100/30 to-purple-100/50"></div>
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(59,130,246,0.05)_1px,transparent_0)] bg-[size:24px_24px]"></div>
      
      {/* Enhanced Floating Elements */}
      <div ref={floatingElementsRef} className="absolute inset-0 pointer-events-none">
        <div className="floating-element floating-1 mouse-parallax-1 absolute top-20 left-20 w-72 h-72 bg-blue-200/60 rounded-full blur-3xl"></div>
        <div className="floating-element floating-2 mouse-parallax-2 absolute bottom-20 right-20 w-96 h-96 bg-indigo-200/70 rounded-full blur-3xl"></div>
        <div className="floating-element floating-3 mouse-parallax-3 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-purple-200/50 rounded-full blur-2xl"></div>
        
        {/* Vibrant accent shapes */}
        <div className="floating-element mouse-parallax-1 absolute top-32 right-32 w-24 h-24 bg-blue-300/50 rounded-full blur-sm"></div>
        <div className="floating-element mouse-parallax-2 absolute bottom-32 left-32 w-32 h-32 bg-indigo-300/60 rounded-full blur-md"></div>
        <div className="floating-element mouse-parallax-3 absolute top-64 left-64 w-16 h-16 bg-purple-300/70 rounded-full blur-sm"></div>
      </div>

      {/* Particles */}
      <div ref={particlesRef} className="absolute inset-0 pointer-events-none">
        {[
          { left: 10, top: 20, delay: 0 },
          { left: 25, top: 60, delay: 0.5 },
          { left: 40, top: 15, delay: 1 },
          { left: 55, top: 80, delay: 1.5 },
          { left: 70, top: 30, delay: 2 },
          { left: 85, top: 70, delay: 2.5 },
          { left: 15, top: 90, delay: 0.3 },
          { left: 35, top: 45, delay: 0.8 },
          { left: 60, top: 10, delay: 1.3 },
          { left: 80, top: 50, delay: 1.8 },
          { left: 5, top: 75, delay: 0.2 },
          { left: 45, top: 85, delay: 0.7 },
          { left: 65, top: 25, delay: 1.2 },
          { left: 90, top: 40, delay: 1.7 },
          { left: 20, top: 5, delay: 0.4 },
          { left: 50, top: 95, delay: 0.9 },
          { left: 75, top: 55, delay: 1.4 },
          { left: 30, top: 35, delay: 1.9 },
          { left: 95, top: 65, delay: 0.6 },
          { left: 12, top: 48, delay: 1.1 },
        ].map((particle, i) => (
          <div
            key={i}
            className="particle absolute w-2 h-2 bg-white rounded-full"
            style={{
              left: `${particle.left}%`,
              top: `${particle.top}%`,
              animationDelay: `${particle.delay}s`,
            }}
          />
        ))}
      </div>
      
      {/* Two Column Content */}
      <div className="relative z-10 text-white px-4 max-w-7xl mx-auto">
        <div className="grid lg:grid-cols-5 gap-12 lg:gap-16 items-center py-12 lg:py-16 min-h-[calc(100vh-6rem)]">
          {/* Left Column - Content (Expanded) */}
          <div className="lg:col-span-3 space-y-8">
            <div ref={badgeRef}>
              <Badge className="mb-8 bg-gray-900 text-white border border-gray-200 text-sm py-2 px-6 font-medium tracking-wide hover:bg-gray-800 transition-all duration-300 shadow-lg">
                <span className="inline-flex items-center gap-2">
                  <div className="w-1.5 h-1.5 bg-blue-500 rounded-full"></div>
                  Welcome to Bazario
                  <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full"></div>
                </span>
              </Badge>
            </div>
            
            <h1 ref={titleRef} className="text-6xl md:text-7xl xl:text-8xl font-black leading-[0.9] tracking-tight mb-2">
              <span className="block bg-gradient-to-r from-gray-900 via-gray-700 to-gray-900 bg-clip-text text-transparent">
                Discover
              </span>
              <span className="block bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-800 bg-clip-text text-transparent">
                Excellence
              </span>
            </h1>
            
            <p ref={subtitleRef} className="text-xl md:text-2xl text-gray-600 leading-relaxed font-light max-w-2xl mb-2">
              Your ultimate marketplace for <span className="font-medium text-blue-600">premium products</span> from trusted vendors worldwide. Quality guaranteed, prices unmatched.
            </p>
            
            <div ref={buttonsRef} className="flex flex-col sm:flex-row gap-4">
              <Button 
                size="lg" 
                className="group relative bg-gray-900 text-white hover:bg-gray-800 text-lg px-12 py-4 rounded-xl font-semibold shadow-lg transform hover:scale-105 transition-all duration-300 border-0"
              >
                <span className="relative inline-flex items-center gap-3">
                  <span className="group-hover:scale-110 transition-transform duration-300">🚀</span>
                  Shop at Bazario
                </span>
              </Button>
              <Button 
                size="lg" 
                variant="outline" 
                className="group relative border-2 border-gray-300 bg-white text-gray-900 hover:bg-gray-50 text-lg px-12 py-4 rounded-xl transform hover:scale-105 transition-all duration-300 font-semibold shadow-lg"
              >
                <span className="relative inline-flex items-center gap-3">
                  <span className="group-hover:scale-110 transition-transform duration-300">✨</span>
                  View Collections
                </span>
              </Button>
            </div>
            
            {/* Clean Stats */}
            <div ref={statsRef} className="grid grid-cols-3 gap-6 pt-8">
              <div className="group cursor-pointer bg-white/80 backdrop-blur-sm rounded-xl p-4 border border-gray-200 hover:bg-white hover:border-gray-300 transition-all duration-300 shadow-lg">
                <div className="text-center">
                  <div className="text-3xl md:text-4xl font-bold mb-2 text-gray-900 group-hover:scale-110 transition-transform duration-300">
                    25K+
                  </div>
                  <div className="text-gray-600 text-sm font-medium">Premium Products</div>
                  <div className="w-8 h-1 bg-blue-500 mx-auto mt-2 rounded-full group-hover:w-12 transition-all duration-300"></div>
                </div>
              </div>
              <div className="group cursor-pointer bg-white/80 backdrop-blur-sm rounded-xl p-4 border border-gray-200 hover:bg-white hover:border-gray-300 transition-all duration-300 shadow-lg">
                <div className="text-center">
                  <div className="text-3xl md:text-4xl font-bold mb-2 text-gray-900 group-hover:scale-110 transition-transform duration-300">
                    1.2K+
                  </div>
                  <div className="text-gray-600 text-sm font-medium">Trusted Vendors</div>
                  <div className="w-8 h-1 bg-indigo-500 mx-auto mt-2 rounded-full group-hover:w-12 transition-all duration-300"></div>
                </div>
              </div>
              <div className="group cursor-pointer bg-white/80 backdrop-blur-sm rounded-xl p-4 border border-gray-200 hover:bg-white hover:border-gray-300 transition-all duration-300 shadow-lg">
                <div className="text-center">
                  <div className="text-3xl md:text-4xl font-bold mb-2 text-gray-900 group-hover:scale-110 transition-transform duration-300">
                    4.9⭐
                  </div>
                  <div className="text-gray-600 text-sm font-medium">Customer Rating</div>
                  <div className="w-8 h-1 bg-purple-500 mx-auto mt-2 rounded-full group-hover:w-12 transition-all duration-300"></div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column - Modern Flip Card */}
          <div className="lg:col-span-2 relative flex items-center justify-center min-h-[500px]">
            <div ref={productCardRef} className="flip-card-container relative w-full max-w-sm mx-auto">
              
              {/* Modern 3D Flip Card */}
              <div className="flip-card w-full h-[500px] relative">
                <div className="flip-card-inner w-full h-full relative transition-transform duration-800 transform-style-preserve-3d">
                  
                  {/* Front Side - Clean Product Showcase */}
                  <div className="flip-card-front absolute inset-0 w-full h-full backface-hidden">
                    <div className="relative w-full h-full bg-white rounded-2xl border border-gray-200 shadow-lg overflow-hidden group">
                      
                      {/* Subtle Background Pattern */}
                      <div className="absolute inset-0 bg-gradient-to-br from-blue-50/50 via-white to-gray-50/50"></div>
                      
                      {/* Clean Geometric Accents */}
                      <div className="absolute top-4 right-4 w-16 h-16 border border-gray-200 rounded-full"></div>
                      <div className="absolute bottom-6 left-6 w-12 h-12 border border-blue-200 rounded-lg rotate-45"></div>
                      
                      {/* Main Content */}
                      <div className="relative z-10 h-full flex flex-col items-center justify-center p-8">
                        
                        {/* Clean Product Display */}
                        <div className="relative mb-8">
                          {/* Simple Ring */}
                          <div className="absolute inset-0 w-32 h-32 border-2 border-blue-200 rounded-full"></div>
                          
                          {/* Center Product */}
                          <div className="relative w-32 h-32 bg-gradient-to-br from-gray-100 to-white rounded-full flex items-center justify-center shadow-lg border border-gray-200 group-hover:scale-105 transition-transform duration-300">
                            <div className="text-5xl">🎯</div>
                          </div>
                          
                          {/* Clean Accent Dots */}
                          <div className="absolute -top-2 -right-2 w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center text-white text-xs shadow-lg">✨</div>
                          <div className="absolute -bottom-2 -left-2 w-5 h-5 bg-indigo-500 rounded-full flex items-center justify-center text-white text-xs shadow-lg">💎</div>
                        </div>
                        
                        {/* Clean Typography */}
                        <div className="text-center space-y-4">
                          <h3 className="text-2xl font-bold text-gray-900">
                            Bazario
                          </h3>
                          
                          <p className="text-gray-600 text-sm leading-relaxed max-w-xs">
                            Experience premium shopping with our curated collection of quality products
                          </p>
                          
                          <Badge className="bg-gray-900 text-white px-4 py-2 text-sm font-medium shadow-lg">
                            ✨ Explore Now
                          </Badge>
                        </div>
                        

                      </div>
                    </div>
                  </div>

                  {/* Back Side - Clean Features */}
                  <div className="flip-card-back absolute inset-0 w-full h-full backface-hidden rotate-y-180">
                    <div className="relative w-full h-full bg-white rounded-2xl border border-gray-200 shadow-lg overflow-hidden">
                      
                      {/* Clean Background */}
                      <div className="absolute inset-0 bg-gradient-to-br from-gray-50 to-white"></div>
                      
                      {/* Content */}
                      <div className="relative z-10 h-full p-8 text-gray-900">
                        
                        {/* Header */}
                        <div className="text-center mb-6">
                          <div className="w-16 h-16 mx-auto bg-gray-100 rounded-xl flex items-center justify-center text-3xl mb-4 shadow-lg border border-gray-200">
                            🚀
                          </div>
                          <h3 className="text-xl font-bold text-gray-900">
                            Why Choose Bazario?
                          </h3>
                          <p className="text-gray-600 text-sm mt-2">Premium experience guaranteed</p>
                        </div>
                        
                        {/* Clean Feature Cards - 2 Column Layout */}
                        <div className="grid grid-cols-2 gap-3">
                          <div className="flex items-center gap-2 p-3 rounded-lg bg-gray-50 border border-gray-200 hover:bg-gray-100 transition-all duration-300">
                            <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center text-white text-sm shadow-lg">
                              ✅
                            </div>
                            <div>
                              <div className="font-semibold text-gray-900 text-sm">Quality</div>
                              <div className="text-gray-600 text-xs">Certified</div>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-2 p-3 rounded-lg bg-gray-50 border border-gray-200 hover:bg-gray-100 transition-all duration-300">
                            <div className="w-8 h-8 bg-indigo-500 rounded-lg flex items-center justify-center text-white text-sm shadow-lg">
                              🚚
                            </div>
                            <div>
                              <div className="font-semibold text-gray-900 text-sm">Delivery</div>
                              <div className="text-gray-600 text-xs">Express</div>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-2 p-3 rounded-lg bg-gray-50 border border-gray-200 hover:bg-gray-100 transition-all duration-300">
                            <div className="w-8 h-8 bg-purple-500 rounded-lg flex items-center justify-center text-white text-sm shadow-lg">
                              🔒
                            </div>
                            <div>
                              <div className="font-semibold text-gray-900 text-sm">Payment</div>
                              <div className="text-gray-600 text-xs">Secure</div>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-2 p-3 rounded-lg bg-gray-50 border border-gray-200 hover:bg-gray-100 transition-all duration-300">
                            <div className="w-8 h-8 bg-green-500 rounded-lg flex items-center justify-center text-white text-sm shadow-lg">
                              🏆
                            </div>
                            <div>
                              <div className="font-semibold text-gray-900 text-sm">Award</div>
                              <div className="text-gray-600 text-xs">Winner</div>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-2 p-3 rounded-lg bg-gray-50 border border-gray-200 hover:bg-gray-100 transition-all duration-300">
                            <div className="w-8 h-8 bg-pink-500 rounded-lg flex items-center justify-center text-white text-sm shadow-lg">
                              💬
                            </div>
                            <div>
                              <div className="font-semibold text-gray-900 text-sm">Support</div>
                              <div className="text-gray-600 text-xs">24/7</div>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-2 p-3 rounded-lg bg-gray-50 border border-gray-200 hover:bg-gray-100 transition-all duration-300">
                            <div className="w-8 h-8 bg-orange-500 rounded-lg flex items-center justify-center text-white text-sm shadow-lg">
                              ↩️
                            </div>
                            <div>
                              <div className="font-semibold text-gray-900 text-sm">Returns</div>
                              <div className="text-gray-600 text-xs">30-day</div>
                            </div>
                          </div>
                        </div>
                        
                        {/* Clean CTA */}
                        <div className="mt-6 text-center">
                          <Button className="bg-gray-900 text-white px-6 py-3 rounded-xl font-semibold hover:bg-gray-800 transition-all duration-300 shadow-lg border-0">
                            Explore Bazario
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Modern Floating Elements */}
              <div className="floating-orb absolute -top-6 -left-6 w-12 h-12 bg-gradient-to-br from-emerald-400/30 to-teal-500/30 rounded-full backdrop-blur-sm border border-white/30 flex items-center justify-center shadow-xl animate-float-1">
                <div className="w-6 h-6 bg-gradient-to-br from-emerald-300 to-teal-400 rounded-full animate-pulse"></div>
              </div>
              
              <div className="floating-orb absolute -bottom-6 -right-6 w-16 h-16 bg-gradient-to-br from-teal-400/30 to-cyan-500/30 rounded-full backdrop-blur-sm border border-white/30 flex items-center justify-center shadow-xl animate-float-2">
                <div className="w-8 h-8 bg-gradient-to-br from-teal-300 to-cyan-400 rounded-full animate-pulse" style={{ animationDelay: '0.5s' }}></div>
              </div>
              
              <div className="floating-orb absolute top-16 -right-8 w-8 h-8 bg-gradient-to-br from-cyan-400/30 to-emerald-500/30 rounded-full backdrop-blur-sm border border-white/30 flex items-center justify-center shadow-xl animate-float-3">
                <div className="w-4 h-4 bg-gradient-to-br from-cyan-300 to-emerald-400 rounded-full animate-pulse" style={{ animationDelay: '1s' }}></div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Decorative elements */}
      <div className="absolute top-10 left-10 w-4 h-4 bg-white/30 rounded-full animate-ping"></div>
      <div className="absolute top-20 right-20 w-3 h-3 bg-emerald-400/40 rounded-full animate-ping" style={{ animationDelay: '1s' }}></div>
      <div className="absolute bottom-20 left-20 w-2 h-2 bg-teal-400/50 rounded-full animate-ping" style={{ animationDelay: '2s' }}></div>
      <div className="absolute bottom-32 right-32 w-5 h-5 bg-cyan-400/30 rounded-full animate-ping" style={{ animationDelay: '0.5s' }}></div>
      
      {/* Modern CSS Styles */}
      <style jsx>{`
        .flip-card {
          perspective: 1000px;
        }
        
        .flip-card-inner {
          transform-style: preserve-3d;
          transition: transform 0.8s cubic-bezier(0.4, 0.0, 0.2, 1);
        }
        
        .flip-card:hover .flip-card-inner {
          transform: rotateY(180deg);
        }
        
        .flip-card-front,
        .flip-card-back {
          backface-visibility: hidden;
        }
        
        .rotate-y-180 {
          transform: rotateY(180deg);
        }
        
        .transform-style-preserve-3d {
          transform-style: preserve-3d;
        }
        
        .backface-hidden {
          backface-visibility: hidden;
        }
        
        @keyframes float1 {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-20px) rotate(180deg); }
        }
        
        @keyframes float2 {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-30px) rotate(-180deg); }
        }
        
        @keyframes float3 {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-15px) rotate(360deg); }
        }
        
        .animate-float-1 {
          animation: float1 6s ease-in-out infinite;
        }
        
        .animate-float-2 {
          animation: float2 8s ease-in-out infinite 1s;
        }
        
        .animate-float-3 {
          animation: float3 5s ease-in-out infinite 2s;
        }
      `}</style>

    </section>
  );
}

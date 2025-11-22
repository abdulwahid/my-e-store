'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { AnimatedHero } from '@/components/storefront/animated-hero';
import { CollectionsSlider } from '@/components/storefront/collections-slider';
import { useCart } from '@/contexts/cart-context';
import { useCartSidebar } from '@/contexts/cart-sidebar-context';
import { ProductCard, Product } from '@/components/product/product-card';
import { QuickViewModal } from '@/components/product/quick-view-modal';
import Link from 'next/link';
import { CheckCircle, ShoppingCart } from 'lucide-react';

// Register GSAP plugins
if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

export default function HomePage() {
  const router = useRouter();
  const { addItem } = useCart();
  const { openSidebar } = useCartSidebar();
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [showQuickView, setShowQuickView] = useState(false);
  const categoriesRef = useRef<HTMLDivElement>(null);
  const productsRef = useRef<HTMLDivElement>(null);
  const vendorsRef = useRef<HTMLDivElement>(null);

  const handleQuickView = (product: Product) => {
    setQuickViewProduct(product);
    setShowQuickView(true);
  };

  const handleCloseQuickView = () => {
    setShowQuickView(false);
    setQuickViewProduct(null);
  };

  useEffect(() => {
    if (typeof window === 'undefined') return;

    // Add a small delay to ensure DOM is fully hydrated
    const timer = setTimeout(() => {
      const ctx = gsap.context(() => {
      // Professional minimal animations - just fade in on scroll
      gsap.fromTo(categoriesRef.current?.children || [], 
        { opacity: 0 },
        {
          opacity: 1,
          duration: 0.4,
          stagger: 0.05,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: categoriesRef.current,
            start: 'top 90%',
          },
        }
      );

      // Products section - minimal fade in
      gsap.fromTo(productsRef.current?.children || [], 
        { opacity: 0 },
        {
          opacity: 1,
          duration: 0.3,
          stagger: 0.03,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: productsRef.current,
            start: 'top 90%',
          },
        }
      );

      // Vendors section - subtle fade in
      gsap.fromTo(vendorsRef.current?.children || [], 
        { opacity: 0 },
        {
          opacity: 1,
          duration: 0.3,
          stagger: 0.05,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: vendorsRef.current,
            start: 'top 90%',
          },
        }
      );

      // Subtle parallax effects
      gsap.to('.parallax-element', {
        yPercent: -5,
        ease: 'none',
        scrollTrigger: {
          trigger: '.parallax-container',
          start: 'top bottom',
          end: 'bottom top',
          scrub: 2,
        },
      });

      });

      return () => ctx.revert();
    }, 100); // Small delay to ensure hydration is complete

    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100">
      {/* Enhanced Animated Hero */}
      <AnimatedHero />

      {/* Collections Slider */}
      <CollectionsSlider />


      {/* Visual Category Showcase */}
      <section className="py-20 bg-white relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-slate-50 to-white"></div>
        <div className="absolute top-0 right-0 w-96 h-96 bg-violet-100/50 rounded-full blur-3xl -translate-y-48 translate-x-48"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-cyan-100/50 rounded-full blur-3xl translate-y-48 -translate-x-48"></div>
        <div className="container mx-auto px-4 max-w-7xl relative z-10">
          <div className="text-center mb-16">
            <Badge variant="outline" className="mb-6 text-lg py-2 px-6">Explore Collections</Badge>
            <h2 className="text-4xl md:text-5xl font-bold text-slate-900 mb-6">
              Discover Our
              <span className="bg-gradient-to-r from-violet-600 to-cyan-500 bg-clip-text text-transparent"> Premium Collections</span>
            </h2>
            <p className="text-xl text-slate-600 max-w-2xl mx-auto mb-6">
              Discover premium products across diverse categories, each carefully curated for excellence
            </p>
            <Link href="/products">
              <Button size="lg" className="bg-gradient-to-r from-violet-600 to-cyan-500 text-white border-0 hover:shadow-lg">
                Explore All Products →
              </Button>
            </Link>
          </div>
          
          <div ref={categoriesRef} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              { 
                name: 'Electronics', 
                slug: 'electronics',
                icon: '🔌', 
                desc: 'Latest gadgets, smart devices, and cutting-edge technology',
                color: 'from-blue-500 to-cyan-400',
                count: '2.5K+ Items'
              },
              { 
                name: 'Fashion', 
                slug: 'fashion',
                icon: '👗', 
                desc: 'Premium clothing, accessories, and luxury fashion',
                color: 'from-pink-500 to-rose-400',
                count: '5.8K+ Items'
              },
              { 
                name: 'Home & Garden', 
                slug: 'home-garden',
                icon: '🏡', 
                desc: 'Beautiful furniture, decor, and home essentials',
                color: 'from-green-500 to-emerald-400',
                count: '3.2K+ Items'
              },
              { 
                name: 'Sports', 
                slug: 'sports',
                icon: '⚡', 
                desc: 'Professional equipment and active lifestyle gear',
                color: 'from-orange-500 to-yellow-400',
                count: '1.9K+ Items'
              },
            ].map((category, i) => (
              <Link key={i} href={`/products?category=${category.name}`}>
                <Card className="group relative overflow-hidden border-0 shadow-xl hover:shadow-2xl transition-all duration-500 cursor-pointer transform hover:-translate-y-2">
                  <div className={`absolute inset-0 bg-gradient-to-br ${category.color} opacity-90`}></div>
                  <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors duration-300"></div>
                  
                  <CardContent className="relative z-10 p-8 h-64 flex flex-col justify-between text-white">
      <div>
                      <div className="text-5xl mb-4 group-hover:scale-110 transition-transform duration-300">
                        {category.icon}
                      </div>
                      <h3 className="text-xl font-bold mb-3 group-hover:text-cyan-200 transition-colors">
                        {category.name}
                      </h3>
                      <p className="text-white/90 text-sm leading-relaxed">
                        {category.desc}
                      </p>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-white/80">{category.count}</span>
                      <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center group-hover:bg-white/30 transition-colors">
                        →
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Top Rated Products from Different Vendors */}
      <section className="py-20 bg-gradient-to-br from-slate-50 to-white">
        <div className="container mx-auto px-4 max-w-7xl">
          <div className="text-center mb-16">
            <Badge variant="outline" className="mb-6 text-lg py-2 px-6">Top Rated</Badge>
            <h2 className="text-4xl md:text-5xl font-bold text-slate-900 mb-6">
              Excellence From
              <span className="bg-gradient-to-r from-violet-600 to-cyan-500 bg-clip-text text-transparent"> Every Vendor</span>
            </h2>
            <p className="text-xl text-slate-600 max-w-2xl mx-auto">
              Handpicked premium products with outstanding ratings from our most trusted vendors
            </p>
            <div className="mt-6">
              <Link href="/products?sort=rating">
                <Button variant="outline" size="lg" className="text-lg px-8 py-3">
                  View All Top Rated →
                </Button>
              </Link>
            </div>
          </div>
          
          <div ref={productsRef} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              { 
                id: 1,
                name: 'Premium Wireless Headphones', 
                vendor: 'AudioTech Pro',
                price: 'PKR 29,900', 
                originalPrice: 'PKR 39,900', 
                rating: 4.9,
                reviews: 1247,
                image: '🎧',
                badge: 'Editor\'s Choice',
                badgeColor: 'bg-purple-500',
                category: 'electronics'
              },
              { 
                id: 2,
                name: 'Designer Leather Jacket', 
                vendor: 'Luxury Fashion',
                price: 'PKR 59,900', 
                originalPrice: 'PKR 89,900', 
                rating: 4.8,
                reviews: 892,
                image: '🧥',
                badge: 'Best Seller',
                badgeColor: 'bg-green-500',
                category: 'fashion'
              },
              { 
                id: 3,
                name: 'Smart Fitness Watch', 
                vendor: 'TechFit Solutions',
                price: 'PKR 24,900', 
                originalPrice: 'PKR 34,900', 
                rating: 4.9,
                reviews: 2156,
                image: '⌚',
                badge: 'Top Rated',
                badgeColor: 'bg-blue-500',
                category: 'electronics'
              },
              { 
                id: 4,
                name: 'Artisan Coffee Maker', 
                vendor: 'Kitchen Classics',
                price: 'PKR 18,900', 
                originalPrice: 'PKR 26,900', 
                rating: 4.7,
                reviews: 634,
                image: '☕',
                badge: 'Premium',
                badgeColor: 'bg-amber-500',
                category: 'home-living'
              },
              { 
                id: 5,
                name: 'Organic Skincare Set', 
                vendor: 'Natural Beauty Co',
                price: 'PKR 12,900', 
                originalPrice: 'PKR 19,900', 
                rating: 4.9,
                reviews: 1543,
                image: '🧴',
                badge: 'Trending',
                badgeColor: 'bg-pink-500',
                category: 'fashion'
              },
              { 
                id: 6,
                name: 'Professional Camera Lens', 
                vendor: 'PhotoPro Gear',
                price: 'PKR 89,900', 
                originalPrice: 'PKR 129,900', 
                rating: 4.8,
                reviews: 456,
                image: '📷',
                badge: 'Professional',
                badgeColor: 'bg-indigo-500',
                category: 'electronics'
              },
            ].map((product, i) => (
              <ProductCard
                key={i}
                product={{
                  id: product.id,
                  name: product.name,
                  price: product.price,
                  originalPrice: product.originalPrice,
                  image: product.image,
                  vendor: product.vendor,
                  category: product.category,
                  rating: product.rating,
                  reviews: product.reviews,
                  badge: product.badge,
                  inStock: true,
                  featured: true
                }}
                onQuickView={handleQuickView}
                showVendor={true}
              />
            ))}
          </div>
          
          <div className="text-center mt-12">
            <Link href="/products">
              <Button size="lg" variant="outline" className="text-lg px-8 py-4 rounded-full">
                View All Products
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Vendor Spotlight */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4 max-w-7xl">
          <div className="text-center mb-16">
            <Badge variant="outline" className="mb-6 text-lg py-2 px-6">Vendor Spotlight</Badge>
            <h2 className="text-4xl md:text-5xl font-bold text-slate-900 mb-6">
              Meet Our
              <span className="bg-gradient-to-r from-violet-600 to-cyan-500 bg-clip-text text-transparent"> Elite Partners</span>
            </h2>
            <p className="text-xl text-slate-600 max-w-2xl mx-auto mb-6">
              Exceptional vendors delivering world-class products and unmatched service quality
            </p>
            {/* Vendor browsing removed - customers shop by products, not vendors */}
          </div>
          
          <div ref={vendorsRef} className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { 
                name: 'TechNova Electronics',
                specialty: 'Premium Tech & Gadgets',
                rating: 4.9,
                products: 2847,
                years: 8,
                badge: 'Platinum Vendor',
                description: 'Leading provider of cutting-edge electronics and innovative tech solutions with industry-leading warranty support.',
                color: 'from-blue-600 to-cyan-500'
              },
              { 
                name: 'Luxe Fashion House',
                specialty: 'Designer Fashion & Accessories',
                rating: 4.8,
                products: 1234,
                years: 12,
                badge: 'Design Excellence',
                description: 'Curated luxury fashion from emerging and established designers worldwide, featuring exclusive collections.',
                color: 'from-pink-600 to-rose-500'
              },
              { 
                name: 'Artisan Home Studio',
                specialty: 'Handcrafted Home Decor',
                rating: 4.9,
                products: 892,
                years: 6,
                badge: 'Craftsman\'s Choice',
                description: 'Unique, handcrafted home decor pieces that blend traditional craftsmanship with contemporary design.',
                color: 'from-green-600 to-emerald-500'
              },
            ].map((vendor, i) => {
              // Map vendor names to slugs
              const vendorSlug = vendor.name.toLowerCase()
                .replace('technova electronics', 'technova-electronics')
                .replace('luxe fashion house', 'luxe-fashion')
                .replace('artisan home studio', 'artisan-home');
                
              return (
                <Card key={i} className="group relative overflow-hidden border-0 shadow-xl hover:shadow-2xl transition-all duration-500 cursor-pointer">
                  <div className={`absolute inset-0 bg-gradient-to-br ${vendor.color} opacity-5 group-hover:opacity-10 transition-opacity duration-300`}></div>
                  
                  <CardContent className="relative p-8">
                    {/* Vendor Header */}
                    <div className="flex items-start gap-4 mb-6">
                      <div className={`w-16 h-16 bg-gradient-to-br ${vendor.color} rounded-2xl flex items-center justify-center text-white text-2xl font-bold shadow-lg`}>
                        {vendor.name.charAt(0)}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h3 className="font-bold text-xl text-slate-900">{vendor.name}</h3>
                          <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                        </div>
                        <p className="text-slate-600 font-medium">{vendor.specialty}</p>
                        <Badge className={`mt-2 bg-gradient-to-r ${vendor.color} text-white border-0`}>
                          {vendor.badge}
                        </Badge>
                      </div>
                    </div>
                    
                    {/* Description */}
                    <p className="text-slate-600 mb-6 leading-relaxed">
                      {vendor.description}
                    </p>
                    
                    {/* Stats Grid */}
                    <div className="grid grid-cols-3 gap-4 mb-6">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-slate-900">{vendor.rating}★</div>
                        <div className="text-sm text-slate-600">Rating</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-slate-900">{vendor.products.toLocaleString()}</div>
                        <div className="text-sm text-slate-600">Products</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-slate-900">{vendor.years}Y</div>
                        <div className="text-sm text-slate-600">Experience</div>
                      </div>
                    </div>
                    
                    {/* Visit Store Button */}
                    {/* Vendor profile pages removed - customers shop by products */}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Newsletter CTA */}
      <section className="py-20 bg-gradient-to-br from-emerald-800 via-teal-700 to-cyan-800 text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-black/20"></div>
        <div className="absolute top-0 left-0 w-96 h-96 bg-white/10 rounded-full blur-3xl -translate-x-48 -translate-y-48"></div>
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-cyan-400/20 rounded-full blur-3xl translate-x-48 translate-y-48"></div>
        
        <div className="relative z-10 container mx-auto px-4 max-w-4xl text-center">
          <h2 className="text-4xl md:text-5xl font-bold mb-6">
            Stay Ahead of Trends
          </h2>
          <p className="text-xl text-white/90 mb-8 max-w-2xl mx-auto">
            Get exclusive access to new arrivals, special offers, and insider updates from Bazario's premium vendor network
          </p>
          <div className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto">
            <Input 
              placeholder="Enter your email" 
              className="bg-white/10 border-white/30 text-white placeholder:text-white/70 backdrop-blur-sm"
            />
            <Button className="bg-white text-violet-600 hover:bg-slate-100 font-semibold">
              Subscribe
            </Button>
          </div>
      </div>
      </section>

      {/* Quick View Modal */}
      <QuickViewModal
        product={quickViewProduct}
        isOpen={showQuickView}
        onClose={handleCloseQuickView}
      />
    </div>
  );
}

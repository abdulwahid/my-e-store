import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
// import { ArrowRightIcon, SparklesIcon, ShoppingBagIcon, UsersIcon } from '@heroicons/react/24/outline';

export function Hero() {
  return (
    <div className="relative overflow-hidden gradient-bg text-white">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-20">
        <svg className="absolute inset-0 h-full w-full" fill="none" viewBox="0 0 400 400" aria-hidden="true">
          <defs>
            <pattern id="85737c0e-0916-41d7-917f-596dc7edfa27" x="0" y="0" width="20" height="20" patternUnits="userSpaceOnUse">
              <rect x="0" y="0" width="4" height="4" className="text-white" fill="currentColor" />
            </pattern>
          </defs>
          <rect width="400" height="400" fill="url(#85737c0e-0916-41d7-917f-596dc7edfa27)" />
        </svg>
      </div>
      
      <div className="container relative py-24 lg:py-32">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div className="max-w-2xl">
            {/* Badge */}
            <Badge variant="secondary" className="mb-6 bg-white/10 text-white border-white/20 hover:bg-white/20">
              ⭐ Trusted by 10,000+ customers
            </Badge>
            
            {/* Heading */}
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold mb-6 leading-tight">
              Discover
              <span className="text-gradient block">Amazing Products</span>
              from Trusted Vendors
            </h1>
            
            {/* Description */}
            <p className="text-xl md:text-2xl mb-8 text-white/80 leading-relaxed">
              Shop from thousands of products across multiple categories. Find the best deals from verified vendors worldwide.
            </p>
            
            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 mb-12">
              <Link href="/products">
                <Button size="lg" className="w-full sm:w-auto bg-white text-primary hover:bg-white/90 font-semibold">
                  🛍️ Start Shopping →
                </Button>
              </Link>
              <Link href="/vendors">
                <Button size="lg" variant="outline" className="w-full sm:w-auto border-white/30 text-white hover:bg-white/10">
                  👥 Browse Vendors
                </Button>
              </Link>
            </div>
            
            {/* Stats */}
            <div className="grid grid-cols-3 gap-6 text-center sm:text-left">
              <div>
                <div className="text-2xl font-bold">10K+</div>
                <div className="text-white/60 text-sm">Products</div>
              </div>
              <div>
                <div className="text-2xl font-bold">500+</div>
                <div className="text-white/60 text-sm">Vendors</div>
              </div>
              <div>
                <div className="text-2xl font-bold">50K+</div>
                <div className="text-white/60 text-sm">Happy Customers</div>
              </div>
            </div>
          </div>
          
          {/* Hero Image/Illustration */}
          <div className="relative lg:block hidden">
            <div className="relative h-96 w-full">
              <div className="absolute inset-0 rounded-3xl glass-effect rotate-6 transform"></div>
              <div className="absolute inset-4 rounded-2xl bg-white/20 backdrop-blur-sm"></div>
              <div className="absolute inset-8 rounded-xl bg-gradient-to-br from-white/30 to-white/10 backdrop-blur-md flex items-center justify-center">
                <div className="text-center">
                  <div className="text-6xl mb-4">🛍️</div>
                  <p className="text-white/90 font-medium">Your Shopping Destination</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Floating Elements */}
      <div className="absolute top-20 right-20 w-20 h-20 bg-white/10 rounded-full blur-xl"></div>
      <div className="absolute bottom-32 left-20 w-32 h-32 bg-white/5 rounded-full blur-2xl"></div>
    </div>
  );
}

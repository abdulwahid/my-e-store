import Link from 'next/link';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
// import { StarIcon, CheckBadgeIcon } from '@heroicons/react/24/solid';

const vendors = [
  {
    id: '1',
    name: 'Tech Store',
    slug: 'tech-store',
    logoUrl: 'https://images.unsplash.com/photo-1611224923853-80b023f02d71?w=200&h=200&fit=crop',
    coverUrl: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=600&h=300&fit=crop',
    description: 'Your one-stop shop for the latest technology and gadgets.',
    productCount: 150,
    rating: 4.8,
  },
  {
    id: '2',
    name: 'Fashion Hub',
    slug: 'fashion-hub',
    logoUrl: 'https://images.unsplash.com/photo-1603400521630-9f2de124b33b?w=200&h=200&fit=crop',
    coverUrl: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=600&h=300&fit=crop',
    description: 'Trendy fashion for every style and occasion.',
    productCount: 280,
    rating: 4.6,
  },
  {
    id: '3',
    name: 'Home Essentials',
    slug: 'home-essentials',
    logoUrl: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=200&h=200&fit=crop',
    coverUrl: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=600&h=300&fit=crop',
    description: 'Everything you need to make your house a home.',
    productCount: 95,
    rating: 4.9,
  },
];

export function FeaturedVendors() {
  return (
    <section className="py-16 bg-muted/30">
      <div className="container">
        <div className="flex items-center justify-between mb-12">
          <div>
            <Badge variant="secondary" className="mb-4">Vendors</Badge>
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-2">
              Featured Vendors
            </h2>
            <p className="text-lg text-muted-foreground">
              Discover our trusted seller community with verified quality
            </p>
          </div>
          <Button variant="outline" asChild className="hidden md:flex">
            <Link href="/vendors">
              View All Vendors
            </Link>
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {vendors.map((vendor) => (
            <Card key={vendor.id} className="group card-hover overflow-hidden border-0 shadow-sm bg-white">
              <Link href={`/vendors/${vendor.slug}`}>
                {/* Cover Image */}
                <div className="relative h-32 overflow-hidden">
                  <img
                    src={vendor.coverUrl}
                    alt={vendor.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
                </div>
              </Link>
              
              {/* Vendor Info */}
              <CardContent className="p-6 space-y-4">
                <div className="flex items-start gap-4">
                  {/* Logo */}
                  <div className="relative flex-shrink-0">
                    <Avatar className="h-16 w-16 border-4 border-white shadow-lg -mt-8">
                      <AvatarImage src={vendor.logoUrl} alt={vendor.name} />
                      <AvatarFallback className="bg-primary text-primary-foreground text-lg font-bold">
                        {vendor.name.charAt(0)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-green-500 rounded-full flex items-center justify-center text-white text-xs">✓</div>
                  </div>
                  
                  {/* Details */}
                  <div className="flex-1 min-w-0 pt-2">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="text-lg font-semibold text-foreground group-hover:text-primary transition-colors">
                        {vendor.name}
                      </h3>
                      <Badge variant="secondary" className="text-xs">
                        Verified
                      </Badge>
                    </div>
                    
                    {/* Rating */}
                    <div className="flex items-center gap-1 mb-2">
                      <span className="text-yellow-400">⭐⭐⭐⭐⭐</span>
                      <span className="text-sm font-medium">{vendor.rating}</span>
                      <span className="text-xs text-muted-foreground">(120 reviews)</span>
                    </div>
                  </div>
                </div>
                
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {vendor.description}
                </p>
                
                <div className="flex items-center justify-between pt-2">
                  <span className="text-sm text-muted-foreground">
                    {vendor.productCount.toLocaleString()} products
                  </span>
                  <Button size="sm" asChild>
                    <Link href={`/vendors/${vendor.slug}`}>
                      Visit Store
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
        
        <div className="text-center mt-12 md:hidden">
          <Button variant="outline" asChild>
            <Link href="/vendors">
              View All Vendors
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}

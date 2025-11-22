'use client';

import Link from 'next/link';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
// import { HeartIcon, StarIcon, ShoppingCartIcon } from '@heroicons/react/24/outline';
// import { HeartIcon as HeartSolidIcon } from '@heroicons/react/24/solid';

const products = [
  {
    id: '1',
    title: 'iPhone 15 Pro',
    slug: 'iphone-15-pro',
    price: 450000,
    compareAtPrice: 500000,
    currency: 'PKR',
    image: 'https://images.unsplash.com/photo-1574944985070-8f3ebc6b79d2?w=400&h=400&fit=crop',
    vendor: {
      name: 'Tech Store',
      slug: 'tech-store',
    },
    status: 'PUBLISHED',
  },
  {
    id: '2',
    title: 'MacBook Pro 14"',
    slug: 'macbook-pro-14',
    price: 650000,
    compareAtPrice: 700000,
    currency: 'PKR',
    image: 'https://images.unsplash.com/photo-1541807084-5c52b6b3adef?w=400&h=400&fit=crop',
    vendor: {
      name: 'Tech Store',
      slug: 'tech-store',
    },
    status: 'PUBLISHED',
  },
  // Add more sample products...
];

function formatPrice(price: number, currency: string) {
  return new Intl.NumberFormat('en-PK', {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 0,
  }).format(price);
}

export function FeaturedProducts() {
  return (
    <section className="py-16">
      <div className="container">
        <div className="flex items-center justify-between mb-12">
          <div>
            <Badge variant="secondary" className="mb-4">Featured</Badge>
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-2">
              Featured Products
            </h2>
            <p className="text-lg text-muted-foreground">
              Discover our handpicked selection of amazing products from trusted vendors
            </p>
          </div>
          <Button variant="outline" asChild className="hidden md:flex">
            <Link href="/products">
              View All Products
            </Link>
          </Button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {products.map((product) => (
            <Card key={product.id} className="group card-hover overflow-hidden border-0 shadow-sm bg-white">
              <div className="relative">
                <Link href={`/products/${product.slug}`}>
                  <div className="aspect-square overflow-hidden">
                    <img
                      src={product.image}
                      alt={product.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                </Link>
                
                {/* Floating Actions */}
                <div className="absolute top-3 right-3 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <Button size="sm" variant="secondary" className="w-10 h-10 p-0 rounded-full bg-white/90 hover:bg-white">
                    ❤️
                  </Button>
                </div>
                
                {/* Sale Badge */}
                {product.compareAtPrice && product.compareAtPrice > product.price && (
                  <Badge className="absolute top-3 left-3 bg-red-500 hover:bg-red-600">
                    Sale
                  </Badge>
                )}
              </div>
              
              <CardContent className="p-4 space-y-3">
                <div>
                  <Link 
                    href={`/vendors/${product.vendor.slug}`}
                    className="text-xs text-muted-foreground hover:text-primary transition-colors"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {product.vendor.name}
                  </Link>
                  <Link href={`/products/${product.slug}`}>
                    <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors leading-tight">
                      {product.title}
                    </h3>
                  </Link>
                </div>
                
                {/* Rating */}
                <div className="flex items-center gap-1">
                  <span className="text-yellow-400">⭐⭐⭐⭐⭐</span>
                  <span className="text-xs text-muted-foreground ml-1">(24)</span>
                </div>
                
                {/* Price */}
                <div className="flex items-center gap-2">
                  <span className="text-lg font-bold text-foreground">
                    {formatPrice(product.price, product.currency)}
                  </span>
                  {product.compareAtPrice && product.compareAtPrice > product.price && (
                    <span className="text-sm text-muted-foreground line-through">
                      {formatPrice(product.compareAtPrice, product.currency)}
                    </span>
                  )}
                </div>
                
                {/* Add to Cart Button */}
                <Button className="w-full" size="sm">
                  🛒 Add to Cart
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
        
        <div className="text-center mt-12 md:hidden">
          <Button variant="outline" asChild>
            <Link href="/products">
              View All Products
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}

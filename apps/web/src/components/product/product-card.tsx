'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useCart } from '@/contexts/cart-context';
import { useCartSidebar } from '@/contexts/cart-sidebar-context';
import { parsePrice } from '@/lib/price-utils';
import { Heart, Star } from 'lucide-react';

export interface Product {
  id: number | string;
  name: string;
  price: string | number;
  originalPrice?: string | number | null;
  image: string;
  vendor: string;
  category: string;
  rating?: number;
  reviews?: number;
  badge?: string;
  inStock?: boolean;
  featured?: boolean;
  description?: string;
}

interface ProductCardProps {
  product: Product;
  onQuickView?: (product: Product) => void;
  showVendor?: boolean;
  className?: string;
}

export function ProductCard({ 
  product, 
  onQuickView, 
  showVendor = true, 
  className = "" 
}: ProductCardProps) {
  const [isLiked, setIsLiked] = useState(false);
  const { addItem } = useCart();
  const { openSidebar } = useCartSidebar();

  const getDiscountPercentage = () => {
    if (!product.originalPrice) return null;
    const current = typeof product.price === 'number' ? product.price : parsePrice(product.price);
    const original = typeof product.originalPrice === 'number' ? product.originalPrice : parsePrice(product.originalPrice);
    return Math.round((1 - current / original) * 100);
  };

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    addItem({
      productId: product.id.toString(),
      name: product.name,
      price: typeof product.price === 'number' ? product.price : parsePrice(product.price),
      originalPrice: product.originalPrice 
        ? (typeof product.originalPrice === 'number' ? product.originalPrice : parsePrice(product.originalPrice))
        : (typeof product.price === 'number' ? product.price : parsePrice(product.price)),
      image: product.image,
      vendorId: product.category.toLowerCase(),
      vendorName: product.vendor,
      category: product.category,
      badge: product.badge
    });
    
    openSidebar();
  };

  const handleQuickView = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onQuickView?.(product);
  };

  const handleLike = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsLiked(!isLiked);
  };

  return (
    <Link href={`/products/${product.id}`}>
      <Card className={`product-card group relative overflow-hidden border-0 shadow-lg hover:shadow-xl transition-all duration-300 cursor-pointer ${className}`}>
        <CardContent className="p-0">
          {/* Product Image */}
          <div className="relative h-48 bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center overflow-hidden">
            {product.image.startsWith('http') || product.image.startsWith('/') ? (
              <Image
                src={product.image}
                alt={product.name}
                fill
                className="object-cover group-hover:scale-110 transition-transform duration-500"
              />
            ) : (
              <div className="text-6xl group-hover:scale-110 transition-transform duration-500">
                {product.image}
              </div>
            )}
            
            {/* Badge */}
            {product.badge && (
              <Badge className="absolute top-4 left-4 bg-purple-600 text-white border-0">
                {product.badge}
              </Badge>
            )}
            
            {/* Quick Actions */}
            <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
              <Button 
                size="sm" 
                variant="secondary" 
                className={`rounded-full w-10 h-10 p-0 bg-white/90 hover:bg-white shadow-lg ${isLiked ? 'text-red-500' : ''}`}
                onClick={handleLike}
              >
                <Heart className={`w-4 h-4 ${isLiked ? 'fill-current' : ''}`} />
              </Button>
            </div>
            
            {/* Stock Status */}
            {product.inStock === false && (
              <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                <Badge variant="destructive" className="text-white">
                  Out of Stock
                </Badge>
              </div>
            )}
            
            {/* Quick View Overlay */}
            {product.inStock !== false && (
              <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                <Button 
                  className="bg-white text-gray-900 hover:bg-gray-100"
                  onClick={handleQuickView}
                >
                  Quick View
                </Button>
              </div>
            )}
          </div>
          
          {/* Product Info */}
          <div className="p-4 space-y-3">
            {/* Vendor Name */}
            {showVendor && (
              <p className="text-sm text-blue-600 font-medium">{product.vendor}</p>
            )}
            
            {/* Product Name */}
            <h3 className="font-bold text-lg group-hover:text-blue-600 transition-colors line-clamp-2">
              {product.name}
            </h3>
            
            {/* Rating */}
            {product.rating && (
              <div className="flex items-center gap-2">
                <div className="flex items-center">
                  <Star className="w-4 h-4 text-yellow-400 fill-current" />
                  <span className="font-semibold ml-1 text-sm">{product.rating}</span>
                </div>
                {product.reviews && (
                  <span className="text-xs text-gray-500">({product.reviews.toLocaleString()} reviews)</span>
                )}
              </div>
            )}
            
            {/* Price */}
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xl font-bold text-gray-900">
                PKR {typeof product.price === 'number' ? product.price.toLocaleString() : product.price}
              </span>
              {product.originalPrice && (
                <>
                  <span className="text-sm text-gray-500 line-through">
                    PKR {typeof product.originalPrice === 'number' ? product.originalPrice.toLocaleString() : product.originalPrice}
                  </span>
                  {getDiscountPercentage() && (
                    <Badge variant="secondary" className="bg-green-100 text-green-800 text-xs">
                      {getDiscountPercentage()}% OFF
                    </Badge>
                  )}
                </>
              )}
            </div>
            
            {/* Add to Cart */}
            <Button 
              onClick={handleAddToCart}
              disabled={product.inStock === false}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white border-0"
            >
              {product.inStock === false ? 'Out of Stock' : 'Add to Cart'}
            </Button>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}

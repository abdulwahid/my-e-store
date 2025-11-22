'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useCart } from '@/contexts/cart-context';
import { useCartSidebar } from '@/contexts/cart-sidebar-context';
import { parsePrice } from '@/lib/price-utils';
import { Star, Plus, Minus, Heart, ExternalLink, ZoomIn, ZoomOut, Maximize2 } from 'lucide-react';
import { Product } from './product-card';

interface QuickViewModalProps {
  product: Product | null;
  isOpen: boolean;
  onClose: () => void;
}

export function QuickViewModal({ product, isOpen, onClose }: QuickViewModalProps) {
  const [quantity, setQuantity] = useState(1);
  const [isLiked, setIsLiked] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const { addItem } = useCart();
  const { openSidebar } = useCartSidebar();

  if (!product) return null;

  const getDiscountPercentage = () => {
    if (!product.originalPrice) return null;
    const current = parsePrice(product.price);
    const original = parsePrice(product.originalPrice);
    return Math.round((1 - current / original) * 100);
  };

  const handleAddToCart = () => {
    // Add items based on selected quantity
    for (let i = 0; i < quantity; i++) {
      addItem({
        productId: product.id.toString(),
        name: product.name,
        price: parsePrice(product.price),
        originalPrice: parsePrice(product.originalPrice || product.price),
        image: product.image,
        vendorId: product.category.toLowerCase(),
        vendorName: product.vendor,
        category: product.category,
        badge: product.badge
      });
    }
    
    onClose();
    openSidebar();
  };

  const handleQuantityChange = (delta: number) => {
    setQuantity(Math.max(1, quantity + delta));
  };

  const handleZoomIn = () => {
    setZoom(Math.min(3, zoom + 0.25));
  };

  const handleZoomOut = () => {
    setZoom(Math.max(1, zoom - 0.25));
  };

  const handleResetZoom = () => {
    setZoom(1);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            <span>Quick View</span>
            <Link href={`/products/${product.id}`}>
              <Button variant="ghost" size="sm" className="text-blue-600 hover:text-blue-700">
                <ExternalLink className="w-4 h-4 mr-2" />
                View Details
              </Button>
            </Link>
          </DialogTitle>
        </DialogHeader>
        
        <div className="grid md:grid-cols-2 gap-8">
          {/* Product Image with Zoom */}
          <div className="relative space-y-4">
            <div className="relative aspect-square bg-gradient-to-br from-slate-100 to-slate-200 rounded-xl flex items-center justify-center overflow-hidden shadow-lg group">
              <div 
                className="w-full h-full transition-transform duration-300 ease-out cursor-zoom-in"
                style={{ 
                  transform: `scale(${zoom})`,
                  transformOrigin: 'center center'
                }}
                onClick={() => zoom === 1 ? setZoom(2) : setZoom(1)}
              >
                {product.image.startsWith('http') || product.image.startsWith('/') ? (
                  <Image
                    src={product.image}
                    alt={product.name}
                    fill
                    className="object-cover rounded-xl"
                  />
                ) : (
                  <div className="flex items-center justify-center h-full text-8xl">
                    {product.image}
                  </div>
                )}
              </div>
              
              {/* Badge */}
              {product.badge && (
                <Badge className="absolute top-4 left-4 bg-purple-600 text-white shadow-md">
                  {product.badge}
                </Badge>
              )}
              
              {/* Like Button */}
              <Button 
                size="sm" 
                variant="secondary" 
                className={`absolute top-4 right-4 rounded-full w-10 h-10 p-0 bg-white/90 hover:bg-white shadow-lg transition-all ${isLiked ? 'text-red-500 scale-110' : ''}`}
                onClick={() => setIsLiked(!isLiked)}
              >
                <Heart className={`w-4 h-4 ${isLiked ? 'fill-current' : ''}`} />
              </Button>

              {/* Zoom hint overlay */}
              <div className="absolute inset-0 flex items-center justify-center bg-black/0 group-hover:bg-black/10 transition-all pointer-events-none">
                <div className="bg-white/90 rounded-full p-3 opacity-0 group-hover:opacity-100 transition-opacity shadow-lg">
                  {zoom === 1 ? <ZoomIn className="w-6 h-6 text-gray-700" /> : <ZoomOut className="w-6 h-6 text-gray-700" />}
                </div>
              </div>
            </div>

            {/* Zoom Controls */}
            <div className="flex items-center justify-center gap-2 bg-white rounded-lg p-2 shadow-md border border-gray-200">
              <Button
                variant="outline"
                size="sm"
                onClick={handleZoomOut}
                disabled={zoom <= 1}
                className="hover:bg-gray-100"
                title="Zoom Out"
              >
                <ZoomOut className="h-4 w-4" />
              </Button>
              <div className="flex items-center gap-2 px-3">
                <span className="text-sm font-medium text-gray-700 min-w-[60px] text-center">
                  {Math.round(zoom * 100)}%
                </span>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={handleZoomIn}
                disabled={zoom >= 3}
                className="hover:bg-gray-100"
                title="Zoom In"
              >
                <ZoomIn className="h-4 w-4" />
              </Button>
              <div className="h-6 w-px bg-gray-300 mx-1"></div>
              <Button
                variant="outline"
                size="sm"
                onClick={handleResetZoom}
                disabled={zoom === 1}
                className="hover:bg-gray-100"
                title="Reset Zoom"
              >
                <Maximize2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
          
          {/* Product Details */}
          <div className="space-y-5">
            {/* Vendor Badge */}
            <div className="flex items-center gap-2">
              <Badge className="bg-blue-50 text-blue-700 hover:bg-blue-100 px-3 py-1.5 text-xs font-semibold">
                {product.vendor}
              </Badge>
              {product.featured && (
                <Badge className="bg-gradient-to-r from-yellow-400 to-orange-400 text-white px-3 py-1.5 text-xs font-semibold">
                  ⭐ Featured
                </Badge>
              )}
            </div>
            
            {/* Product Name */}
            <h2 className="text-3xl font-bold text-gray-900 leading-tight">{product.name}</h2>
            
            {/* Rating & Reviews */}
            {product.rating && (
              <div className="flex items-center gap-3 pb-3 border-b border-gray-200">
                <div className="flex items-center gap-1 bg-gradient-to-r from-yellow-50 to-orange-50 px-3 py-1.5 rounded-lg">
                  <Star className="w-5 h-5 text-yellow-500 fill-current" />
                  <span className="font-bold text-gray-900">{product.rating}</span>
                </div>
                {product.reviews && (
                  <span className="text-sm text-gray-600">
                    <span className="font-semibold">{product.reviews.toLocaleString()}</span> reviews
                  </span>
                )}
              </div>
            )}
            
            {/* Price Section */}
            <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-5 border border-blue-100">
              <div className="flex items-center gap-3 flex-wrap">
                <span className="text-4xl font-bold text-gray-900">{product.price}</span>
                {product.originalPrice && (
                  <>
                    <span className="text-xl text-gray-500 line-through">{product.originalPrice}</span>
                    {getDiscountPercentage() && (
                      <Badge className="bg-gradient-to-r from-green-500 to-emerald-500 text-white px-3 py-1.5 text-sm font-bold shadow-md">
                        Save {getDiscountPercentage()}%
                      </Badge>
                    )}
                  </>
                )}
              </div>
            </div>
            
            {/* Description */}
            {product.description && (
              <div className="bg-gray-50 rounded-lg p-4">
                <h4 className="font-semibold text-gray-900 mb-2 text-sm uppercase tracking-wide">Description</h4>
                <p className="text-gray-700 text-sm leading-relaxed">{product.description}</p>
              </div>
            )}
            
            {/* Product Info Grid */}
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-white border border-gray-200 rounded-lg p-3">
                <span className="text-xs text-gray-500 uppercase tracking-wide block mb-1">Category</span>
                <span className="text-sm font-semibold text-gray-900">{product.category}</span>
              </div>
              
              <div className="bg-white border border-gray-200 rounded-lg p-3">
                <span className="text-xs text-gray-500 uppercase tracking-wide block mb-1">Availability</span>
                {product.inStock !== false ? (
                  <Badge className="bg-green-100 text-green-800 hover:bg-green-100 mt-1">
                    ✓ In Stock
                  </Badge>
                ) : (
                  <Badge variant="destructive" className="mt-1">
                    Out of Stock
                  </Badge>
                )}
              </div>
            </div>
            
            {/* Quantity & Add to Cart */}
            {product.inStock !== false && (
              <div className="space-y-4 pt-3">
                {/* Quantity */}
                <div className="flex items-center gap-4">
                  <span className="font-semibold text-gray-900">Quantity:</span>
                  <div className="flex items-center border-2 border-gray-300 rounded-lg hover:border-blue-500 transition-colors">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleQuantityChange(-1)}
                      disabled={quantity <= 1}
                      className="h-11 w-11 hover:bg-gray-100"
                    >
                      <Minus className="h-4 w-4" />
                    </Button>
                    <span className="px-5 py-2 min-w-[70px] text-center font-bold text-lg">{quantity}</span>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleQuantityChange(1)}
                      className="h-11 w-11 hover:bg-gray-100"
                    >
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                
                {/* Action Buttons */}
                <div className="flex flex-col gap-3 pt-2">
                  <Button 
                    onClick={handleAddToCart}
                    className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white py-4 text-base font-semibold shadow-lg hover:shadow-xl transition-all"
                    size="lg"
                  >
                    🛒 Add to Cart ({quantity} {quantity === 1 ? 'item' : 'items'})
                  </Button>
                  <Link href={`/products/${product.id}`} className="w-full">
                    <Button 
                      variant="outline" 
                      className="w-full py-4 text-base font-semibold border-2 hover:bg-gray-50"
                      size="lg"
                    >
                      <ExternalLink className="h-4 w-4 mr-2" />
                      View Full Details
                    </Button>
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

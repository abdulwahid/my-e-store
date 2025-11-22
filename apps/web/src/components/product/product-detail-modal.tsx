'use client';

import { useState, useRef, useEffect } from 'react';
import { X, Star, Heart, Share2, ShoppingCart, Minus, Plus, Truck, Shield, RotateCcw, ChevronLeft, ChevronRight, ZoomIn, ZoomOut } from 'lucide-react';
import { Button } from '@my-store/ui';
import { Badge } from '@my-store/ui';
import * as Dialog from '@radix-ui/react-dialog';
import { useCart } from '@/contexts/cart-context';
import { parsePrice } from '@/lib/price-utils';

export interface Product {
  id: number;
  name: string;
  price: string;
  originalPrice: string;
  rating: number;
  reviews: number;
  image: string;
  category: string;
  badge?: string;
  vendorId?: string;
  vendorName?: string;
}

interface ProductDetailModalProps {
  product: Product | null;
  isOpen: boolean;
  onClose: () => void;
}

export function ProductDetailModal({ product, isOpen, onClose }: ProductDetailModalProps) {
  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState(0);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [isZoomed, setIsZoomed] = useState(false);
  const [zoomPosition, setZoomPosition] = useState({ x: 0, y: 0 });
  const imageRef = useRef<HTMLDivElement>(null);
  const { addItem } = useCart();

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;
      
      switch (e.key) {
        case 'ArrowLeft':
          e.preventDefault();
          handlePrevImage();
          break;
        case 'ArrowRight':
          e.preventDefault();
          handleNextImage();
          break;
        case 'Escape':
          if (isZoomed) {
            e.stopPropagation();
            setIsZoomed(false);
          }
          break;
        case ' ':
        case 'Enter':
          if (e.target === document.body || e.target === imageRef.current) {
            e.preventDefault();
            toggleZoom();
          }
          break;
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
      return () => document.removeEventListener('keydown', handleKeyDown);
    }
  }, [isOpen, isZoomed]);

  if (!product) return null;

  const priceNum = parsePrice(product.price);
  const originalPriceNum = parsePrice(product.originalPrice);
  const discount = Math.round((1 - priceNum / originalPriceNum) * 100);

  // Enhanced product images with variety
  const productImages = [
    product.image, // Main product
    '🎨', // Different angle/style
    '📦', // Packaging view
    '🔍', // Detail view
    '💎', // Premium view
    '🌟', // Special feature
  ];

  // Navigation handlers
  const handlePrevImage = () => {
    setSelectedImage((prev) => (prev === 0 ? productImages.length - 1 : prev - 1));
    setIsZoomed(false);
  };

  const handleNextImage = () => {
    setSelectedImage((prev) => (prev === productImages.length - 1 ? 0 : prev + 1));
    setIsZoomed(false);
  };

  // Zoom handlers
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isZoomed || !imageRef.current) return;
    
    const rect = imageRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    
    setZoomPosition({ x: Math.min(100, Math.max(0, x)), y: Math.min(100, Math.max(0, y)) });
  };

  const toggleZoom = () => {
    setIsZoomed(!isZoomed);
    if (!isZoomed) {
      setZoomPosition({ x: 50, y: 50 });
    }
  };

  const handleAddToCart = () => {
    for (let i = 0; i < quantity; i++) {
      addItem({
        productId: product.id.toString(),
        name: product.name,
        price: priceNum,
        originalPrice: originalPriceNum,
        image: product.image,
        vendorId: product.vendorId || 'unknown',
        vendorName: product.vendorName || 'Unknown Vendor',
        category: product.category,
        badge: product.badge,
      });
    }
    setQuantity(1);
  };

  const features = [
    { icon: Truck, text: 'Free shipping on orders over $50' },
    { icon: RotateCcw, text: '30-day return policy' },
    { icon: Shield, text: '2-year warranty included' },
  ];

  return (
    <Dialog.Root open={isOpen} onOpenChange={onClose}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/50 z-50" />
        <Dialog.Content className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-full max-w-4xl max-h-[90vh] bg-white rounded-lg shadow-xl z-50 overflow-y-auto">
          <div className="relative">
            {/* Close Button */}
            <Dialog.Close asChild>
              <button className="absolute top-4 right-4 z-10 p-2 bg-white rounded-full shadow-lg hover:bg-gray-50 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </Dialog.Close>

            <div className="grid md:grid-cols-2 gap-8 p-6">
              {/* Enhanced Images Section with Slider & Zoom */}
              <div className="space-y-4">
                {/* Main Image with Slider Navigation */}
                <div className="relative aspect-square bg-gray-100 rounded-lg overflow-hidden group">
                  <div 
                    ref={imageRef}
                    className={`absolute inset-0 flex items-center justify-center cursor-${isZoomed ? 'zoom-out' : 'zoom-in'} transition-transform duration-300 ${
                      isZoomed ? 'scale-150' : 'scale-100'
                    }`}
                    onClick={toggleZoom}
                    onMouseMove={handleMouseMove}
                    style={isZoomed ? {
                      transformOrigin: `${zoomPosition.x}% ${zoomPosition.y}%`
                    } : {}}
                  >
                    <div className={`transition-all duration-300 ${isZoomed ? 'text-9xl' : 'text-8xl'}`}>
                      {productImages[selectedImage]}
                    </div>
                  </div>

                  {/* Image Counter */}
                  <div className="absolute top-4 left-4 bg-black/60 text-white px-3 py-1 rounded-full text-sm font-medium">
                    {selectedImage + 1} / {productImages.length}
                  </div>

                  {/* Zoom Toggle Button */}
                  <button
                    onClick={toggleZoom}
                    className="absolute top-4 right-4 bg-white/90 hover:bg-white p-2 rounded-full shadow-lg transition-all duration-200 hover:scale-110"
                  >
                    {isZoomed ? (
                      <ZoomOut className="w-5 h-5 text-gray-700" />
                    ) : (
                      <ZoomIn className="w-5 h-5 text-gray-700" />
                    )}
                  </button>

                  {/* Product Badges */}
                  {product.badge && (
                    <Badge className="absolute bottom-4 left-4 bg-emerald-500 text-white">
                      {product.badge}
                    </Badge>
                  )}
                  {discount > 0 && (
                    <Badge className="absolute bottom-4 right-4 bg-red-500 text-white">
                      -{discount}%
                    </Badge>
                  )}

                  {/* Left/Right Navigation Arrows */}
                  <button
                    onClick={handlePrevImage}
                    className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-white/90 hover:bg-white p-3 rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-all duration-300 hover:scale-110"
                  >
                    <ChevronLeft className="w-6 h-6 text-gray-700" />
                  </button>
                  <button
                    onClick={handleNextImage}
                    className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-white/90 hover:bg-white p-3 rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-all duration-300 hover:scale-110"
                  >
                    <ChevronRight className="w-6 h-6 text-gray-700" />
                  </button>

                  {/* Zoom Indicator */}
                  {isZoomed && (
                    <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 bg-black/70 text-white px-4 py-2 rounded-full text-sm font-medium">
                      🔍 Zoomed - Click to zoom out
                    </div>
                  )}

                  
                </div>

                {/* Enhanced Thumbnail Images */}
                <div className="flex gap-2 overflow-x-auto pb-2">
                  {productImages.map((img, index) => (
                    <button
                      key={index}
                      onClick={() => {
                        setSelectedImage(index);
                        setIsZoomed(false);
                      }}
                      className={`flex-shrink-0 w-16 h-16 bg-gray-100 rounded-lg overflow-hidden border-2 transition-all duration-200 hover:scale-105 ${
                        selectedImage === index 
                          ? 'border-emerald-500 ring-2 ring-emerald-200' 
                          : 'border-transparent hover:border-gray-300'
                      }`}
                    >
                      <div className="w-full h-full flex items-center justify-center">
                        <div className="text-lg">{img}</div>
                      </div>
                    </button>
                  ))}
                </div>

                {/* Image Navigation Dots */}
                <div className="flex justify-center gap-2">
                  {productImages.map((_, index) => (
                    <button
                      key={index}
                      onClick={() => {
                        setSelectedImage(index);
                        setIsZoomed(false);
                      }}
                      className={`w-2 h-2 rounded-full transition-all duration-200 ${
                        selectedImage === index
                          ? 'bg-emerald-500 w-6'
                          : 'bg-gray-300 hover:bg-gray-400'
                      }`}
                    />
                  ))}
                </div>
              </div>

              {/* Product Info Section */}
              <div className="space-y-6">
                {/* Header */}
                <div>
                  <div className="flex items-center gap-2 text-sm text-gray-600 mb-2">
                    <span>{product.vendorName || 'Unknown Vendor'}</span>
                    <span>•</span>
                    <span className="capitalize">{product.category}</span>
                  </div>
                  <h1 className="text-2xl font-bold text-gray-900 mb-4">{product.name}</h1>
                  
                  {/* Rating */}
                  <div className="flex items-center gap-4 mb-4">
                    <div className="flex items-center gap-1">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`w-5 h-5 ${
                            i < Math.floor(product.rating) 
                              ? 'text-yellow-400 fill-current' 
                              : 'text-gray-300'
                          }`}
                        />
                      ))}
                      <span className="font-semibold ml-2">{product.rating}</span>
                    </div>
                    <span className="text-gray-600">({product.reviews.toLocaleString()} reviews)</span>
                  </div>

                  {/* Price */}
                  <div className="flex items-center gap-3 mb-6">
                    <span className="text-3xl font-bold text-gray-900">{product.price}</span>
                    <span className="text-xl text-gray-500 line-through">{product.originalPrice}</span>
                    <Badge className="bg-green-100 text-green-800">
                      Save {discount}%
                    </Badge>
                  </div>
                </div>

                {/* Description */}
                <div className="space-y-4">
                  <h3 className="font-semibold text-gray-900">Product Description</h3>
                  <p className="text-gray-600 leading-relaxed">
                    Experience premium quality with this exceptional product. Crafted with attention to detail 
                    and designed for modern lifestyles. Features advanced technology and superior materials 
                    for lasting performance and satisfaction.
                  </p>
                </div>

                {/* Features */}
                <div className="space-y-3">
                  {features.map((feature, index) => (
                    <div key={index} className="flex items-center gap-3 text-sm text-gray-600">
                      <feature.icon className="w-4 h-4 text-emerald-600" />
                      <span>{feature.text}</span>
                    </div>
                  ))}
                </div>

                {/* Quantity & Actions */}
                <div className="space-y-4">
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-gray-900">Quantity:</span>
                      <div className="flex items-center border border-gray-300 rounded-lg">
                        <button
                          onClick={() => setQuantity(Math.max(1, quantity - 1))}
                          className="p-2 hover:bg-gray-50 rounded-l-lg"
                        >
                          <Minus className="w-4 h-4" />
                        </button>
                        <span className="px-4 py-2 font-medium">{quantity}</span>
                        <button
                          onClick={() => setQuantity(quantity + 1)}
                          className="p-2 hover:bg-gray-50 rounded-r-lg"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    <div className="text-sm text-gray-600">
                      <span className="text-emerald-600 font-medium">In Stock</span> - Only 5 left!
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-3">
                    <Button
                      onClick={handleAddToCart}
                      className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white h-12"
                    >
                      <ShoppingCart className="w-5 h-5 mr-2" />
                      Add to Cart
                    </Button>
                    <Button
                      onClick={() => setIsWishlisted(!isWishlisted)}
                      className={`px-4 h-12 ${isWishlisted ? 'text-red-600 border-red-600' : ''}`}
                    >
                      <Heart className={`w-5 h-5 ${isWishlisted ? 'fill-current' : ''}`} />
                    </Button>
                    <Button className="px-4 h-12">
                      <Share2 className="w-5 h-5" />
                    </Button>
                  </div>

                  {/* Buy Now Button */}
                  <Button
                    className="w-full h-12 border-emerald-600 text-emerald-600 hover:bg-emerald-50"
                  >
                    Buy Now
                  </Button>
                </div>

                {/* Product Specs */}
                <div className="border-t pt-6 space-y-3">
                  <h3 className="font-semibold text-gray-900">Specifications</h3>
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Brand:</span>
                      <span className="font-medium">{product.vendorName}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Category:</span>
                      <span className="font-medium capitalize">{product.category}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">SKU:</span>
                      <span className="font-medium">PRD-{product.id}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Availability:</span>
                      <span className="font-medium text-emerald-600">In Stock</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}



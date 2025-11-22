'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useCart } from '@/contexts/cart-context';
import { useCartSidebar } from '@/contexts/cart-sidebar-context';
import { parsePrice } from '@/lib/price-utils';
import { 
  ReviewList,
  ReviewStats,
  ReviewModal
} from '@/components/reviews';
import { 
  Star, 
  ShoppingCart, 
  Truck, 
  Shield, 
  ArrowLeft,
  Plus,
  Minus,
  Check,
  X,
  ZoomIn,
  ZoomOut,
  Maximize2,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';

// Dummy customer reviews
const generateDummyReviews = (productName: string, category: string) => [
  {
    id: 1,
    name: 'Sarah Ahmed',
    rating: 5,
    date: '2024-09-08',
    comment: `Amazing ${productName}! The quality exceeded my expectations. Perfect fit and great value for money. Highly recommend to anyone looking for ${category.toLowerCase()} items.`,
    verified: true,
    helpful: 42
  },
  {
    id: 2,
    name: 'Ali Hassan',
    rating: 4,
    date: '2024-09-05',
    comment: `Good product overall. The ${productName} looks exactly like in the pictures. Fast shipping and well packaged. Would buy from this vendor again.`,
    verified: true,
    helpful: 28
  },
  {
    id: 3,
    name: 'Fatima Khan',
    rating: 5,
    date: '2024-09-03',
    comment: `Excellent quality! This ${productName} is exactly what I was looking for. Great material and finishing. The vendor was very responsive to my questions.`,
    verified: true,
    helpful: 35
  },
  {
    id: 4,
    name: 'Muhammad Malik',
    rating: 4,
    date: '2024-09-01',
    comment: `Very satisfied with my purchase. The ${productName} arrived quickly and was well-packaged. Good quality for the price point.`,
    verified: true,
    helpful: 19
  },
  {
    id: 5,
    name: 'Aisha Siddique',
    rating: 5,
    date: '2024-08-28',
    comment: `Love it! The ${productName} is even better than I expected. Great customer service from the vendor. Will definitely order again.`,
    verified: true,
    helpful: 31
  },
  {
    id: 6,
    name: 'Omar Rashid',
    rating: 3,
    date: '2024-08-25',
    comment: `Decent product. The ${productName} is okay but could be better. Shipping was a bit slow but the item arrived in good condition.`,
    verified: true,
    helpful: 8
  },
  {
    id: 7,
    name: 'Zainab Sheikh',
    rating: 5,
    date: '2024-08-22',
    comment: `Perfect! Exactly what I ordered. The ${productName} is high quality and looks great. Fast delivery and excellent packaging.`,
    verified: true,
    helpful: 26
  },
  {
    id: 8,
    name: 'Hassan Iqbal',
    rating: 4,
    date: '2024-08-20',
    comment: `Good value for money. The ${productName} meets my expectations. Would recommend to others looking for ${category.toLowerCase()} products.`,
    verified: true,
    helpful: 15
  }
];

interface Review {
  id: number;
  name: string;
  rating: number;
  date: string;
  comment: string;
  verified: boolean;
  helpful: number;
}

interface Product {
  id: string;
  name: string;
  price: number;
  originalPrice?: number;
  images: string[];
  mainImage?: string;
  vendor: string;
  vendorId: string;
  vendorRating?: number;
  category: string;
  categorySlug?: string;
  rating: number;
  reviews: Review[] | number;
  totalSold: number;
  inStock: boolean;
  stockCount: number;
  description: string;
  features?: string[];
  specifications: Record<string, any>;
  brand?: string;
  tags?: string[];
  badge?: string;
  badgeColor?: string;
    shipping: {
      freeShipping: boolean;
      freeShippingThreshold?: number;
      estimatedDays: string;
      express: string;
      trackingProvided?: boolean;
      shippingCost?: number;
    };
    returns: {
      policy: string;
      warranty: string;
      returnConditions?: string[];
      freeReturnShipping?: boolean;
      restockingFee?: number;
      warrantyTerms?: string[];
    };
}

interface ProductPageClientProps {
  product: Product;
  reviewMode?: boolean;
  orderDetails?: {
    orderNumber?: string;
    email?: string;
    phone?: string;
  };
}

export function ProductPageClient({ product, reviewMode = false, orderDetails }: ProductPageClientProps) {
  const searchParams = useSearchParams();
  const shouldOpenReviewForm = searchParams?.get('review') === 'true' || reviewMode;
  
  const [selectedImage, setSelectedImage] = useState(0);
  const [activeTab, setActiveTab] = useState(shouldOpenReviewForm ? 'reviews' : 'description');
  const [quantity, setQuantity] = useState(1);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [zoom, setZoom] = useState(1);
  const { addItem } = useCart();
  const { openSidebar } = useCartSidebar();

  const getDiscountPercentage = () => {
    if (!product.originalPrice) return 0;
    return Math.round((1 - product.price / product.originalPrice) * 100);
  };

  const handleAddToCart = () => {
    // Add to cart with the specified quantity
    for (let i = 0; i < quantity; i++) {
      addItem({
        productId: product.id,
        name: product.name,
        price: product.price,
        originalPrice: product.originalPrice || product.price,
        image: product.images[0] || product.mainImage || '/api/placeholder/300/300',
        vendorId: product.vendorId,
        vendorName: product.vendor,
        category: product.category,
        badge: product.badge || ''
      });
    }
    openSidebar();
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

  // Ensure we have images to display
  const displayImages = product.images?.length > 0 ? product.images : [product.mainImage || '/api/placeholder/300/300'];

  const handlePrevImage = useCallback(() => {
    setSelectedImage((prev) => (prev === 0 ? displayImages.length - 1 : prev - 1));
  }, [displayImages.length]);

  const handleNextImage = useCallback(() => {
    setSelectedImage((prev) => (prev === displayImages.length - 1 ? 0 : prev + 1));
  }, [displayImages.length]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (displayImages.length <= 1) return;
      
      switch (event.key) {
        case 'ArrowLeft':
          event.preventDefault();
          handlePrevImage();
          break;
        case 'ArrowRight':
          event.preventDefault();
          handleNextImage();
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [displayImages.length, handlePrevImage, handleNextImage]);
  
  // Handle features - parse from specifications if not provided
  const displayFeatures = product.features || Object.keys(product.specifications).slice(0, 4).map(key => 
    `${key}: ${product.specifications[key]}`
  );
  
  // Use real reviews from product data, fallback to empty array if no reviews
  const productReviews = Array.isArray(product.reviews) ? product.reviews : [];
  
  // Use real reviews only - no dummy reviews for demo
  const displayReviews = productReviews;
    
  // Get review count for display
  const reviewCount = Array.isArray(product.reviews) ? product.reviews.length : (product.reviews || 0);

  return (
    <div className="min-h-screen bg-gray-50 pt-16 lg:pt-20">
      {/* Breadcrumb */}
      <div className="bg-white border-b">
        <div className="container mx-auto px-4 py-4 max-w-7xl">
          <div className="flex items-center gap-2 text-sm text-gray-600 mb-2">
            <Link href="/" className="hover:text-blue-600">Home</Link>
            <span>/</span>
            <Link href="/products" className="hover:text-blue-600">Products</Link>
            <span>/</span>
            <Link href={`/products?category=${product.categorySlug || product.category}`} className="hover:text-blue-600">
              {product.category}
            </Link>
            <span>/</span>
            <span className="text-gray-900 truncate">{product.name}</span>
          </div>
          <Link href="/products" className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700">
            <ArrowLeft className="h-4 w-4" />
            Back to Products
          </Link>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8 max-w-7xl">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Product Images */}
          <div className="space-y-4">
            {/* Main Image with Zoom */}
            <div className="relative bg-gradient-to-br from-slate-100 to-slate-200 rounded-2xl h-[500px] flex items-center justify-center overflow-hidden shadow-xl group">
              <div 
                className="w-full h-full flex items-center justify-center transition-transform duration-300 ease-out cursor-zoom-in"
                style={{ 
                  transform: `scale(${zoom})`,
                  transformOrigin: 'center center'
                }}
                onClick={() => zoom === 1 ? setZoom(2) : setZoom(1)}
              >
                <img 
                  src={displayImages[selectedImage]} 
                  alt={product.name}
                  className="max-w-full max-h-full object-contain"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.style.display = 'none';
                    target.nextElementSibling!.classList.remove('hidden');
                  }}
                />
                <div className="text-9xl hidden">📦</div>
              </div>
              
              {/* Navigation Arrows - Only show when multiple images */}
              {displayImages.length > 1 && (
                <>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handlePrevImage();
                      setZoom(1);
                    }}
                    className="absolute left-4 top-1/2 -translate-y-1/2 w-12 h-12 bg-white/90 hover:bg-white backdrop-blur-sm rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 hover:scale-110 shadow-lg border border-gray-200 z-10"
                    aria-label="Previous image"
                  >
                    <ChevronLeft className="h-6 w-6 text-gray-700" />
                  </button>
                  
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleNextImage();
                      setZoom(1);
                    }}
                    className="absolute right-4 top-1/2 -translate-y-1/2 w-12 h-12 bg-white/90 hover:bg-white backdrop-blur-sm rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 hover:scale-110 shadow-lg border border-gray-200 z-10"
                    aria-label="Next image"
                  >
                    <ChevronRight className="h-6 w-6 text-gray-700" />
                  </button>
                </>
              )}
              
              {/* Image Counter */}
              {displayImages.length > 1 && (
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-black/80 text-white rounded-full px-4 py-2 text-sm font-medium backdrop-blur-sm shadow-lg">
                  {selectedImage + 1} / {displayImages.length}
                </div>
              )}
              
              {/* Zoom hint overlay */}
              <div className="absolute inset-0 flex items-center justify-center bg-black/0 group-hover:bg-black/10 transition-all pointer-events-none">
                <div className="bg-white/90 rounded-full p-3 opacity-0 group-hover:opacity-100 transition-opacity shadow-lg">
                  {zoom === 1 ? <ZoomIn className="w-6 w-6 text-gray-700" /> : <ZoomOut className="w-6 h-6 text-gray-700" />}
                </div>
              </div>
            </div>

            {/* Zoom Controls */}
            <div className="flex items-center justify-center gap-2 bg-white rounded-xl p-3 shadow-md border border-gray-200">
              <Button
                variant="outline"
                size="sm"
                onClick={handleZoomOut}
                disabled={zoom <= 1}
                className="hover:bg-gray-100 font-semibold"
                title="Zoom Out"
              >
                <ZoomOut className="h-4 w-4 mr-1" />
                <span className="hidden sm:inline">Out</span>
              </Button>
              <div className="flex items-center gap-2 px-4">
                <span className="text-sm font-bold text-gray-700 min-w-[70px] text-center">
                  {Math.round(zoom * 100)}%
                </span>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={handleZoomIn}
                disabled={zoom >= 3}
                className="hover:bg-gray-100 font-semibold"
                title="Zoom In"
              >
                <ZoomIn className="h-4 w-4 mr-1" />
                <span className="hidden sm:inline">In</span>
              </Button>
              <div className="h-8 w-px bg-gray-300 mx-1"></div>
              <Button
                variant="outline"
                size="sm"
                onClick={handleResetZoom}
                disabled={zoom === 1}
                className="hover:bg-gray-100 font-semibold"
                title="Reset Zoom"
              >
                <Maximize2 className="h-4 w-4 mr-1" />
                <span className="hidden sm:inline">Reset</span>
              </Button>
            </div>

            {/* Image Thumbnails */}
            {displayImages.length > 1 && (
              <div className="flex gap-3 overflow-x-auto pb-2">
                {displayImages.map((image: string, index: number) => (
                  <button
                    key={index}
                    onClick={() => {
                      setSelectedImage(index);
                      setZoom(1);
                    }}
                    className={`flex-shrink-0 w-20 h-20 bg-gradient-to-br from-slate-100 to-slate-200 rounded-lg flex items-center justify-center transition-all ${
                      selectedImage === index 
                        ? 'ring-4 ring-blue-500 ring-offset-2 scale-110 shadow-lg' 
                        : 'hover:scale-105 hover:shadow-md'
                    }`}
                  >
                    <img 
                      src={image} 
                      alt={`${product.name} ${index + 1}`}
                      className="max-w-full max-h-full object-contain"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.style.display = 'none';
                        target.nextElementSibling!.classList.remove('hidden');
                      }}
                    />
                    <div className="text-2xl hidden">📦</div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div className="space-y-6">
            {/* Vendor Info */}
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-violet-500 to-cyan-500 rounded-full flex items-center justify-center text-white font-bold">
                {product.vendor.charAt(0)}
              </div>
              <div>
                <Link href={`/vendor/${product.vendorId}`} className="text-blue-600 hover:text-blue-700 font-medium">
                  {product.vendor}
                </Link>
                {product.vendorRating && (
                  <div className="flex items-center gap-1">
                    <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                    <span className="text-xs text-gray-600">{product.vendorRating} vendor rating</span>
                  </div>
                )}
              </div>
            </div>

            {/* Product Title */}
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">{product.name}</h1>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-1">
                  <div className="flex">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`h-4 w-4 ${
                          i < Math.floor(product.rating)
                            ? 'fill-yellow-400 text-yellow-400'
                            : 'text-gray-300'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="font-medium">{product.rating}</span>
                  <span className="text-gray-500">({reviewCount.toLocaleString()} reviews)</span>
                </div>
                <span className="text-sm text-gray-500">• {product.totalSold.toLocaleString()} sold</span>
              </div>
            </div>

            {/* Price */}
            <div className="space-y-2">
              <div className="flex items-center gap-4">
                <span className="text-3xl font-bold text-gray-900">PKR {product.price.toLocaleString()}</span>
                {product.originalPrice && product.originalPrice > product.price && (
                  <>
                    <span className="text-xl text-gray-500 line-through">PKR {product.originalPrice.toLocaleString()}</span>
                    <Badge variant="secondary" className="bg-green-100 text-green-800">
                      {getDiscountPercentage()}% OFF
                    </Badge>
                  </>
                )}
              </div>
              <div className="text-sm text-gray-600">
                Inclusive of all taxes • Free shipping
              </div>
            </div>

            {/* Stock Status */}
            <div className="flex items-center gap-2">
              {product.inStock ? (
                <>
                  <Check className="h-4 w-4 text-green-600" />
                  <span className="text-green-600 font-medium">In Stock</span>
                  <span className="text-gray-500">({product.stockCount} available)</span>
                </>
              ) : (
                <>
                  <X className="h-4 w-4 text-red-600" />
                  <span className="text-red-600 font-medium">Out of Stock</span>
                </>
              )}
            </div>

            {/* Quantity & Add to Cart */}
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <span className="font-medium">Quantity:</span>
                <div className="flex items-center border rounded-lg">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="px-3"
                  >
                    <Minus className="h-4 w-4" />
                  </Button>
                  <span className="px-4 py-2 border-x">{quantity}</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setQuantity(Math.min(product.stockCount, quantity + 1))}
                    className="px-3"
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              <div className="flex gap-3">
                <Button
                  onClick={handleAddToCart}
                  disabled={!product.inStock}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-3"
                >
                  <ShoppingCart className="h-4 w-4 mr-2" />
                  Add to Cart
                </Button>
                <Button variant="outline" className="px-6 py-3">
                  Buy Now
                </Button>
              </div>
            </div>

            {/* Shipping & Returns */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-center gap-3 p-3 bg-green-50 rounded-lg">
                <Truck className="h-5 w-5 text-green-600" />
                <div>
                  <div className="font-medium text-green-900">
                    {product.shipping.freeShipping 
                      ? `Free Delivery${product.shipping.freeShippingThreshold ? ` (over PKR ${product.shipping.freeShippingThreshold.toLocaleString()})` : ''}`
                      : `Delivery: PKR ${product.shipping.shippingCost?.toLocaleString() || 'Contact vendor'}`
                    }
                  </div>
                  <div className="text-sm text-green-700">{product.shipping.estimatedDays} business days</div>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 bg-blue-50 rounded-lg">
                <Shield className="h-5 w-5 text-blue-600" />
                <div>
                  <div className="font-medium text-blue-900">{product.returns.policy}</div>
                  <div className="text-sm text-blue-700">{product.returns.warranty}</div>
                </div>
              </div>
            </div>

            {/* Key Features */}
            {displayFeatures.length > 0 && (
              <div>
                <h3 className="font-semibold text-gray-900 mb-3">Key Features</h3>
                <ul className="space-y-2">
                  {displayFeatures.slice(0, 4).map((feature: string, index: number) => (
                    <li key={index} className="flex items-center gap-2">
                      <Check className="h-4 w-4 text-green-600 flex-shrink-0" />
                      <span className="text-gray-700">{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>

        {/* Product Details Tabs */}
        <div className="mt-16">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="description">Description</TabsTrigger>
              <TabsTrigger value="specifications">Specifications</TabsTrigger>
              <TabsTrigger value="reviews">Reviews ({reviewCount})</TabsTrigger>
              <TabsTrigger value="shipping">Shipping & Returns</TabsTrigger>
            </TabsList>

            <TabsContent value="description" className="mt-6">
              <Card>
                <CardContent className="p-6">
                  <h3 className="text-xl font-semibold mb-4">Product Description</h3>
                  <p className="text-gray-700 mb-6">{product.description}</p>
                  
                  {displayFeatures.length > 0 && (
                    <>
                      <h4 className="font-semibold mb-3">All Features</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        {displayFeatures.map((feature: string, index: number) => (
                          <div key={index} className="flex items-center gap-2">
                            <Check className="h-4 w-4 text-green-600 flex-shrink-0" />
                            <span className="text-gray-700">{feature}</span>
                          </div>
                        ))}
                      </div>
                    </>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="specifications" className="mt-6">
              <Card>
                <CardContent className="p-6">
                  <h3 className="text-xl font-semibold mb-4">Technical Specifications</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {Object.entries(product.specifications).map(([key, value]) => (
                      <div key={key} className="flex justify-between py-2 border-b border-gray-100">
                        <span className="font-medium text-gray-700">{key}:</span>
                        <span className="text-gray-900">{value as string}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="reviews" className="mt-6">
              <div className="space-y-6">
                {/* Review statistics - average rating & distribution */}
                <ReviewStats productId={product.id} />
                
                {/* List of all reviews with filters & sorting (includes write button) */}
                <ReviewList 
                  productId={product.id}
                  orderDetails={orderDetails}
                />
              </div>
            </TabsContent>

            <TabsContent value="shipping" className="mt-6">
              <Card>
                <CardContent className="p-6">
                  <h3 className="text-xl font-semibold mb-4">Shipping & Returns</h3>
                  
                  <div className="space-y-6">
                    <div>
                      <h4 className="font-semibold mb-2 flex items-center gap-2">
                        <Truck className="h-4 w-4" />
                        Shipping Information
                      </h4>
                        <ul className="space-y-1 text-gray-700">
                         {product.shipping.freeShipping && (
                           <li>
                             • Free shipping
                             {product.shipping.freeShippingThreshold 
                               ? ` on orders over PKR ${product.shipping.freeShippingThreshold.toLocaleString()}` 
                               : ''
                             }
                           </li>
                         )}
                         {!product.shipping.freeShipping && product.shipping.shippingCost && (
                           <li>• Shipping cost: PKR {product.shipping.shippingCost.toLocaleString()}</li>
                         )}
                          <li>• Standard delivery: {product.shipping.estimatedDays} business days</li>
                          <li>• {product.shipping.express}</li>
                         {product.shipping.trackingProvided && (
                           <li>• Tracking information provided</li>
                         )}
                        </ul>
                    </div>
                    
                    <div>
                      <h4 className="font-semibold mb-2 flex items-center gap-2">
                        <Shield className="h-4 w-4" />
                        Returns & Warranty
                      </h4>
                      <ul className="space-y-1 text-gray-700">
                        <li>• {product.returns.policy}</li>
                        <li>• {product.returns.warranty}</li>
                         {product.returns.returnConditions?.map((condition, index) => (
                           <li key={index}>• {condition}</li>
                         ))}
                         {product.returns.freeReturnShipping && (
                           <li>• Free return shipping for defective items</li>
                         )}
                         {product.returns.restockingFee && product.returns.restockingFee > 0 && (
                           <li>• Restocking fee: {product.returns.restockingFee}%</li>
                         )}
                         {product.returns.warrantyTerms?.map((term, index) => (
                           <li key={index}>• {term}</li>
                         ))}
                      </ul>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>

      {/* Review Modal */}
      <ReviewModal 
        productId={product.id}
        productName={product.name}
        productImage={product.images?.[0]?.url}
        orderDetails={orderDetails}
      />
    </div>
  );
}

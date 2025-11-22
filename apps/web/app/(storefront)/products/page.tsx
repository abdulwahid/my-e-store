'use client';

import { useState, useEffect, useMemo } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { MultiSelect } from '@/components/ui/multi-select';
import { useCart } from '@/contexts/cart-context';
import { useCartSidebar } from '@/contexts/cart-sidebar-context';
import { useSearch } from '@/contexts/search-context';
import { parsePrice } from '@/lib/price-utils';
import { ProductCard, Product } from '@/components/product/product-card';
import { QuickViewModal } from '@/components/product/quick-view-modal';
import { 
  Grid3X3, 
  List, 
  Filter, 
  Search,
  Star,
  Heart,
  ShoppingCart,
  ArrowLeft,
  CheckCircle
} from 'lucide-react';

// Products will be fetched from API

// Categories and vendors will be populated from API

// Price ranges
const priceRanges = [
  { label: 'Under PKR 5,000', min: 0, max: 5000 },
  { label: 'PKR 5,000 - 15,000', min: 5000, max: 15000 },
  { label: 'PKR 15,000 - 50,000', min: 15000, max: 50000 },
  { label: 'Over PKR 50,000', min: 50000, max: Infinity }
];
const priceRangeOptions = priceRanges.map(range => ({ value: range.label, label: range.label }));

// Sort options
const sortOptions = [
  { label: 'Featured', value: 'featured' },
  { label: 'Price: Low to High', value: 'price-asc' },
  { label: 'Price: High to Low', value: 'price-desc' },
  { label: 'Customer Rating', value: 'rating' },
  { label: 'Newest First', value: 'newest' },
  { label: 'Best Selling', value: 'bestselling' }
];

export default function ProductsPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { addItem } = useCart();
  const { openSidebar } = useCartSidebar();
  const { searchQuery, setSearchQuery } = useSearch();
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [sortBy, setSortBy] = useState('featured');
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedPriceRanges, setSelectedPriceRanges] = useState<string[]>([]);
  const [showFilters, setShowFilters] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [showQuickView, setShowQuickView] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalProducts, setTotalProducts] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [availableCategories, setAvailableCategories] = useState<{value: string, label: string}[]>([]);

  const handleQuickView = (product: Product) => {
    setQuickViewProduct(product);
    setShowQuickView(true);
  };

  const handleCloseQuickView = () => {
    setShowQuickView(false);
    setQuickViewProduct(null);
  };

  // Fetch products from API
  const fetchProducts = async (append = false) => {
    try {
      setLoading(true);
      
      const params = new URLSearchParams({
        page: currentPage.toString(),
        limit: '12',
      });

      // Backend expects 'q' for search query
      if (searchQuery) params.append('q', searchQuery);
      
      // Send category filter
      if (selectedCategories.length > 0) {
        selectedCategories.forEach(cat => params.append('category', cat));
      }

      // Send price range filters
      if (selectedPriceRanges.length > 0) {
        const prices = selectedPriceRanges.map(rangeName => {
          const range = priceRanges.find(r => r.label === rangeName);
          return range;
        }).filter(Boolean);

        if (prices.length > 0) {
          const minPrices = prices.map(p => p!.min).filter(p => p > 0);
          const maxPrices = prices.map(p => p!.max).filter(p => p < Infinity);
          
          if (minPrices.length > 0) {
            params.append('minPrice', Math.min(...minPrices).toString());
          }
          if (maxPrices.length > 0) {
            params.append('maxPrice', Math.max(...maxPrices).toString());
          }
        }
      }

      const response = await fetch(`/api/products?${params}`);
      const data = await response.json();

      if (data.success) {
        const newProducts = data.data || [];
        if (append) {
          setProducts(prev => [...prev, ...newProducts]);
        } else {
          setProducts(newProducts);
        }
        setTotalProducts(data.pagination?.total || 0);
        setHasMore(newProducts.length === 12); // If we got less than 12, no more products
      }
    } catch (error) {
      console.error('Failed to fetch products:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadMoreProducts = () => {
    setCurrentPage(prev => prev + 1);
  };

  // Load categories from API
  const loadCategories = async () => {
    try {
      const response = await fetch('/api/categories');
      const data = await response.json();
      if (data.success) {
        setAvailableCategories(data.data);
      }
    } catch (error) {
      console.error('Failed to fetch categories:', error);
    }
  };


  // Load initial data on mount
  useEffect(() => {
    loadCategories();
  }, []);

  // Fetch products on mount and when filters change
  useEffect(() => {
    if (currentPage === 1) {
      fetchProducts(false);
    } else {
      fetchProducts(true); // Append when loading more pages
    }
  }, [currentPage]);

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
    fetchProducts(false);
  }, [searchQuery, selectedCategories, selectedPriceRanges]);

  // Handle URL parameters for filtering
  useEffect(() => {
    const category = searchParams.get('category');
    const priceRange = searchParams.get('priceRange');

    if (category && availableCategories.some(cat => cat.value === category)) {
      setSelectedCategories([category]);
    }
    if (priceRange && priceRanges.find(r => r.label === priceRange)) {
      setSelectedPriceRanges([priceRange]);
    }
  }, [searchParams, availableCategories]);

  const getDiscountPercentage = (price: string, originalPrice: string) => {
    const current = parseInt(price.replace('PKR ', '').replace(',', ''));
    const original = parseInt(originalPrice.replace('PKR ', '').replace(',', ''));
    return Math.round((1 - current / original) * 100);
  };

  // Apply sorting to products (server-side filtering already applied)
  const sortedAndFilteredProducts = useMemo(() => {
    const productsToSort = [...products];
    
    switch (sortBy) {
      case 'price-asc':
        return productsToSort.sort((a, b) => {
          const priceA = typeof a.price === 'number' ? a.price : parsePrice(String(a.price));
          const priceB = typeof b.price === 'number' ? b.price : parsePrice(String(b.price));
          return priceA - priceB;
        });
      
      case 'price-desc':
        return productsToSort.sort((a, b) => {
          const priceA = typeof a.price === 'number' ? a.price : parsePrice(String(a.price));
          const priceB = typeof b.price === 'number' ? b.price : parsePrice(String(b.price));
          return priceB - priceA;
        });
      
      case 'rating':
        return productsToSort.sort((a, b) => (b.rating || 0) - (a.rating || 0));
      
      case 'newest':
        // Assuming newer products come first from API, reverse for oldest first
        return productsToSort; // API already returns newest first
      
      case 'bestselling':
        // Sort by number of reviews as a proxy for bestselling
        return productsToSort.sort((a, b) => (b.reviews || 0) - (a.reviews || 0));
      
      case 'featured':
      default:
        // Featured/default sorting - prioritize featured products
        return productsToSort.sort((a, b) => {
          if (a.featured && !b.featured) return -1;
          if (!a.featured && b.featured) return 1;
          return 0;
        });
    }
  }, [products, sortBy]);

  // Use sortedAndFilteredProducts instead of filteredProducts
  const filteredProducts = sortedAndFilteredProducts;

  // Clear all filters
  const clearAllFilters = () => {
    setSelectedCategories([]);
    setSelectedPriceRanges([]);
    setSearchQuery(''); // Clear search from navbar
  };

  return (
    <div className="min-h-screen bg-gray-50 pt-16 lg:pt-20">
      <div className="flex">
        {/* Desktop Sidebar */}
        <div className="hidden lg:block w-72 bg-white border-r min-h-screen shadow-sm">
          <div className="p-6">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-2">
                <Filter className="h-5 w-5 text-blue-600" />
                <h2 className="text-xl font-bold text-gray-900">Filters</h2>
              </div>
              {(selectedCategories.length > 0 || selectedPriceRanges.length > 0 || searchQuery) && (
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={clearAllFilters} 
                  className="text-blue-600 hover:text-blue-700 hover:bg-blue-50 font-medium"
                >
                  Clear All
                </Button>
              )}
            </div>

            {/* Active Filters Count Badge */}
            {(selectedCategories.length > 0 || selectedPriceRanges.length > 0) && (
              <div className="mb-6 p-3 bg-blue-50 rounded-lg border border-blue-100">
                <p className="text-sm font-medium text-blue-900">
                  <CheckCircle className="inline h-4 w-4 mr-1" />
                  {selectedCategories.length + selectedPriceRanges.length} filter{(selectedCategories.length + selectedPriceRanges.length) !== 1 ? 's' : ''} active
                </p>
              </div>
            )}

            {/* Categories */}
            <div className="mb-6 pb-6 border-b border-gray-200">
              <h3 className="font-semibold text-gray-900 mb-4 text-sm uppercase tracking-wide">Categories</h3>
              <MultiSelect
                options={availableCategories}
                selected={selectedCategories}
                onSelectionChange={setSelectedCategories}
                placeholder="Select categories..."
                searchPlaceholder="Search categories..."
                maxDisplay={1}
              />
              {selectedCategories.length > 0 && (
                <p className="text-xs text-gray-500 mt-2">
                  {selectedCategories.length} categor{selectedCategories.length !== 1 ? 'ies' : 'y'} selected
                </p>
              )}
            </div>

            {/* Price Range */}
            <div className="mb-6 pb-6 border-b border-gray-200">
              <h3 className="font-semibold text-gray-900 mb-4 text-sm uppercase tracking-wide">Price Range</h3>
              <MultiSelect
                options={priceRangeOptions}
                selected={selectedPriceRanges}
                onSelectionChange={setSelectedPriceRanges}
                placeholder="Select price ranges..."
                searchPlaceholder="Search ranges..."
                maxDisplay={1}
              />
              {selectedPriceRanges.length > 0 && (
                <p className="text-xs text-gray-500 mt-2">
                  {selectedPriceRanges.length} range{selectedPriceRanges.length !== 1 ? 's' : ''} selected
                </p>
              )}
            </div>

            {/* Customer Rating */}
            <div className="mb-6 pb-6 border-b border-gray-200">
              <h3 className="font-semibold text-gray-900 mb-4 text-sm uppercase tracking-wide">Customer Rating</h3>
              <div className="space-y-3">
                {[4, 3, 2, 1].map((rating) => (
                  <label key={rating} className="flex items-center space-x-3 cursor-pointer group hover:bg-gray-50 p-2 rounded-lg transition-colors">
                    <input 
                      type="checkbox" 
                      className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-2 focus:ring-blue-500 cursor-pointer" 
                    />
                    <div className="flex items-center">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`h-4 w-4 ${i < rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}`}
                        />
                      ))}
                      <span className="text-sm text-gray-700 ml-2 font-medium group-hover:text-gray-900">& Up</span>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            {/* Availability */}
            <div>
              <h3 className="font-semibold text-gray-900 mb-4 text-sm uppercase tracking-wide">Availability</h3>
              <div className="space-y-3">
                <label className="flex items-center space-x-3 cursor-pointer group hover:bg-gray-50 p-2 rounded-lg transition-colors">
                  <input 
                    type="checkbox" 
                    className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-2 focus:ring-blue-500 cursor-pointer" 
                  />
                  <span className="text-sm text-gray-700 font-medium group-hover:text-gray-900">In Stock</span>
                  <CheckCircle className="h-4 w-4 text-green-500 ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
                </label>
                <label className="flex items-center space-x-3 cursor-pointer group hover:bg-gray-50 p-2 rounded-lg transition-colors">
                  <input 
                    type="checkbox" 
                    className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-2 focus:ring-blue-500 cursor-pointer" 
                  />
                  <span className="text-sm text-gray-700 font-medium group-hover:text-gray-900">On Sale</span>
                  <Badge className="ml-auto bg-red-100 text-red-700 text-xs">Hot</Badge>
                </label>
              </div>
            </div>
          </div>
        </div>

        {/* Mobile Filter Overlay */}
        {showFilters && (
          <div className="lg:hidden fixed inset-0 z-50 bg-white">
            <div className="flex items-center justify-between p-4 border-b shadow-sm bg-white sticky top-0">
              <div className="flex items-center gap-2">
                <Filter className="h-5 w-5 text-blue-600" />
                <h2 className="text-lg font-bold">Filters</h2>
              </div>
              <Button variant="ghost" onClick={() => setShowFilters(false)} className="hover:bg-gray-100">
                <ArrowLeft className="h-5 w-5" />
              </Button>
            </div>
            
            <div className="p-4 overflow-y-auto pb-24 space-y-6">
              {/* Active Filters Count Badge */}
              {(selectedCategories.length > 0 || selectedPriceRanges.length > 0) && (
                <div className="p-3 bg-blue-50 rounded-lg border border-blue-100">
                  <p className="text-sm font-medium text-blue-900">
                    <CheckCircle className="inline h-4 w-4 mr-1" />
                    {selectedCategories.length + selectedPriceRanges.length} filter{(selectedCategories.length + selectedPriceRanges.length) !== 1 ? 's' : ''} active
                  </p>
                </div>
              )}

              {/* Categories */}
              <div className="pb-6 border-b">
                <h3 className="font-semibold text-gray-900 mb-4 text-sm uppercase tracking-wide">Categories</h3>
                <MultiSelect
                  options={availableCategories}
                  selected={selectedCategories}
                  onSelectionChange={setSelectedCategories}
                  placeholder="Select categories..."
                  searchPlaceholder="Search categories..."
                  maxDisplay={1}
                />
                {selectedCategories.length > 0 && (
                  <p className="text-xs text-gray-500 mt-2">
                    {selectedCategories.length} categor{selectedCategories.length !== 1 ? 'ies' : 'y'} selected
                  </p>
                )}
              </div>

              {/* Price Range */}
              <div className="pb-6 border-b">
                <h3 className="font-semibold text-gray-900 mb-4 text-sm uppercase tracking-wide">Price Range</h3>
                <MultiSelect
                  options={priceRangeOptions}
                  selected={selectedPriceRanges}
                  onSelectionChange={setSelectedPriceRanges}
                  placeholder="Select price ranges..."
                  searchPlaceholder="Search ranges..."
                  maxDisplay={1}
                />
                {selectedPriceRanges.length > 0 && (
                  <p className="text-xs text-gray-500 mt-2">
                    {selectedPriceRanges.length} range{selectedPriceRanges.length !== 1 ? 's' : ''} selected
                  </p>
                )}
              </div>
            </div>

            {/* Bottom Action Bar */}
            <div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t shadow-lg">
              <div className="flex gap-3">
                {(selectedCategories.length > 0 || selectedPriceRanges.length > 0 || searchQuery) && (
                  <Button 
                    variant="outline" 
                    onClick={clearAllFilters} 
                    className="flex-1"
                  >
                    Clear All
                  </Button>
                )}
                <Button 
                  onClick={() => setShowFilters(false)} 
                  className="flex-1 bg-blue-600 hover:bg-blue-700"
                >
                  Show {filteredProducts.length} Products
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Main Content */}
        <div className="flex-1">
          <div className="p-4 lg:p-6">
            {/* Page Header */}
            <div className="mb-6">
              <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 mb-2">All Products</h1>
              <p className="text-gray-600">
                Showing {filteredProducts.length} of {products.length} products
                {selectedCategories.length > 0 && ` in ${selectedCategories.map(cat => availableCategories.find(c => c.value === cat)?.label || cat).join(', ')}`}
                {selectedPriceRanges.length > 0 && ` in ${selectedPriceRanges.join(', ')}`}
              </p>
            </div>

            {/* Active Filters */}
            {(selectedCategories.length > 0 || selectedPriceRanges.length > 0 || searchQuery) && (
              <div className="mb-6">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-sm font-medium text-gray-700">Active filters:</span>
                  {selectedCategories.map((category) => (
                    <Badge key={category} variant="secondary" className="bg-blue-100 text-blue-800">
                      {availableCategories.find(c => c.value === category)?.label || category}
                      <button
                        onClick={() => setSelectedCategories(selectedCategories.filter(c => c !== category))}
                        className="ml-1 text-blue-600 hover:text-blue-800"
                      >
                        ×
                      </button>
                    </Badge>
                  ))}
                  {selectedPriceRanges.map((range) => (
                    <Badge key={range} variant="secondary" className="bg-purple-100 text-purple-800">
                      {range}
                      <button
                        onClick={() => setSelectedPriceRanges(selectedPriceRanges.filter(r => r !== range))}
                        className="ml-1 text-purple-600 hover:text-purple-800"
                      >
                        ×
                      </button>
                    </Badge>
                  ))}
                  {searchQuery && (
                    <Badge variant="secondary" className="bg-orange-100 text-orange-800">
                      "{searchQuery}"
                      <button
                        onClick={() => setSearchQuery('')}
                        className="ml-1 text-orange-600 hover:text-orange-800"
                      >
                        ×
                      </button>
                    </Badge>
                  )}
                  <Button variant="ghost" size="sm" onClick={clearAllFilters} className="text-gray-600">
                    Clear All
                  </Button>
                </div>
              </div>
            )}

            {/* Controls */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
              <div className="flex items-center gap-4">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowFilters(true)}
                  className="lg:hidden"
                >
                  <Filter className="h-4 w-4 mr-2" />
                  Filters
                </Button>
                
                <div className="flex items-center gap-2">
                  <Button
                    variant={viewMode === 'grid' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setViewMode('grid')}
                  >
                    <Grid3X3 className="h-4 w-4" />
                  </Button>
                  <Button
                    variant={viewMode === 'list' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setViewMode('list')}
                  >
                    <List className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              {/* Search and Sort */}
              <div className="flex items-center gap-4">
              
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {sortOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Products Grid */}
            {loading ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                <p className="text-gray-600 mt-4">Loading products...</p>
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="text-center py-12">
                <div className="text-gray-400 mb-4">
                  <Search className="h-12 w-12 mx-auto" />
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">No products found</h3>
                <p className="text-gray-600 mb-4">Try adjusting your search or filter criteria</p>
                <Button onClick={clearAllFilters} variant="outline">
                  Clear all filters
                </Button>
              </div>
            ) : (
              <>
                <div className={`grid gap-6 ${viewMode === 'grid' 
                  ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3' 
                  : 'grid-cols-1'
                }`}>
                  {filteredProducts.map((product) => (
                    <ProductCard
                      key={product.id}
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
                        inStock: product.inStock,
                        featured: product.featured
                      }}
                      onQuickView={handleQuickView}
                      showVendor={true}
                    />
                  ))}
                </div>

                {/* Load More Section */}
                {hasMore && filteredProducts.length > 0 && (
                  <div className="mt-16 mb-12">
                    <div className="relative">
                      {/* Decorative gradient divider */}
                      <div className="absolute inset-0 flex items-center" aria-hidden="true">
                        <div className="w-full border-t-2 border-gradient-to-r from-transparent via-gray-300 to-transparent"></div>
                      </div>
                      
                      <div className="relative flex justify-center">
                        <div className="bg-gray-50 px-8 py-6 rounded-2xl shadow-lg border border-gray-200">
                          <div className="text-center space-y-4">
                            <div className="flex items-center justify-center gap-3">
                              <div className="h-1 w-12 bg-gradient-to-r from-blue-400 to-indigo-500 rounded-full"></div>
                              <p className="text-sm font-medium text-gray-600">
                                Showing <span className="text-blue-600 font-bold">{filteredProducts.length}</span> of{' '}
                                <span className="text-blue-600 font-bold">{totalProducts}</span> products
                              </p>
                              <div className="h-1 w-12 bg-gradient-to-r from-indigo-500 to-blue-400 rounded-full"></div>
                            </div>
                            
                            <Button
                              onClick={loadMoreProducts}
                              disabled={loading}
                              size="lg"
                              className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-10 py-6 text-base font-bold shadow-xl hover:shadow-2xl transition-all transform hover:scale-105 rounded-xl"
                            >
                              {loading ? (
                                <div className="flex items-center gap-3">
                                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                                  <span>Loading more products...</span>
                                </div>
                              ) : (
                                <div className="flex items-center gap-2">
                                  <span>Load More Products</span>
                                  <div className="flex items-center gap-1">
                                    <div className="h-1.5 w-1.5 bg-white rounded-full animate-bounce"></div>
                                    <div className="h-1.5 w-1.5 bg-white rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                                    <div className="h-1.5 w-1.5 bg-white rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                                  </div>
                                </div>
                              )}
                            </Button>
                            
                            <p className="text-xs text-gray-500">
                              More amazing products waiting for you! 🎉
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
                
                {/* End of results message */}
                {!hasMore && filteredProducts.length > 0 && (
                  <div className="mt-16 mb-12 text-center">
                    <div className="inline-flex items-center gap-3 bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-200 rounded-2xl px-8 py-4 shadow-md">
                      <div className="flex items-center justify-center w-10 h-10 bg-green-500 rounded-full">
                        <CheckCircle className="h-6 w-6 text-white" />
                      </div>
                      <div className="text-left">
                        <p className="font-bold text-gray-900">You've seen it all!</p>
                        <p className="text-sm text-gray-600">
                          All <span className="font-semibold text-green-600">{totalProducts}</span> products displayed
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Quick View Modal */}
      <QuickViewModal
        product={quickViewProduct}
        isOpen={showQuickView}
        onClose={handleCloseQuickView}
      />
    </div>
  );
}

'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { 
  ArrowLeft, Upload, Save, Eye, Package, DollarSign, Tag, 
  Image as ImageIcon, AlertCircle, CheckCircle, Loader2, Calculator, 
  X, Plus, Camera, Sparkles, Zap, TrendingUp, BarChart3
} from 'lucide-react';
import { vendorApiClient, type Product } from '@/lib/vendor-api-client';
import { useVendorAuth } from '@/contexts/vendor-auth-context';

interface ProductFormData {
  title: string;
  description: string;
  categoryId: string;
  brand: string;
  sellingPrice: number;
  costPrice: number;
  compareAtPrice: number;
  skuCode: string;
  stock: number;
  lowStockThreshold: number;
  barcode: string;
  weight: number;
  dimensions: { length: number; width: number; height: number };
  mainImage: string;
  images: string[];
  seoTitle: string;
  seoDescription: string;
  tags: string[];
  specifications: Record<string, string>;
  status: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
}

interface Category {
  id: string;
  name: string;
  slug: string;
  children?: Category[];
}

export default function ImprovedProductForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const productId = searchParams.get('id');
  const isEditing = !!productId;
  const { isAuthenticated } = useVendorAuth();
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Form states
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showSuccess, setShowSuccess] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  
  // Data states
  const [formData, setFormData] = useState<ProductFormData>({
    title: '',
    description: '',
    categoryId: '',
    brand: '',
    sellingPrice: 0,
    costPrice: 0,
    compareAtPrice: 0,
    skuCode: '',
    stock: 0,
    lowStockThreshold: 5,
    barcode: '',
    weight: 0,
    dimensions: { length: 0, width: 0, height: 0 },
    mainImage: '',
    images: [],
    seoTitle: '',
    seoDescription: '',
    tags: [],
    specifications: {},
    status: 'DRAFT'
  });
  
  const [categories, setCategories] = useState<Category[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [suggestions, setSuggestions] = useState({
    brands: ['Apple', 'Samsung', 'Nike', 'Adidas', 'Sony'],
    categories: [] as string[]
  });
  
  // Computed values
  const profitAmount = formData.sellingPrice - formData.costPrice;
  const profitMargin = formData.costPrice > 0 ? (profitAmount / formData.costPrice) * 100 : 0;
  const isFormValid = formData.title.trim() && formData.description.trim() && formData.categoryId && formData.sellingPrice > 0;
  
  // Load initial data
  useEffect(() => {
    if (isAuthenticated) {
      loadCategories();
      if (isEditing && productId) {
        loadProduct(productId);
      }
    }
  }, [isAuthenticated, isEditing, productId]);

  // Auto-generate SKU when title changes
  useEffect(() => {
    if (formData.title && !isEditing && !formData.skuCode) {
      const sku = generateSKU(formData.title);
      handleInputChange('skuCode', sku);
    }
  }, [formData.title, isEditing]);

  // Auto-generate SEO when title/description changes
  useEffect(() => {
    if (formData.title && !formData.seoTitle) {
      handleInputChange('seoTitle', `${formData.title} - Premium Quality`);
    }
    if (formData.description && !formData.seoDescription) {
      const desc = formData.description.length > 120 
        ? formData.description.substring(0, 120) + '...'
        : formData.description;
      handleInputChange('seoDescription', `${desc} Fast delivery across Pakistan.`);
    }
  }, [formData.title, formData.description]);

  const loadCategories = async () => {
    try {
      const categories = await vendorApiClient.getCategoriesWithSubcategories();
      setCategories(categories);
      setSuggestions(prev => ({
        ...prev,
        categories: categories.map(cat => cat.name)
      }));
    } catch (err) {
      console.error('Failed to load categories:', err);
    }
  };

  const loadProduct = async (id: string) => {
    try {
      setLoading(true);
      const product = await vendorApiClient.getProduct(id);
      
      setFormData({
        title: product.title,
        description: product.description,
        categoryId: product.categoryId,
        brand: product.brand || '',
        sellingPrice: product.skus?.[0]?.price || 0,
        costPrice: product.skus?.[0]?.costPrice || 0,
        compareAtPrice: product.skus?.[0]?.compareAtPrice || 0,
        skuCode: product.skus?.[0]?.skuCode || '',
        stock: product.skus?.[0]?.inventory?.quantity || 0,
        lowStockThreshold: product.skus?.[0]?.inventory?.lowStockThreshold || 5,
        barcode: product.skus?.[0]?.barcode || '',
        weight: product.skus?.[0]?.weight || 0,
        dimensions: product.skus?.[0]?.dimensions || { length: 0, width: 0, height: 0 },
        mainImage: product.mainImage || '',
        images: product.media?.map(m => m.url) || [],
        seoTitle: product.seoTitle || '',
        seoDescription: product.seoDescription || '',
        tags: product.tags || [],
        specifications: product.attributes || {},
        status: product.status
      });
    } catch (err) {
      console.error('Failed to load product:', err);
      setError(err instanceof Error ? err.message : 'Failed to load product');
    } finally {
      setLoading(false);
    }
  };

  const generateSKU = (title: string): string => {
    const prefix = title.substring(0, 3).toUpperCase();
    const timestamp = Date.now().toString().slice(-4);
    const random = Math.random().toString(36).substring(2, 4).toUpperCase();
    return `${prefix}-${timestamp}${random}`;
  };

  const handleInputChange = (field: keyof ProductFormData | string, value: any) => {
    if (field.includes('.')) {
      const [parent, child] = field.split('.');
      setFormData(prev => ({
        ...prev,
        [parent]: {
          ...(prev[parent as keyof ProductFormData] as any),
          [child]: value
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [field]: value
      }));
    }
    
    // Clear error for this field
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const handleImageUpload = async (files: FileList) => {
    try {
      setUploading(true);
      const uploadPromises = Array.from(files).map(async (file) => {
        const media = await vendorApiClient.uploadMedia(file);
        return media.url;
      });
      
      const imageUrls = await Promise.all(uploadPromises);
      
      if (!formData.mainImage && imageUrls[0]) {
        handleInputChange('mainImage', imageUrls[0]);
        if (imageUrls.length > 1) {
          handleInputChange('images', [...formData.images, ...imageUrls.slice(1)]);
        }
      } else {
        handleInputChange('images', [...formData.images, ...imageUrls]);
      }
    } catch (err) {
      console.error('Upload failed:', err);
      setError('Failed to upload images');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!isFormValid) {
      setError('Please fill in all required fields');
      return;
    }

    try {
      setSaving(true);
      setError(null);

      const createData = {
        title: formData.title,
        description: formData.description,
        categoryId: formData.categoryId,
        mainImage: formData.mainImage,
        brand: formData.brand,
        seoTitle: formData.seoTitle,
        seoDescription: formData.seoDescription,
        status: formData.status,
        stock: formData.stock,
        lowStockThreshold: formData.lowStockThreshold,
        defaultSku: {
          skuCode: formData.skuCode,
          price: formData.sellingPrice,
          costPrice: formData.costPrice,
          compareAtPrice: formData.compareAtPrice,
          weight: formData.weight,
          dimensions: formData.dimensions,
          barcode: formData.barcode,
        },
        tags: formData.tags,
        mediaUrls: [
          ...(formData.mainImage ? [formData.mainImage] : []),
          ...formData.images.filter(img => img !== formData.mainImage)
        ],
        attributes: formData.specifications,
      };

      if (isEditing && productId) {
        await vendorApiClient.updateProduct(productId, createData);
      } else {
        await vendorApiClient.createProduct(createData);
      }

      setShowSuccess(true);
      setTimeout(() => router.push('/vendor/products'), 2000);
      
    } catch (err) {
      console.error('Failed to save product:', err);
      setError(err instanceof Error ? err.message : 'Failed to save product');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="flex items-center space-x-3">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
          <span className="text-lg text-gray-600">Loading product...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Success Modal */}
      {showSuccess && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 z-50 flex items-center justify-center">
          <div className="bg-white rounded-xl p-8 max-w-md mx-4 text-center">
            <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
            <h3 className="text-2xl font-bold text-gray-900 mb-2">
              {isEditing ? 'Product Updated!' : 'Product Created!'}
            </h3>
            <p className="text-gray-600">Redirecting you back to products...</p>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-4">
              <button 
                onClick={() => router.push('/vendor/products')}
                className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors"
              >
                <ArrowLeft className="h-5 w-5" />
                <span className="font-medium">Back</span>
              </button>
              <div className="h-6 w-px bg-gray-300"></div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">
                  {isEditing ? 'Edit Product' : 'Add New Product'}
                </h1>
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
              <button
                type="button"
                onClick={() => setShowPreview(!showPreview)}
                className="flex items-center space-x-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <Eye className="h-4 w-4" />
                <span>Preview</span>
              </button>
              
              <button
                onClick={handleSubmit}
                disabled={saving || !isFormValid}
                className="flex items-center space-x-2 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {saving ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>{isEditing ? 'Updating...' : 'Creating...'}</span>
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4" />
                    <span>{isEditing ? 'Update Product' : 'Create Product'}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Form */}
          <div className="lg:col-span-2">
            <form onSubmit={handleSubmit} className="space-y-8">
              {/* Error Banner */}
              {error && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                  <div className="flex items-center">
                    <AlertCircle className="h-5 w-5 text-red-600 mr-3" />
                    <div>
                      <h4 className="text-sm font-medium text-red-900">Error</h4>
                      <p className="text-sm text-red-700">{error}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Basic Information */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <div className="flex items-center space-x-3 mb-6">
                  <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                    <Package className="h-5 w-5 text-blue-600" />
                  </div>
                  <div>
                    <h2 className="text-lg font-semibold text-gray-900">Product Details</h2>
                    <p className="text-sm text-gray-600">Basic information about your product</p>
                  </div>
                </div>

                <div className="space-y-6">
                  {/* Product Title */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Product Title *
                    </label>
                    <input
                      type="text"
                      value={formData.title}
                      onChange={(e) => handleInputChange('title', e.target.value)}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="e.g., iPhone 14 Pro Max 256GB Space Black"
                    />
                    {formData.title && (
                      <div className="mt-2 flex items-center space-x-2 text-sm">
                        <Sparkles className="h-4 w-4 text-green-500" />
                        <span className="text-green-600">SEO-friendly title ✓</span>
                      </div>
                    )}
                  </div>

                  {/* Description */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Description *
                    </label>
                    <textarea
                      value={formData.description}
                      onChange={(e) => handleInputChange('description', e.target.value)}
                      rows={4}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Describe your product's features, benefits, and what makes it special..."
                    />
                    <div className="mt-2 text-sm text-gray-500">
                      {formData.description.length}/500 characters
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Category */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Category *
                      </label>
                      <select
                        value={formData.categoryId}
                        onChange={(e) => handleInputChange('categoryId', e.target.value)}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      >
                        <option value="">Choose category</option>
                        {categories.filter(cat => !cat.children || cat.children.length === 0).map((category) => (
                          <option key={category.id} value={category.id}>
                            {category.name}
                          </option>
                        ))}
                        {categories.filter(cat => cat.children && cat.children.length > 0).map((category) => (
                          <optgroup key={category.id} label={category.name}>
                            {category.children?.map((child) => (
                              <option key={child.id} value={child.id}>
                                {child.name}
                              </option>
                            ))}
                          </optgroup>
                        ))}
                      </select>
                    </div>

                    {/* Brand */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Brand
                      </label>
                      <input
                        type="text"
                        value={formData.brand}
                        onChange={(e) => handleInputChange('brand', e.target.value)}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="e.g., Apple, Samsung, Nike"
                        list="brands"
                      />
                      <datalist id="brands">
                        {suggestions.brands.map((brand) => (
                          <option key={brand} value={brand} />
                        ))}
                      </datalist>
                    </div>
                  </div>
                </div>
              </div>

              {/* Images */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <div className="flex items-center space-x-3 mb-6">
                  <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                    <ImageIcon className="h-5 w-5 text-purple-600" />
                  </div>
                  <div>
                    <h2 className="text-lg font-semibold text-gray-900">Product Images</h2>
                    <p className="text-sm text-gray-600">Upload high-quality photos of your product</p>
                  </div>
                </div>

                {/* Image Upload Area */}
                <div className="mb-6">
                  <div 
                    className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-blue-400 transition-colors cursor-pointer"
                    onClick={() => fileInputRef.current?.click()}
                    onDragOver={(e) => {
                      e.preventDefault();
                      e.currentTarget.classList.add('border-blue-400', 'bg-blue-50');
                    }}
                    onDragLeave={(e) => {
                      e.currentTarget.classList.remove('border-blue-400', 'bg-blue-50');
                    }}
                    onDrop={(e) => {
                      e.preventDefault();
                      e.currentTarget.classList.remove('border-blue-400', 'bg-blue-50');
                      const files = e.dataTransfer.files;
                      if (files.length > 0) {
                        handleImageUpload(files);
                      }
                    }}
                  >
                    <Camera className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">
                      {uploading ? 'Uploading...' : 'Add Product Photos'}
                    </h3>
                    <p className="text-gray-600 mb-4">
                      Drag and drop images here, or click to select files
                    </p>
                    {uploading && (
                      <div className="flex items-center justify-center space-x-2">
                        <Loader2 className="h-5 w-5 animate-spin text-blue-600" />
                        <span className="text-blue-600">Processing images...</span>
                      </div>
                    )}
                  </div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={(e) => {
                      if (e.target.files && e.target.files.length > 0) {
                        handleImageUpload(e.target.files);
                      }
                    }}
                    className="hidden"
                  />
                </div>

                {/* Current Images */}
                {(formData.mainImage || formData.images.length > 0) && (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                    {formData.mainImage && (
                      <div className="relative group">
                        <img
                          src={formData.mainImage}
                          alt="Main product image"
                          className="w-full h-32 object-cover rounded-lg border-2 border-blue-500"
                        />
                        <div className="absolute inset-0 bg-black bg-opacity-50 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg flex items-center justify-center">
                          <span className="text-white text-sm font-medium bg-blue-600 px-2 py-1 rounded">Main</span>
                          <button
                            type="button"
                            onClick={() => handleInputChange('mainImage', '')}
                            className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full hover:bg-red-600"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                    )}
                    {formData.images.map((image, index) => (
                      <div key={index} className="relative group">
                        <img
                          src={image}
                          alt={`Product image ${index + 1}`}
                          className="w-full h-32 object-cover rounded-lg border border-gray-200"
                        />
                        <div className="absolute inset-0 bg-black bg-opacity-50 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg flex items-center justify-center">
                          <button
                            type="button"
                            onClick={() => {
                              if (!formData.mainImage) {
                                handleInputChange('mainImage', image);
                              }
                              const newImages = formData.images.filter((_, i) => i !== index);
                              handleInputChange('images', newImages);
                            }}
                            className="text-white hover:text-blue-300 mr-2"
                            title="Set as main"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              const newImages = formData.images.filter((_, i) => i !== index);
                              handleInputChange('images', newImages);
                            }}
                            className="p-1 bg-red-500 text-white rounded-full hover:bg-red-600"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Pricing & Inventory */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <div className="flex items-center space-x-3 mb-6">
                  <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                    <DollarSign className="h-5 w-5 text-green-600" />
                  </div>
                  <div>
                    <h2 className="text-lg font-semibold text-gray-900">Pricing & Inventory</h2>
                    <p className="text-sm text-gray-600">Set your prices and manage stock</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {/* Cost Price */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Cost Price (PKR)
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={formData.costPrice}
                      onChange={(e) => handleInputChange('costPrice', parseFloat(e.target.value) || 0)}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="What you pay"
                    />
                  </div>

                  {/* Selling Price */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Selling Price (PKR) *
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={formData.sellingPrice}
                      onChange={(e) => handleInputChange('sellingPrice', parseFloat(e.target.value) || 0)}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Customer pays"
                    />
                  </div>

                  {/* Compare Price */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Compare at Price
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={formData.compareAtPrice}
                      onChange={(e) => handleInputChange('compareAtPrice', parseFloat(e.target.value) || 0)}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Original price"
                    />
                  </div>
                </div>

                {/* Profit Analysis */}
                {formData.costPrice > 0 && formData.sellingPrice > 0 && (
                  <div className="mt-6 bg-gray-50 rounded-lg p-4">
                    <div className="flex items-center space-x-2 mb-3">
                      <Calculator className="h-5 w-5 text-green-600" />
                      <h3 className="font-medium text-gray-900">Profit Analysis</h3>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-green-600">
                          PKR {profitAmount.toFixed(2)}
                        </div>
                        <div className="text-sm text-gray-600">Profit Amount</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-blue-600">
                          {profitMargin.toFixed(1)}%
                        </div>
                        <div className="text-sm text-gray-600">Profit Margin</div>
                      </div>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
                  {/* SKU */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      SKU Code
                    </label>
                    <div className="flex space-x-2">
                      <input
                        type="text"
                        value={formData.skuCode}
                        onChange={(e) => handleInputChange('skuCode', e.target.value)}
                        className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="Auto-generated"
                      />
                      <button
                        type="button"
                        onClick={() => handleInputChange('skuCode', generateSKU(formData.title))}
                        className="px-4 py-3 bg-gray-100 border border-gray-300 rounded-lg hover:bg-gray-200 transition-colors"
                      >
                        <Zap className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  {/* Stock */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Stock Quantity
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={formData.stock}
                      onChange={(e) => handleInputChange('stock', parseInt(e.target.value) || 0)}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Available quantity"
                    />
                  </div>
                </div>
              </div>

              {/* Additional Details (Collapsible) */}
              <details className="bg-white rounded-xl shadow-sm border border-gray-200">
                <summary className="p-6 cursor-pointer hover:bg-gray-50 rounded-xl">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                      <Tag className="h-5 w-5 text-gray-600" />
                    </div>
                    <div>
                      <h2 className="text-lg font-semibold text-gray-900">Additional Details</h2>
                      <p className="text-sm text-gray-600">SEO, dimensions, and more options</p>
                    </div>
                  </div>
                </summary>
                
                <div className="px-6 pb-6 space-y-6">
                  {/* SEO Section */}
                  <div>
                    <h3 className="font-medium text-gray-900 mb-4">Search Engine Optimization</h3>
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          SEO Title
                        </label>
                        <input
                          type="text"
                          value={formData.seoTitle}
                          onChange={(e) => handleInputChange('seoTitle', e.target.value)}
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          placeholder="Auto-generated from title"
                          maxLength={60}
                        />
                        <div className="mt-1 text-sm text-gray-500">
                          {formData.seoTitle.length}/60 characters
                        </div>
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          SEO Description
                        </label>
                        <textarea
                          value={formData.seoDescription}
                          onChange={(e) => handleInputChange('seoDescription', e.target.value)}
                          rows={3}
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          placeholder="Auto-generated from description"
                          maxLength={160}
                        />
                        <div className="mt-1 text-sm text-gray-500">
                          {formData.seoDescription.length}/160 characters
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Product Specifications Section */}
                  <div>
                    <h3 className="font-medium text-gray-900 mb-4">Product Details & Specifications</h3>
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
                      <div className="flex items-start gap-3">
                        <div className="text-blue-600 mt-1">💡</div>
                        <div>
                          <h4 className="font-medium text-blue-900 mb-1">Complete Product Information</h4>
                          <p className="text-sm text-blue-800 mb-2">
                            Provide comprehensive product details including physical properties, materials, technical specifications, 
                            compatibility, care instructions, and any other relevant information that helps customers make informed decisions.
                          </p>
                          <div className="text-xs text-blue-700">
                            <strong>Examples:</strong> Material, Dimensions, Weight, Color, Size, Brand, Model, Warranty, Care Instructions, Features, Compatibility
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                      {/* Basic Product Information */}
                      <div className="space-y-4">
                        <h4 className="font-medium text-gray-800">Basic Information</h4>
                        
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">Material/Fabric</label>
                          <input
                            type="text"
                            value={formData.specifications.material || ''}
                            onChange={(e) => {
                              const newSpecs = { ...formData.specifications };
                              newSpecs.material = e.target.value;
                              handleInputChange('specifications', newSpecs);
                            }}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            placeholder="e.g., 100% Cotton, Stainless Steel, Leather"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">Color</label>
                          <input
                            type="text"
                            value={formData.specifications.color || ''}
                            onChange={(e) => {
                              const newSpecs = { ...formData.specifications };
                              newSpecs.color = e.target.value;
                              handleInputChange('specifications', newSpecs);
                            }}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            placeholder="e.g., Navy Blue, Black, Silver"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">Size/Dimensions</label>
                          <input
                            type="text"
                            value={formData.specifications.size || ''}
                            onChange={(e) => {
                              const newSpecs = { ...formData.specifications };
                              newSpecs.size = e.target.value;
                              handleInputChange('specifications', newSpecs);
                            }}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            placeholder="e.g., Large, 15cm x 10cm x 5cm, 32GB"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">Model/Version</label>
                          <input
                            type="text"
                            value={formData.specifications.model || ''}
                            onChange={(e) => {
                              const newSpecs = { ...formData.specifications };
                              newSpecs.model = e.target.value;
                              handleInputChange('specifications', newSpecs);
                            }}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            placeholder="e.g., iPhone 15 Pro, Version 2.0"
                          />
                        </div>
                      </div>

                      {/* Technical & Additional Information */}
                      <div className="space-y-4">
                        <h4 className="font-medium text-gray-800">Technical & Additional Details</h4>
                        
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">Warranty</label>
                          <input
                            type="text"
                            value={formData.specifications.warranty || ''}
                            onChange={(e) => {
                              const newSpecs = { ...formData.specifications };
                              newSpecs.warranty = e.target.value;
                              handleInputChange('specifications', newSpecs);
                            }}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            placeholder="e.g., 2 years manufacturer warranty"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">Features</label>
                          <textarea
                            value={formData.specifications.features || ''}
                            onChange={(e) => {
                              const newSpecs = { ...formData.specifications };
                              newSpecs.features = e.target.value;
                              handleInputChange('specifications', newSpecs);
                            }}
                            rows={3}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            placeholder="e.g., Water-resistant, Bluetooth 5.0, Fast charging, etc."
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">Care Instructions</label>
                          <textarea
                            value={formData.specifications.care || ''}
                            onChange={(e) => {
                              const newSpecs = { ...formData.specifications };
                              newSpecs.care = e.target.value;
                              handleInputChange('specifications', newSpecs);
                            }}
                            rows={2}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            placeholder="e.g., Machine wash cold, Do not bleach, Dry clean only"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">Country of Origin</label>
                          <input
                            type="text"
                            value={formData.specifications.origin || ''}
                            onChange={(e) => {
                              const newSpecs = { ...formData.specifications };
                              newSpecs.origin = e.target.value;
                              handleInputChange('specifications', newSpecs);
                            }}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            placeholder="e.g., Made in Pakistan, China, USA"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Custom Specifications */}
                    <div>
                      <h4 className="font-medium text-gray-800 mb-4">Additional Custom Specifications</h4>
                      {Object.entries(formData.specifications)
                        .filter(([key]) => !['material', 'color', 'size', 'model', 'warranty', 'features', 'care', 'origin'].includes(key))
                        .map(([key, value], index) => (
                        <div key={index} className="flex gap-4 mb-3">
                          <div className="flex-1">
                            <input
                              type="text"
                              value={key}
                              onChange={(e) => {
                                const newSpecs = { ...formData.specifications };
                                delete newSpecs[key];
                                newSpecs[e.target.value] = value;
                                handleInputChange('specifications', newSpecs);
                              }}
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                              placeholder="Custom specification name"
                            />
                          </div>
                          <div className="flex-1">
                            <input
                              type="text"
                              value={value}
                              onChange={(e) => {
                                const newSpecs = { ...formData.specifications };
                                newSpecs[key] = e.target.value;
                                handleInputChange('specifications', newSpecs);
                              }}
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                              placeholder="Specification value"
                            />
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              const newSpecs = { ...formData.specifications };
                              delete newSpecs[key];
                              handleInputChange('specifications', newSpecs);
                            }}
                            className="px-3 py-2 text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                      ))}
                      
                      <button
                        type="button"
                        onClick={() => {
                          const newSpecs = { ...formData.specifications };
                          newSpecs[`Custom ${Object.keys(newSpecs).length + 1}`] = '';
                          handleInputChange('specifications', newSpecs);
                        }}
                        className="flex items-center gap-2 px-4 py-2 text-blue-600 hover:text-blue-700 hover:bg-blue-50 rounded-lg transition-colors border border-dashed border-blue-300"
                      >
                        <Plus className="h-4 w-4" />
                        Add Custom Specification
                      </button>
                    </div>
                  </div>

                  {/* Physical Details */}
                  <div>
                    <h3 className="font-medium text-gray-900 mb-4">Physical Details</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Weight (kg)
                        </label>
                        <input
                          type="number"
                          min="0"
                          step="0.1"
                          value={formData.weight}
                          onChange={(e) => handleInputChange('weight', parseFloat(e.target.value) || 0)}
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Dimensions (L × W × H cm)
                        </label>
                        <div className="grid grid-cols-3 gap-2">
                          <input
                            type="number"
                            min="0"
                            step="0.1"
                            value={formData.dimensions.length}
                            onChange={(e) => handleInputChange('dimensions.length', parseFloat(e.target.value) || 0)}
                            className="px-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            placeholder="L"
                          />
                          <input
                            type="number"
                            min="0"
                            step="0.1"
                            value={formData.dimensions.width}
                            onChange={(e) => handleInputChange('dimensions.width', parseFloat(e.target.value) || 0)}
                            className="px-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            placeholder="W"
                          />
                          <input
                            type="number"
                            min="0"
                            step="0.1"
                            value={formData.dimensions.height}
                            onChange={(e) => handleInputChange('dimensions.height', parseFloat(e.target.value) || 0)}
                            className="px-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            placeholder="H"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Status */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Publication Status
                    </label>
                    <select
                      value={formData.status}
                      onChange={(e) => handleInputChange('status', e.target.value)}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="DRAFT">Draft - Not visible to customers</option>
                      <option value="PUBLISHED">Published - Live in your store</option>
                      <option value="ARCHIVED">Archived - Hidden but saved</option>
                    </select>
                  </div>
                </div>
              </details>
            </form>
          </div>

          {/* Sidebar - Preview & Tips */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 space-y-6">
              {/* Form Progress */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <h3 className="font-semibold text-gray-900 mb-4">Form Progress</h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Required fields</span>
                    <span className={`text-sm font-medium ${isFormValid ? 'text-green-600' : 'text-red-600'}`}>
                      {isFormValid ? 'Complete' : 'Incomplete'}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className={`h-2 rounded-full transition-all ${isFormValid ? 'bg-green-500' : 'bg-red-500'}`}
                      style={{ 
                        width: `${Math.max(25, (
                          (formData.title ? 25 : 0) + 
                          (formData.description ? 25 : 0) + 
                          (formData.categoryId ? 25 : 0) + 
                          (formData.sellingPrice > 0 ? 25 : 0)
                        ))}%` 
                      }}
                    ></div>
                  </div>
                </div>
              </div>

              {/* Quick Tips */}
              <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl border border-blue-200 p-6">
                <h3 className="font-semibold text-gray-900 mb-4 flex items-center">
                  <TrendingUp className="h-5 w-5 text-blue-600 mr-2" />
                  Pro Tips
                </h3>
                <div className="space-y-3 text-sm">
                  <div className="flex items-start space-x-2">
                    <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                    <p className="text-gray-700">Use high-quality images for better sales</p>
                  </div>
                  <div className="flex items-start space-x-2">
                    <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                    <p className="text-gray-700">Set competitive but profitable prices</p>
                  </div>
                  <div className="flex items-start space-x-2">
                    <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                    <p className="text-gray-700">Write detailed descriptions for SEO</p>
                  </div>
                </div>
              </div>

              {/* Product Preview */}
              {showPreview && formData.title && (
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <h3 className="font-semibold text-gray-900 mb-4">Live Preview</h3>
                  <div className="border border-gray-200 rounded-lg p-4">
                    {formData.mainImage && (
                      <img 
                        src={formData.mainImage}
                        alt="Product preview"
                        className="w-full h-32 object-cover rounded-lg mb-3"
                      />
                    )}
                    <h4 className="font-medium text-gray-900 mb-2">{formData.title}</h4>
                    <p className="text-sm text-gray-600 mb-3">
                      {formData.description.substring(0, 100)}...
                    </p>
                    <div className="flex items-center justify-between">
                      <span className="text-lg font-bold text-green-600">
                        PKR {formData.sellingPrice.toFixed(2)}
                      </span>
                      {formData.compareAtPrice > formData.sellingPrice && (
                        <span className="text-sm text-gray-500 line-through">
                          PKR {formData.compareAtPrice.toFixed(2)}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

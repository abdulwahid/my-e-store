'use client';

import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { 
  ArrowLeft,
  Store,
  Upload,
  X,
  CheckCircle,
  AlertCircle,
  Save,
  Eye,
  EyeOff,
  Plus,
  Trash2,
  Info,
  Edit
} from 'lucide-react';

interface VendorFormData {
  // Basic Information
  businessName: string;
  businessType: string;
  description: string;
  
  // Contact Information
  email: string;
  phone: string;
  website: string;
  
  // Primary Contact
  contactName: string;
  contactPosition: string;
  contactEmail: string;
  contactPhone: string;
  
  // Address
  street: string;
  city: string;
  state: string;
  country: string;
  zipCode: string;
  
  // Business Details (Optional)
  taxId: string;
  businessLicense: string;
  establishedYear: string;
  employeeCount: string;
  
  // Banking Information
  bankName: string;
  accountHolder: string;
  accountNumber: string;
  routingNumber: string;
  
  // Commission Settings
  commissionRate: number;
  commissionPlan: string;
  
  // Additional Settings
  status: 'Active' | 'Pending' | 'Inactive';
  autoApprove: boolean;
  emailNotifications: boolean;
  
  // Documents
  documents: {
    businessLicense: File | null;
    taxCertificate: File | null;
    bankStatement: File | null;
    identity: File | null;
  };
}

const businessTypes = [
  'Electronics & Technology',
  'Fashion & Clothing',
  'Home & Kitchen',
  'Health & Beauty',
  'Sports & Fitness',
  'Books & Stationery',
  'Food & Groceries',
  'Automotive & Parts',
  'Mobile & Accessories',
  'Jewelry & Watches',
  'Toys & Baby Products',
  'Hardware & Tools',
  'Medical & Pharmacy',
  'Agriculture & Farming',
  'Handicrafts & Art',
  'Services',
  'Other'
];

const commissionPlans = [
  { id: 'standard', name: 'Standard Plan', rate: 8, description: 'Default plan for new vendors' },
  { id: 'premium', name: 'Premium Plan', rate: 10, description: 'For high-volume vendors' },
  { id: 'elite', name: 'Elite Plan', rate: 12, description: 'For top-tier vendors' },
  { id: 'custom', name: 'Custom Plan', rate: 0, description: 'Custom commission rate' }
];

const countries = [
  'Pakistan',
  'United Arab Emirates',
  'Saudi Arabia',
  'United States',
  'United Kingdom',
  'Canada',
  'Australia',
  'India',
  'Bangladesh',
  'Afghanistan',
  'Other'
];

// Pakistan major cities for validation
const pakistaniCities = [
  'Karachi', 'Lahore', 'Islamabad', 'Rawalpindi', 'Faisalabad', 'Multan', 'Peshawar', 
  'Quetta', 'Sialkot', 'Gujranwala', 'Hyderabad', 'Bahawalpur', 'Sargodha', 'Sukkur',
  'Larkana', 'Sheikhupura', 'Jhang', 'Rahim Yar Khan', 'Mardan', 'Kasur', 'Mingora',
  'Dera Ghazi Khan', 'Sahiwal', 'Nawabshah', 'Okara', 'Mirpur Khas', 'Chiniot', 'Kamoke'
];

// Pakistan provinces/regions
const pakistaniProvinces = [
  'Punjab', 'Sindh', 'Khyber Pakhtunkhwa', 'Balochistan', 'Islamabad Capital Territory',
  'Gilgit-Baltistan', 'Azad Jammu & Kashmir'
];

// Mock vendor data for edit mode (in real app, this would come from API)
const mockVendorData = {
  1: {
    businessName: 'TechNova Electronics',
    businessType: 'Electronics & Technology',
    description: 'Leading electronics retailer specializing in consumer electronics and tech accessories',
    email: 'contact@technova.com',
    phone: '+92 300-123-4567',
    website: 'https://technova.com',
    contactName: 'John Smith',
    contactPosition: 'Sales Manager',
    contactEmail: 'john@technova.com',
    contactPhone: '+92 300-123-4568',
    street: '123 Tech Street, Block A',
    city: 'Karachi',
    state: 'Sindh',
    country: 'Pakistan',
    zipCode: '75500',
    taxId: 'TN123456789',
    businessLicense: 'BL987654321',
    establishedYear: '2020',
    employeeCount: '11-50',
    bankName: 'Habib Bank Limited',
    accountHolder: 'TechNova Electronics (Pvt) Ltd',
    accountNumber: '1234567890123456',
    routingNumber: '011002550',
    commissionRate: 10,
    commissionPlan: 'premium',
    status: 'Active' as const,
    autoApprove: true,
    emailNotifications: true
  }
};

export default function VendorFormPage() {
  const searchParams = useSearchParams();
  const vendorId = searchParams.get('id');
  const isEditMode = !!vendorId;
  
  const [currentStep, setCurrentStep] = useState(1);
  const [isLoading, setIsLoading] = useState(isEditMode);
  const [formData, setFormData] = useState<VendorFormData>({
    businessName: '',
    businessType: '',
    description: '',
    email: '',
    phone: '',
    website: '',
    contactName: '',
    contactPosition: '',
    contactEmail: '',
    contactPhone: '',
    street: '',
    city: '',
    state: '',
    country: 'Pakistan',
    zipCode: '',
    taxId: '',
    businessLicense: '',
    establishedYear: '',
    employeeCount: '',
    bankName: '',
    accountHolder: '',
    accountNumber: '',
    routingNumber: '',
    commissionRate: 8,
    commissionPlan: 'standard',
    status: 'Pending',
    autoApprove: false,
    emailNotifications: true,
    documents: {
      businessLicense: null,
      taxCertificate: null,
      bankStatement: null,
      identity: null
    }
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showBankDetails, setShowBankDetails] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState<'success' | 'error'>('success');
  const [modalMessage, setModalMessage] = useState('');
  const [modalTitle, setModalTitle] = useState('');

  // Load vendor data for edit mode
  useEffect(() => {
    const loadVendorData = async () => {
      if (isEditMode && vendorId) {
        setIsLoading(true);
        try {
          const response = await fetch(`/api/admin/vendors/${vendorId}`, {
            credentials: 'include',
          });

          if (!response.ok) {
            throw new Error('Failed to load vendor data');
          }

          const data = await response.json();
          const vendor = data.data;

          // Map backend vendor data to form data
          setFormData(prev => ({
            ...prev,
            businessName: vendor.name || '',
            businessType: vendor.businessType || '',
            description: vendor.description || '',
            email: vendor.owner?.email || '',
            phone: vendor.phone || '',
            website: vendor.website || '',
            contactName: vendor.contactName || vendor.owner?.name || '',
            contactPosition: vendor.contactPosition || '',
            contactEmail: vendor.contactEmail || vendor.owner?.email || '',
            contactPhone: vendor.contactPhone || '',
            street: vendor.street || '',
            city: vendor.city || '',
            state: vendor.state || '',
            country: vendor.country || 'Pakistan',
            zipCode: vendor.zipCode || '',
            taxId: vendor.taxId || '',
            businessLicense: vendor.businessLicense || '',
            establishedYear: vendor.establishedYear || '',
            employeeCount: vendor.employeeCount || '',
            bankName: vendor.bankName || '',
            accountHolder: vendor.accountHolder || '',
            accountNumber: vendor.accountNumber || '',
            routingNumber: vendor.routingNumber || '',
            commissionRate: vendor.commissionRate || 8,
            commissionPlan: 'standard',
            status: vendor.status === 'ACTIVE' ? 'Active' as const : 
                   vendor.status === 'SUSPENDED' ? 'Inactive' as const : 'Pending' as const,
            autoApprove: vendor.autoApprove || false,
            emailNotifications: vendor.emailNotifications || true,
            documents: prev.documents // Keep empty documents for now
          }));
        } catch (error) {
          console.error('Error loading vendor data:', error);
          setModalType('error');
          setModalTitle('Error Loading Vendor');
          setModalMessage('Failed to load vendor data. Please try again.');
          setShowModal(true);
        } finally {
          setIsLoading(false);
        }
      }
    };

    loadVendorData();
  }, [isEditMode, vendorId]);

  // Validation functions
  const validateEmail = (email: string): boolean => {
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    return emailRegex.test(email);
  };

  const validatePakistaniPhone = (phone: string): boolean => {
    // Remove all non-digits
    const digits = phone.replace(/\D/g, '');
    // Pakistan phone: +92 followed by 10 digits
    // Mobile: starts with 3 (e.g., +92 3xx-xxx-xxxx)
    // Landline: also allowed (e.g., +92 21-xxx-xxxx for Karachi)
    if (digits.length === 12 && digits.startsWith('92')) {
      // Mobile numbers must start with 3
      if (digits[2] === '3') return true;
      // Landline numbers (2-digit city codes): 21, 22, 42, 51, etc.
      if (['21', '22', '23', '31', '41', '42', '51', '52', '53', '54', '55', '56', '57', '58', '61', '71', '81', '91'].includes(digits.substring(2, 4))) {
        return true;
      }
    }
    return false;
  };

  const formatPakistaniPhone = (value: string): string => {
    // Remove all non-digits
    const digits = value.replace(/\D/g, '');
    
    if (digits.length === 0) return '';
    
    // Auto-add +92 if user starts typing without country code
    let formattedDigits = digits;
    if (!digits.startsWith('92') && digits.length > 0) {
      formattedDigits = '92' + digits;
    }
    
    // Format: +92 3xx-xxx-xxxx
    if (formattedDigits.length <= 2) {
      return `+${formattedDigits}`;
    } else if (formattedDigits.length <= 5) {
      return `+${formattedDigits.slice(0, 2)} ${formattedDigits.slice(2)}`;
    } else if (formattedDigits.length <= 8) {
      return `+${formattedDigits.slice(0, 2)} ${formattedDigits.slice(2, 5)}-${formattedDigits.slice(5)}`;
    } else {
      return `+${formattedDigits.slice(0, 2)} ${formattedDigits.slice(2, 5)}-${formattedDigits.slice(5, 8)}-${formattedDigits.slice(8, 12)}`;
    }
  };

  const validateZipCode = (zipCode: string, country: string): boolean => {
    if (country === 'Pakistan') {
      // Pakistan postal codes are 5 digits
      return /^\d{5}$/.test(zipCode);
    }
    // Basic validation for other countries
    return zipCode.length >= 3 && zipCode.length <= 10;
  };

  const validateBusinessName = (name: string): boolean => {
    return name.trim().length >= 2 && name.trim().length <= 100;
  };

  const validateRequired = (value: string): boolean => {
    return value.trim().length > 0;
  };

  const steps = [
    { id: 1, title: 'Basic Information', description: 'Business details and contact info' },
    { id: 2, title: 'Address & Details', description: 'Location and optional business documents' },
    { id: 3, title: 'Banking & Commission', description: 'Payment and commission settings' },
    { id: 4, title: 'Documents & Review', description: 'Upload documents and review' }
  ];

  const handleInputChange = (field: keyof VendorFormData, value: any) => {
    let processedValue = value;
    
    // Apply phone number formatting for Pakistani numbers
    if ((field === 'phone' || field === 'contactPhone') && formData.country === 'Pakistan') {
      processedValue = formatPakistaniPhone(value);
    }
    
    setFormData(prev => ({
      ...prev,
      [field]: processedValue
    }));
    
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: ''
      }));
    }
  };

  const handleFileUpload = (field: keyof VendorFormData['documents'], file: File | null) => {
    setFormData(prev => ({
      ...prev,
      documents: {
        ...prev.documents,
        [field]: file
      }
    }));
  };

  const validateStep = (step: number): boolean => {
    const newErrors: Record<string, string> = {};

    switch (step) {
      case 1:
        // Business name validation
        if (!validateRequired(formData.businessName)) {
          newErrors.businessName = 'Business name is required';
        } else if (!validateBusinessName(formData.businessName)) {
          newErrors.businessName = 'Business name must be between 2-100 characters';
        }
        
        // Business type validation
        if (!formData.businessType) {
          newErrors.businessType = 'Business type is required';
        }
        
        // Email validation
        if (!validateRequired(formData.email)) {
          newErrors.email = 'Email is required';
        } else if (!validateEmail(formData.email)) {
          newErrors.email = 'Please enter a valid email address';
        }
        
        // Phone validation
        if (!validateRequired(formData.phone)) {
          newErrors.phone = 'Phone number is required';
        } else if (formData.country === 'Pakistan' && !validatePakistaniPhone(formData.phone)) {
          newErrors.phone = 'Please enter a valid Pakistani mobile number (+92 3xx-xxx-xxxx)';
        }
        
        // Contact name validation
        if (!validateRequired(formData.contactName)) {
          newErrors.contactName = 'Contact name is required';
        } else if (formData.contactName.trim().length < 2) {
          newErrors.contactName = 'Contact name must be at least 2 characters';
        }
        
        // Contact email validation (if provided)
        if (formData.contactEmail && !validateEmail(formData.contactEmail)) {
          newErrors.contactEmail = 'Please enter a valid contact email address';
        }
        
        // Contact phone validation (if provided)
        if (formData.contactPhone && formData.country === 'Pakistan' && !validatePakistaniPhone(formData.contactPhone)) {
          newErrors.contactPhone = 'Please enter a valid Pakistani mobile number';
        }
        break;
      
      case 2:
        // Street address validation
        if (!validateRequired(formData.street)) {
          newErrors.street = 'Street address is required';
        } else if (formData.street.trim().length < 5) {
          newErrors.street = 'Please enter a complete street address';
        }
        
        // City validation
        if (!validateRequired(formData.city)) {
          newErrors.city = 'City is required';
        }
        
        // State/Province validation
        if (!validateRequired(formData.state)) {
          newErrors.state = 'State/Province is required';
        }
        
        // ZIP code validation
        if (!validateRequired(formData.zipCode)) {
          newErrors.zipCode = 'ZIP/Postal code is required';
        } else if (!validateZipCode(formData.zipCode, formData.country)) {
          if (formData.country === 'Pakistan') {
            newErrors.zipCode = 'Pakistani postal codes must be 5 digits (e.g., 75500)';
          } else {
            newErrors.zipCode = 'Please enter a valid postal code';
          }
        }
        
        // Tax ID validation (optional)
        if (formData.taxId && formData.taxId.trim().length < 5) {
          newErrors.taxId = 'Tax ID must be at least 5 characters if provided';
        }
        break;
      
      case 3:
        // Bank name validation
        if (!validateRequired(formData.bankName)) {
          newErrors.bankName = 'Bank name is required';
        }
        
        // Account holder validation
        if (!validateRequired(formData.accountHolder)) {
          newErrors.accountHolder = 'Account holder name is required';
        } else if (formData.accountHolder.trim().length < 2) {
          newErrors.accountHolder = 'Account holder name must be at least 2 characters';
        }
        
        // Account number validation
        if (!validateRequired(formData.accountNumber)) {
          newErrors.accountNumber = 'Account number is required';
        } else if (formData.accountNumber.replace(/\D/g, '').length < 8) {
          newErrors.accountNumber = 'Account number must be at least 8 digits';
        }
        
        // Routing number validation
        if (!validateRequired(formData.routingNumber)) {
          newErrors.routingNumber = 'Routing number is required';
        } else if (formData.routingNumber.replace(/\D/g, '').length < 6) {
          newErrors.routingNumber = 'Routing number must be at least 6 digits';
        }
        break;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      setCurrentStep(prev => Math.min(prev + 1, 4));
    }
  };

  const handlePrevious = () => {
    setCurrentStep(prev => Math.max(prev - 1, 1));
  };

  const handleSubmit = async () => {
    if (!validateStep(currentStep)) return;
    
    setIsSubmitting(true);
    try {
      const slug = formData.businessName
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, '') // Remove special characters
        .replace(/\s+/g, '-') // Replace spaces with hyphens
        .replace(/-+/g, '-') // Replace multiple hyphens with single
        .trim(); // Remove leading/trailing spaces

      const vendorData = {
        name: formData.businessName,
        slug: slug,
        logoUrl: undefined,
        coverUrl: undefined,
        // Business Information
        businessType: formData.businessType,
        description: formData.description,
        phone: formData.phone,
        website: formData.website,
        // Contact Information
        contactName: formData.contactName,
        contactPosition: formData.contactPosition,
        contactEmail: formData.contactEmail,
        contactPhone: formData.contactPhone,
        // Business Address
        street: formData.street,
        city: formData.city,
        state: formData.state,
        country: formData.country,
        zipCode: formData.zipCode,
        // Business Details
        taxId: formData.taxId,
        businessLicense: formData.businessLicense,
        establishedYear: formData.establishedYear,
        employeeCount: formData.employeeCount,
        // Banking Information
        bankName: formData.bankName,
        accountHolder: formData.accountHolder,
        accountNumber: formData.accountNumber,
        routingNumber: formData.routingNumber,
        // Settings
        commissionRate: formData.commissionRate,
        autoApprove: formData.autoApprove,
        emailNotifications: formData.emailNotifications,
      };

      // Only add owner fields for new vendor creation
      if (!isEditMode) {
        (vendorData as any).ownerEmail = formData.email;
        (vendorData as any).ownerName = formData.contactName || formData.businessName + ' Owner';
        (vendorData as any).ownerPassword = 'TempPassword123!';
      }

      let response;
      if (isEditMode) {
        // Update existing vendor
        response = await fetch(`/api/admin/vendors/${vendorId}`, {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
          },
          credentials: 'include',
          body: JSON.stringify(vendorData),
        });
      } else {
        // Create new vendor
        response = await fetch('/api/admin/vendors', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          credentials: 'include',
          body: JSON.stringify(vendorData),
        });
      }

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || `Failed to ${isEditMode ? 'update' : 'create'} vendor`);
      }

      const data = await response.json();
      
      // Show success modal
      setModalType('success');
      setModalTitle(isEditMode ? 'Vendor Updated Successfully!' : 'Vendor Created Successfully!');
      setModalMessage(
        isEditMode 
          ? `"${formData.businessName}" has been updated with the new information.`
          : `"${formData.businessName}" has been added to your platform and is ready for business.`
      );
      setShowModal(true);
    } catch (error) {
      console.error(`${isEditMode ? 'Update' : 'Create'} vendor error:`, error);
      // Show error modal
      setModalType('error');
      setModalTitle(isEditMode ? 'Update Failed' : 'Creation Failed');
      setModalMessage(
        error instanceof Error 
          ? error.message 
          : `There was an error ${isEditMode ? 'updating' : 'creating'} the vendor. Please check your information and try again.`
      );
      setShowModal(true);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleModalClose = () => {
    setShowModal(false);
    if (modalType === 'success') {
      // Redirect to vendor list on success
      setTimeout(() => {
        window.location.href = '/admin/vendors';
      }, 500);
    }
  };

  // Loading state for edit mode
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading vendor data...</p>
        </div>
      </div>
    );
  }

  const renderStepIndicator = () => (
    <div className="mb-8">
      <div className="flex items-center justify-between">
        {steps.map((step, index) => (
          <div key={step.id} className="flex items-center">
            <div className={`flex items-center justify-center w-10 h-10 rounded-full border-2 ${
              currentStep >= step.id
                ? 'bg-blue-600 border-blue-600 text-white'
                : 'border-gray-300 text-gray-500'
            }`}>
              {currentStep > step.id ? (
                <CheckCircle className="h-6 w-6" />
              ) : (
                <span className="text-sm font-medium">{step.id}</span>
              )}
            </div>
            <div className="ml-3">
              <p className={`text-sm font-medium ${
                currentStep >= step.id ? 'text-blue-600' : 'text-gray-500'
              }`}>
                {step.title}
              </p>
              <p className="text-xs text-gray-500">{step.description}</p>
            </div>
            {index < steps.length - 1 && (
              <div className={`flex-1 mx-4 h-0.5 ${
                currentStep > step.id ? 'bg-blue-600' : 'bg-gray-300'
              }`} />
            )}
          </div>
        ))}
      </div>
    </div>
  );

  const renderStep1 = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Business Information</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Business Name *
            </label>
            <input
              type="text"
              value={formData.businessName}
              onChange={(e) => handleInputChange('businessName', e.target.value)}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                errors.businessName ? 'border-red-300' : 'border-gray-300'
              }`}
              placeholder="Enter business name"
            />
            {errors.businessName && (
              <p className="mt-1 text-sm text-red-600">{errors.businessName}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Business Type *
            </label>
            <select
              value={formData.businessType}
              onChange={(e) => handleInputChange('businessType', e.target.value)}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                errors.businessType ? 'border-red-300' : 'border-gray-300'
              }`}
            >
              <option value="">Select business type</option>
              {businessTypes.map(type => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
            {errors.businessType && (
              <p className="mt-1 text-sm text-red-600">{errors.businessType}</p>
            )}
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Business Description
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => handleInputChange('description', e.target.value)}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Describe your business..."
            />
          </div>
        </div>
      </div>

      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Contact Information</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Business Email *
            </label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => handleInputChange('email', e.target.value)}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                errors.email ? 'border-red-300' : 'border-gray-300'
              }`}
              placeholder="business@example.com"
            />
            {errors.email && (
              <p className="mt-1 text-sm text-red-600">{errors.email}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Business Phone *
            </label>
            <input
              type="tel"
              value={formData.phone}
              onChange={(e) => handleInputChange('phone', e.target.value)}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                errors.phone ? 'border-red-300' : 'border-gray-300'
              }`}
              placeholder={formData.country === 'Pakistan' ? '+92 3xx-xxx-xxxx' : '+1 (555) 123-4567'}
            />
            {errors.phone && (
              <p className="mt-1 text-sm text-red-600">{errors.phone}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Website
            </label>
            <input
              type="url"
              value={formData.website}
              onChange={(e) => handleInputChange('website', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="https://www.example.com"
            />
          </div>
        </div>
      </div>

      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Primary Contact</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Contact Name *
            </label>
            <input
              type="text"
              value={formData.contactName}
              onChange={(e) => handleInputChange('contactName', e.target.value)}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                errors.contactName ? 'border-red-300' : 'border-gray-300'
              }`}
              placeholder="John Smith"
            />
            {errors.contactName && (
              <p className="mt-1 text-sm text-red-600">{errors.contactName}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Position
            </label>
            <input
              type="text"
              value={formData.contactPosition}
              onChange={(e) => handleInputChange('contactPosition', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Sales Manager"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Contact Email
            </label>
            <input
              type="email"
              value={formData.contactEmail}
              onChange={(e) => handleInputChange('contactEmail', e.target.value)}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                errors.contactEmail ? 'border-red-300' : 'border-gray-300'
              }`}
              placeholder="john@example.com"
            />
            {errors.contactEmail && (
              <p className="mt-1 text-sm text-red-600">{errors.contactEmail}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Contact Phone
            </label>
            <input
              type="tel"
              value={formData.contactPhone}
              onChange={(e) => handleInputChange('contactPhone', e.target.value)}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                errors.contactPhone ? 'border-red-300' : 'border-gray-300'
              }`}
              placeholder={formData.country === 'Pakistan' ? '+92 3xx-xxx-xxxx' : '+1 (555) 123-4567'}
            />
            {errors.contactPhone && (
              <p className="mt-1 text-sm text-red-600">{errors.contactPhone}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  const renderStep2 = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Business Address</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Street Address *
            </label>
            <input
              type="text"
              value={formData.street}
              onChange={(e) => handleInputChange('street', e.target.value)}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                errors.street ? 'border-red-300' : 'border-gray-300'
              }`}
              placeholder="123 Business Street"
            />
            {errors.street && (
              <p className="mt-1 text-sm text-red-600">{errors.street}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              City *
            </label>
            {formData.country === 'Pakistan' ? (
              <select
                value={formData.city}
                onChange={(e) => handleInputChange('city', e.target.value)}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors.city ? 'border-red-300' : 'border-gray-300'
                }`}
              >
                <option value="">Select city</option>
                {pakistaniCities.map(city => (
                  <option key={city} value={city}>{city}</option>
                ))}
                <option value="Other">Other (specify in address)</option>
              </select>
            ) : (
              <input
                type="text"
                value={formData.city}
                onChange={(e) => handleInputChange('city', e.target.value)}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors.city ? 'border-red-300' : 'border-gray-300'
                }`}
                placeholder="Enter city name"
              />
            )}
            {errors.city && (
              <p className="mt-1 text-sm text-red-600">{errors.city}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              State/Province *
            </label>
            {formData.country === 'Pakistan' ? (
              <select
                value={formData.state}
                onChange={(e) => handleInputChange('state', e.target.value)}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors.state ? 'border-red-300' : 'border-gray-300'
                }`}
              >
                <option value="">Select province</option>
                {pakistaniProvinces.map(province => (
                  <option key={province} value={province}>{province}</option>
                ))}
              </select>
            ) : (
              <input
                type="text"
                value={formData.state}
                onChange={(e) => handleInputChange('state', e.target.value)}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors.state ? 'border-red-300' : 'border-gray-300'
                }`}
                placeholder="Enter state/province"
              />
            )}
            {errors.state && (
              <p className="mt-1 text-sm text-red-600">{errors.state}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Country *
            </label>
            <select
              value={formData.country}
              onChange={(e) => handleInputChange('country', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              {countries.map(country => (
                <option key={country} value={country}>{country}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              ZIP/Postal Code *
            </label>
            <input
              type="text"
              value={formData.zipCode}
              onChange={(e) => handleInputChange('zipCode', e.target.value)}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                errors.zipCode ? 'border-red-300' : 'border-gray-300'
              }`}
              placeholder={formData.country === 'Pakistan' ? '75500 (5 digits)' : 'Enter postal code'}
            />
            {errors.zipCode && (
              <p className="mt-1 text-sm text-red-600">{errors.zipCode}</p>
            )}
          </div>
        </div>
      </div>

      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Legal Information (Optional)</h3>
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
          <div className="flex items-start space-x-2">
            <Info className="h-5 w-5 text-blue-600 mt-0.5" />
            <div>
              <p className="text-sm text-blue-800">
                Legal information is optional but recommended for better verification and trust.
              </p>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Tax ID / NTN
            </label>
            <input
              type="text"
              value={formData.taxId}
              onChange={(e) => handleInputChange('taxId', e.target.value)}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                errors.taxId ? 'border-red-300' : 'border-gray-300'
              }`}
              placeholder="1234567-8"
            />
            {errors.taxId && (
              <p className="mt-1 text-sm text-red-600">{errors.taxId}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Business License Number
            </label>
            <input
              type="text"
              value={formData.businessLicense}
              onChange={(e) => handleInputChange('businessLicense', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="BL123456789"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Year Established
            </label>
            <input
              type="number"
              value={formData.establishedYear}
              onChange={(e) => handleInputChange('establishedYear', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="2020"
              min="1900"
              max={new Date().getFullYear()}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Number of Employees
            </label>
            <select
              value={formData.employeeCount}
              onChange={(e) => handleInputChange('employeeCount', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">Select employee count</option>
              <option value="1-10">1-10</option>
              <option value="11-50">11-50</option>
              <option value="51-200">51-200</option>
              <option value="201-500">201-500</option>
              <option value="500+">500+</option>
            </select>
          </div>
        </div>
      </div>
    </div>
  );

  const renderStep3 = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Banking Information</h3>
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
          <div className="flex items-start space-x-2">
            <Info className="h-5 w-5 text-blue-600 mt-0.5" />
            <div>
              <p className="text-sm text-blue-800">
                Banking information is required for commission payments. All data is encrypted and secure.
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Bank Name *
            </label>
            <input
              type="text"
              value={formData.bankName}
              onChange={(e) => handleInputChange('bankName', e.target.value)}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                errors.bankName ? 'border-red-300' : 'border-gray-300'
              }`}
              placeholder="Habib Bank Limited"
            />
            {errors.bankName && (
              <p className="mt-1 text-sm text-red-600">{errors.bankName}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Account Holder Name *
            </label>
            <input
              type="text"
              value={formData.accountHolder}
              onChange={(e) => handleInputChange('accountHolder', e.target.value)}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                errors.accountHolder ? 'border-red-300' : 'border-gray-300'
              }`}
              placeholder="Business Name (Pvt) Ltd"
            />
            {errors.accountHolder && (
              <p className="mt-1 text-sm text-red-600">{errors.accountHolder}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Account Number *
            </label>
            <div className="relative">
              <input
                type={showBankDetails ? 'text' : 'password'}
                value={formData.accountNumber}
                onChange={(e) => handleInputChange('accountNumber', e.target.value)}
                className={`w-full px-3 py-2 pr-10 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors.accountNumber ? 'border-red-300' : 'border-gray-300'
                }`}
                placeholder="1234567890123456"
              />
              <button
                type="button"
                onClick={() => setShowBankDetails(!showBankDetails)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                {showBankDetails ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {errors.accountNumber && (
              <p className="mt-1 text-sm text-red-600">{errors.accountNumber}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Routing Number *
            </label>
            <input
              type="text"
              value={formData.routingNumber}
              onChange={(e) => handleInputChange('routingNumber', e.target.value)}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                errors.routingNumber ? 'border-red-300' : 'border-gray-300'
              }`}
              placeholder="011002550"
            />
            {errors.routingNumber && (
              <p className="mt-1 text-sm text-red-600">{errors.routingNumber}</p>
            )}
          </div>
        </div>
      </div>

      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Commission Settings</h3>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Commission Plan
            </label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {commissionPlans.map(plan => (
                <div
                  key={plan.id}
                  className={`border rounded-lg p-4 cursor-pointer transition-colors ${
                    formData.commissionPlan === plan.id
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                  onClick={() => {
                    handleInputChange('commissionPlan', plan.id);
                    if (plan.id !== 'custom') {
                      handleInputChange('commissionRate', plan.rate);
                    }
                  }}
                >
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-medium text-gray-900">{plan.name}</h4>
                    {plan.id !== 'custom' && (
                      <span className="text-lg font-bold text-green-600">{plan.rate}%</span>
                    )}
                  </div>
                  <p className="text-sm text-gray-600">{plan.description}</p>
                </div>
              ))}
            </div>
          </div>

          {formData.commissionPlan === 'custom' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Custom Commission Rate (%)
              </label>
              <input
                type="number"
                min="0"
                max="100"
                step="0.1"
                value={formData.commissionRate}
                onChange={(e) => handleInputChange('commissionRate', parseFloat(e.target.value) || 0)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="10"
              />
            </div>
          )}
        </div>
      </div>

      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Additional Settings</h3>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {isEditMode ? 'Vendor Status' : 'Initial Status'}
            </label>
            <select
              value={formData.status}
              onChange={(e) => handleInputChange('status', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="Pending">Pending (requires approval)</option>
              <option value="Active">Active (immediately active)</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>

          <div className="space-y-3">
            <div className="flex items-center">
              <input
                type="checkbox"
                id="autoApprove"
                checked={formData.autoApprove}
                onChange={(e) => handleInputChange('autoApprove', e.target.checked)}
                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <label htmlFor="autoApprove" className="ml-2 text-sm text-gray-700">
                Auto-approve vendor products
              </label>
            </div>

            <div className="flex items-center">
              <input
                type="checkbox"
                id="emailNotifications"
                checked={formData.emailNotifications}
                onChange={(e) => handleInputChange('emailNotifications', e.target.checked)}
                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <label htmlFor="emailNotifications" className="ml-2 text-sm text-gray-700">
                Send email notifications
              </label>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderStep4 = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Document Upload (Optional)</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {Object.entries({
            businessLicense: 'Business License',
            taxCertificate: 'Tax Certificate',
            bankStatement: 'Bank Statement',
            identity: 'Identity Document'
          }).map(([key, label]) => (
            <div key={key}>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {label}
              </label>
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                <Upload className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                <p className="text-sm text-gray-600 mb-2">
                  Drop files here or click to upload
                </p>
                <input
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={(e) => handleFileUpload(key as keyof VendorFormData['documents'], e.target.files?.[0] || null)}
                  className="hidden"
                  id={`file-${key}`}
                />
                <label
                  htmlFor={`file-${key}`}
                  className="inline-flex items-center px-3 py-2 border border-gray-300 rounded-md text-sm bg-white hover:bg-gray-50 cursor-pointer"
                >
                  Choose File
                </label>
                {formData.documents[key as keyof VendorFormData['documents']] && (
                  <div className="mt-2 flex items-center justify-center space-x-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <span className="text-sm text-green-600">
                      {formData.documents[key as keyof VendorFormData['documents']]?.name}
                    </span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Review Information</h3>
        <div className="bg-gray-50 rounded-lg p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-medium text-gray-900 mb-2">Business Information</h4>
              <dl className="space-y-1 text-sm">
                <div className="flex justify-between">
                  <dt className="text-gray-600">Name:</dt>
                  <dd className="text-gray-900">{formData.businessName}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-gray-600">Type:</dt>
                  <dd className="text-gray-900">{formData.businessType}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-gray-600">Email:</dt>
                  <dd className="text-gray-900">{formData.email}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-gray-600">Phone:</dt>
                  <dd className="text-gray-900">{formData.phone}</dd>
                </div>
              </dl>
            </div>

            <div>
              <h4 className="font-medium text-gray-900 mb-2">Commission & Status</h4>
              <dl className="space-y-1 text-sm">
                <div className="flex justify-between">
                  <dt className="text-gray-600">Plan:</dt>
                  <dd className="text-gray-900">
                    {commissionPlans.find(p => p.id === formData.commissionPlan)?.name}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-gray-600">Rate:</dt>
                  <dd className="text-gray-900">{formData.commissionRate}%</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-gray-600">Status:</dt>
                  <dd className="text-gray-900">{formData.status}</dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button 
                onClick={() => window.history.back()}
                className="flex items-center space-x-2 text-gray-600 hover:text-gray-900"
              >
                <ArrowLeft className="h-5 w-5" />
                <span>Back to Vendors</span>
              </button>
            </div>
            <div className="flex items-center space-x-3">
              <button className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">
                Save as Draft
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="p-6">
        {/* Page Header */}
        <div className="mb-8">
          <div className="flex items-center space-x-3 mb-2">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              {isEditMode ? <Edit className="h-6 w-6 text-blue-600" /> : <Store className="h-6 w-6 text-blue-600" />}
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                {isEditMode ? `Edit Vendor: ${formData.businessName}` : 'Add New Vendor'}
              </h1>
              <p className="text-gray-600">
                {isEditMode ? 'Update vendor information and settings' : 'Create a new vendor account on your platform'}
              </p>
            </div>
          </div>
        </div>

        {/* Form Container */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200">
          <div className="p-6">
            {renderStepIndicator()}

            <div className="mt-8">
              {currentStep === 1 && renderStep1()}
              {currentStep === 2 && renderStep2()}
              {currentStep === 3 && renderStep3()}
              {currentStep === 4 && renderStep4()}
            </div>

            {/* Navigation Buttons */}
            <div className="flex items-center justify-between mt-8 pt-6 border-t border-gray-200">
              <button
                onClick={handlePrevious}
                disabled={currentStep === 1}
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Previous
              </button>

              <div className="flex items-center space-x-3">
                {currentStep < 4 ? (
                  <button
                    onClick={handleNext}
                    className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                  >
                    Next
                  </button>
                ) : (
                  <button
                    onClick={handleSubmit}
                    disabled={isSubmitting}
                    className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                  >
                    {isSubmitting ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                        <span>{isEditMode ? 'Updating...' : 'Creating...'}</span>
                      </>
                    ) : (
                      <>
                        <Save className="h-4 w-4" />
                        <span>{isEditMode ? 'Update Vendor' : 'Create Vendor'}</span>
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Success/Error Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50 flex items-center justify-center">
          <div className="relative bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
            <div className="p-6">
              {/* Modal Header */}
              <div className="flex items-center justify-center mb-4">
                <div className={`w-16 h-16 rounded-full flex items-center justify-center ${
                  modalType === 'success' ? 'bg-green-100' : 'bg-red-100'
                }`}>
                  {modalType === 'success' ? (
                    <CheckCircle className="h-8 w-8 text-green-600" />
                  ) : (
                    <AlertCircle className="h-8 w-8 text-red-600" />
                  )}
                </div>
              </div>

              {/* Modal Content */}
              <div className="text-center">
                <h3 className={`text-lg font-semibold mb-2 ${
                  modalType === 'success' ? 'text-green-900' : 'text-red-900'
                }`}>
                  {modalTitle}
                </h3>
                <p className="text-gray-600 mb-6">
                  {modalMessage}
                </p>
              </div>

              {/* Modal Actions */}
              <div className="flex justify-center space-x-3">
                {modalType === 'success' ? (
                  <>
                    <button
                      onClick={handleModalClose}
                      className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 focus:ring-2 focus:ring-green-500 focus:ring-offset-2"
                    >
                      Go to Vendors
                    </button>
                    <button
                      onClick={() => {
                        setShowModal(false);
                        setCurrentStep(1);
                        // Reset form for new vendor
                        if (!isEditMode) {
                          setFormData({
                            businessName: '',
                            businessType: '',
                            description: '',
                            email: '',
                            phone: '',
                            website: '',
                            contactName: '',
                            contactPosition: '',
                            contactEmail: '',
                            contactPhone: '',
                            street: '',
                            city: '',
                            state: '',
                            country: 'Pakistan',
                            zipCode: '',
                            taxId: '',
                            businessLicense: '',
                            establishedYear: '',
                            employeeCount: '',
                            bankName: '',
                            accountHolder: '',
                            accountNumber: '',
                            routingNumber: '',
                            commissionRate: 8,
                            commissionPlan: 'standard',
                            status: 'Pending',
                            autoApprove: false,
                            emailNotifications: true,
                            documents: {
                              businessLicense: null,
                              taxCertificate: null,
                              bankStatement: null,
                              identity: null
                            }
                          });
                        }
                      }}
                      className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
                    >
                      {isEditMode ? 'Continue Editing' : 'Add Another'}
                    </button>
                  </>
                ) : (
                  <button
                    onClick={() => setShowModal(false)}
                    className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
                  >
                    Try Again
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

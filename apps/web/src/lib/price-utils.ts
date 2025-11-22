/**
 * Utility functions for handling price conversions
 */

/**
 * Safely parse price strings to numbers
 * Handles formats like: "PKR 1,500", "$100", "1500", etc.
 */
export const parsePrice = (priceStr: string | number): number => {
  // If already a number, return as is
  if (typeof priceStr === 'number') return priceStr;
  
  // If not a string, return 0
  if (typeof priceStr !== 'string') return 0;
  
  // Remove currency symbols, commas, and spaces, then parse
  const cleaned = priceStr.replace(/[PKR$₨,\s]/gi, '');
  const parsed = parseFloat(cleaned) || 0;
  return parsed;
};

/**
 * Format a number as a price string with Pakistani Rupees
 * Safely handles undefined/null/NaN values
 */
export const formatPrice = (price: number | undefined | null | string): string => {
  // Handle undefined, null, or empty values
  if (price === undefined || price === null || price === '') {
    return 'Price not set';
  }
  
  // Convert to number if it's a string
  const numericPrice = typeof price === 'string' ? parseFloat(price) : price;
  
  // Check if it's a valid number
  if (isNaN(numericPrice) || !isFinite(numericPrice)) {
    return 'Price not set';
  }
  
  return `Rs. ${numericPrice.toLocaleString()}`;
};

/**
 * Format a number as a price string with currency symbol
 * Safely handles undefined/null/NaN values
 */
export const formatPriceWithSymbol = (price: number | undefined | null | string, currency: 'PKR' | 'USD' = 'PKR'): string => {
  // Handle undefined, null, or empty values
  if (price === undefined || price === null || price === '') {
    return 'Price not set';
  }
  
  // Convert to number if it's a string
  const numericPrice = typeof price === 'string' ? parseFloat(price) : price;
  
  // Check if it's a valid number
  if (isNaN(numericPrice) || !isFinite(numericPrice)) {
    return 'Price not set';
  }
  
  const symbol = currency === 'PKR' ? 'Rs.' : '$';
  return `${symbol} ${numericPrice.toLocaleString()}`;
};

/**
 * Safe currency formatter using Intl.NumberFormat
 * Handles undefined/null/NaN values gracefully
 */
export const formatCurrency = (amount: number | undefined | null | string): string => {
  // Handle undefined, null, or empty values
  if (amount === undefined || amount === null || amount === '') {
    return 'Price not set';
  }
  
  // Convert to number if it's a string
  const numericAmount = typeof amount === 'string' ? parseFloat(amount) : amount;
  
  // Check if it's a valid number
  if (isNaN(numericAmount) || !isFinite(numericAmount)) {
    return 'Price not set';
  }
  
  return new Intl.NumberFormat('en-PK', {
    style: 'currency',
    currency: 'PKR',
    minimumFractionDigits: 0,
  }).format(numericAmount);
};

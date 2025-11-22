import { v4 as uuidv4 } from 'uuid';

export class SKUGenerator {
  static generateSKU(productName: string, vendorId: string): string {
    // Extract first 3 characters of product name (alphanumeric only)
    const productPrefix = productName
      .replace(/[^a-zA-Z0-9]/g, '')
      .substring(0, 3)
      .toUpperCase()
      .padEnd(3, 'X');

    // Extract first 3 characters of vendor ID
    const vendorPrefix = vendorId
      .replace(/[^a-zA-Z0-9]/g, '')
      .substring(0, 3)
      .toUpperCase();

    // Generate random 4-digit number
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);

    return `${productPrefix}${vendorPrefix}${randomSuffix}`;
  }

  static generateUniqueSKU(): string {
    // Generate a unique SKU using timestamp and random string
    const timestamp = Date.now().toString(36).toUpperCase();
    const random = Math.random().toString(36).substring(2, 5).toUpperCase();
    return `SKU${timestamp}${random}`;
  }
}

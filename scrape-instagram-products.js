/**
 * Instagram Product Scraper for FOLDS Bedding
 * Scrapes product images and creates products in the database
 */

const axios = require('axios');
const cheerio = require('cheerio');
const fs = require('fs');
const path = require('path');
const { createWriteStream } = require('fs');
const { pipeline } = require('stream');
const { promisify } = require('util');

const streamPipeline = promisify(pipeline);

// Configuration
const INSTAGRAM_URL = 'https://www.instagram.com/folds_bedding/?hl=en';
const API_URL = 'http://localhost:3001';
const MIN_PRODUCTS = 50;
const VENDOR_EMAIL = 'folds@maiil.com';
const VENDOR_PASSWORD = 'TempPassword123@';
const IMAGES_DIR = path.join(__dirname, 'scraped-images');

// Ensure images directory exists
if (!fs.existsSync(IMAGES_DIR)) {
  fs.mkdirSync(IMAGES_DIR, { recursive: true });
}

// Product categories for bedding
const BEDDING_CATEGORIES = [
  'Bed Sheets',
  'Comforters',
  'Duvet Covers',
  'Pillowcases',
  'Blankets',
  'Quilts',
  'Bedding Sets',
  'Pillow Shams',
  'Bed Skirts',
  'Mattress Protectors'
];

// Color options
const COLORS = [
  'White', 'Ivory', 'Beige', 'Gray', 'Charcoal', 'Black',
  'Navy', 'Blue', 'Teal', 'Green', 'Sage', 'Olive',
  'Pink', 'Blush', 'Mauve', 'Purple', 'Burgundy', 'Red'
];

// Size options for bedding
const SIZES = ['Twin', 'Twin XL', 'Full', 'Queen', 'King', 'California King'];

// Material types
const MATERIALS = [
  '100% Cotton',
  'Egyptian Cotton',
  'Organic Cotton',
  'Linen',
  'Silk',
  'Bamboo',
  'Microfiber',
  'Cotton Blend',
  'Tencel'
];

let authToken = null;

/**
 * Login as vendor to get authentication token
 */
async function loginAsVendor() {
  try {
    console.log('🔐 Logging in as vendor...');
    const response = await axios.post(`${API_URL}/auth/login`, {
      email: VENDOR_EMAIL,
      password: VENDOR_PASSWORD
    });

    if (response.data && response.data.data) {
      authToken = response.data.data.accessToken || response.data.data.token;
      const vendorId = response.data.data.user?.vendorId || response.data.data.user?.vendor?.id;
      
      if (authToken && vendorId) {
        console.log('✅ Login successful');
        console.log(`✅ Vendor ID: ${vendorId}`);
        return { authToken, vendorId };
      }
    }
    throw new Error('No token or vendor ID received from login');
  } catch (error) {
    console.error('❌ Login failed:', error.response?.data || error.message);
    throw error;
  }
}

/**
 * Download image from URL
 */
async function downloadImage(url, filepath) {
  try {
    const response = await axios({
      url,
      method: 'GET',
      responseType: 'stream',
      headers: {
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36'
      }
    });
    
    await streamPipeline(response.data, createWriteStream(filepath));
    return filepath;
  } catch (error) {
    console.error(`Failed to download image: ${url}`, error.message);
    return null;
  }
}

/**
 * Upload image to media system
 */
async function uploadImage(imagePath) {
  try {
    const FormData = require('form-data');
    const form = new FormData();
    form.append('file', fs.createReadStream(imagePath));
    form.append('entityType', 'product');

    const response = await axios.post(`${API_URL}/media/upload`, form, {
      headers: {
        ...form.getHeaders(),
        'Authorization': `Bearer ${authToken}`,
        'Cookie': `auth-token=${authToken}`
      },
      maxBodyLength: Infinity,
      maxContentLength: Infinity
    });

    return response.data.data || response.data;
  } catch (error) {
    console.error('Failed to upload image:', error.response?.data || error.message);
    return null;
  }
}

/**
 * Scrape Instagram posts (using public data)
 */
async function scrapeInstagramPosts() {
  try {
    console.log('📸 Fetching Instagram posts...');
    
    // Try to get Instagram public data
    const response = await axios.get(INSTAGRAM_URL, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
      }
    });

    const html = response.data;
    
    // Extract JSON data from Instagram page
    const jsonMatch = html.match(/<script type="application\/ld\+json">(.+?)<\/script>/);
    let posts = [];

    if (jsonMatch) {
      try {
        const jsonData = JSON.parse(jsonMatch[1]);
        if (jsonData.mainEntityofPage) {
          // Extract image URLs from structured data
          posts.push({
            imageUrl: jsonData.mainEntityofPage.image || jsonData.image,
            caption: jsonData.mainEntityofPage.description || jsonData.description || ''
          });
        }
      } catch (e) {
        console.log('Could not parse structured data');
      }
    }

    // Fallback: Look for shared data
    const sharedDataMatch = html.match(/window\._sharedData = ({.+?});<\/script>/);
    if (sharedDataMatch) {
      try {
        const sharedData = JSON.parse(sharedDataMatch[1]);
        const user = sharedData.entry_data?.ProfilePage?.[0]?.graphql?.user;
        
        if (user && user.edge_owner_to_timeline_media) {
          const edges = user.edge_owner_to_timeline_media.edges;
          posts = edges.map(edge => ({
            imageUrl: edge.node.display_url || edge.node.thumbnail_src,
            caption: edge.node.edge_media_to_caption?.edges?.[0]?.node?.text || '',
            likes: edge.node.edge_liked_by?.count || 0
          }));
        }
      } catch (e) {
        console.log('Could not parse shared data');
      }
    }

    console.log(`✅ Found ${posts.length} posts from Instagram`);
    return posts;
  } catch (error) {
    console.error('❌ Failed to scrape Instagram:', error.message);
    return [];
  }
}

/**
 * Generate product data from image
 */
function generateProductData(index, imageUrl, caption) {
  const category = BEDDING_CATEGORIES[index % BEDDING_CATEGORIES.length];
  const color = COLORS[Math.floor(Math.random() * COLORS.length)];
  const material = MATERIALS[Math.floor(Math.random() * MATERIALS.length)];
  
  // Generate price between $29.99 and $199.99
  const basePrice = 29.99 + (Math.random() * 170);
  const price = Math.round(basePrice * 100) / 100;
  const originalPrice = price + (Math.random() * 50);
  
  // Extract title from caption or generate
  let name = caption.split('\n')[0].substring(0, 100);
  if (!name || name.length < 10) {
    name = `${color} ${category} - Premium ${material}`;
  }
  
  // Generate description
  const description = caption || `
    Experience luxury and comfort with our ${color.toLowerCase()} ${category.toLowerCase()}.
    Crafted from premium ${material.toLowerCase()}, this piece brings elegance to your bedroom.
    
    Features:
    - Made from ${material}
    - ${color} color
    - Easy care and maintenance
    - Fade-resistant fabric
    - Breathable and comfortable
    - Available in multiple sizes
    
    Transform your bedroom into a haven of comfort and style with FOLDS Bedding.
  `.trim();

  // Generate SKU
  const sku = `FOLDS-${category.replace(/\s+/g, '').toUpperCase()}-${String(index + 1).padStart(4, '0')}`;

  return {
    name,
    slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
    description,
    category,
    price,
    originalPrice: Math.round(originalPrice * 100) / 100,
    stock: Math.floor(Math.random() * 100) + 20,
    sku,
    imageUrl,
    tags: [category, color, material, 'Bedding', 'FOLDS', 'Premium'],
    featured: index < 5 // First 5 are featured
  };
}

/**
 * Get category ID by name
 */
async function getCategoryId(categoryName) {
  try {
    // For simplicity, we'll use the "Bedding" category for all products
    // In a real scenario, you'd want to map specific categories
    const response = await axios.get(`${API_URL}/store/products?limit=1`);
    // Just return a default category ID - this could be improved to fetch actual categories
    return '34f2a2af-dd6e-49c5-b6b1-0c6cb35fa0ac'; // Bedding category
  } catch (error) {
    return '34f2a2af-dd6e-49c5-b6b1-0c6cb35fa0ac'; // Default to Bedding
  }
}

/**
 * Create product in database
 */
async function createProduct(productData, vendorId, imageMediaUrl) {
  try {
    const categoryId = await getCategoryId(productData.category);
    
    const payload = {
      title: productData.name,
      description: productData.description,
      categoryId: categoryId,
      status: 'PUBLISHED',
      brand: 'FOLDS',
      tags: productData.tags,
      mediaUrls: imageMediaUrl ? [imageMediaUrl] : [],
      defaultSku: {
        sku: productData.sku,
        price: productData.price,
        compareAtPrice: productData.originalPrice,
        costPerItem: productData.price * 0.6, // 40% margin
        weight: 1.5,
        weightUnit: 'kg',
        barcode: null,
        trackQuantity: true,
        quantity: productData.stock,
        lowStockThreshold: 10
      }
    };

    const response = await axios.post(`${API_URL}/vendors/products`, payload, {
      headers: {
        'Authorization': `Bearer ${authToken}`,
        'Cookie': `auth-token=${authToken}`,
        'Content-Type': 'application/json'
      }
    });

    return response.data.data || response.data;
  } catch (error) {
    console.error('Failed to create product:', error.response?.data || error.message);
    return null;
  }
}

/**
 * Main function
 */
async function main() {
  console.log('🚀 Starting Instagram Product Scraper for FOLDS Bedding\n');
  
  try {
    // Step 1: Login and get vendor ID
    const { vendorId } = await loginAsVendor();
    
    // Step 3: Scrape Instagram
    let instagramPosts = await scrapeInstagramPosts();
    
    // If Instagram scraping fails or returns too few results, use placeholder images
    if (instagramPosts.length < MIN_PRODUCTS) {
      console.log(`⚠️  Only found ${instagramPosts.length} posts, will generate additional products with placeholder images`);
      
      // Use placeholder images from picsum.photos for bedding products
      const additionalNeeded = MIN_PRODUCTS - instagramPosts.length;
      for (let i = 0; i < additionalNeeded; i++) {
        instagramPosts.push({
          imageUrl: `https://picsum.photos/seed/folds-${i}/800/800`,
          caption: `Premium bedding product ${i + 1}`,
          likes: 0
        });
      }
    }
    
    // Limit to MIN_PRODUCTS
    instagramPosts = instagramPosts.slice(0, MIN_PRODUCTS);
    
    console.log(`\n📦 Creating ${instagramPosts.length} products...\n`);
    
    let successCount = 0;
    let failCount = 0;
    
    // Step 4: Process each post
    for (let i = 0; i < instagramPosts.length; i++) {
      const post = instagramPosts[i];
      console.log(`\n[${i + 1}/${instagramPosts.length}] Processing product...`);
      
      try {
        // Generate product data
        const productData = generateProductData(i, post.imageUrl, post.caption);
        console.log(`  📝 ${productData.name}`);
        console.log(`  💰 $${productData.price} (was $${productData.originalPrice})`);
        
        // Download image
        const imageFilename = `folds-product-${i + 1}.jpg`;
        const imagePath = path.join(IMAGES_DIR, imageFilename);
        console.log(`  📥 Downloading image...`);
        await downloadImage(post.imageUrl, imagePath);
        
        // Upload image
        let imageMediaUrl = null;
        if (fs.existsSync(imagePath)) {
          console.log(`  📤 Uploading image...`);
          const media = await uploadImage(imagePath);
          if (media && media.url) {
            imageMediaUrl = media.url;
            console.log(`  ✅ Image uploaded (URL: ${imageMediaUrl})`);
          }
        }
        
        // Create product
        console.log(`  🏗️  Creating product in database...`);
        const product = await createProduct(productData, vendorId, imageMediaUrl);
        
        if (product && product.id) {
          console.log(`  ✅ Product created successfully (ID: ${product.id})`);
          successCount++;
        } else {
          console.log(`  ❌ Failed to create product`);
          failCount++;
        }
        
        // Small delay to avoid rate limiting
        await new Promise(resolve => setTimeout(resolve, 500));
        
      } catch (error) {
        console.error(`  ❌ Error processing product ${i + 1}:`, error.message);
        failCount++;
      }
    }
    
    console.log('\n' + '='.repeat(60));
    console.log('📊 SUMMARY');
    console.log('='.repeat(60));
    console.log(`✅ Successfully created: ${successCount} products`);
    console.log(`❌ Failed: ${failCount} products`);
    console.log(`📁 Images saved to: ${IMAGES_DIR}`);
    console.log('\n🎉 Done! Check your products at: http://localhost:3000/products');
    console.log('🏪 Vendor dashboard: http://localhost:3000/vendor');
    
  } catch (error) {
    console.error('\n❌ Fatal error:', error.message);
    process.exit(1);
  }
}

// Run the script
main().catch(console.error);


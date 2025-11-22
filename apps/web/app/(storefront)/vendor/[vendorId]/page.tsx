'use client';

import { useParams } from 'next/navigation';
import { useState, useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { ProductDetailModal } from '@/components/product/product-detail-modal';
import { useCart } from '@/contexts/cart-context';
import { parsePrice } from '@/lib/price-utils';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

// Mock vendor data with unique themes
const vendorData = {
  'technova-electronics': {
    name: 'TechNova Electronics',
    description: 'Leading provider of cutting-edge electronics and innovative tech solutions',
    logo: 'https://via.placeholder.com/80x80/059669/ffffff?text=TN',
    logoIcon: '📱',
    rating: 4.9,
    productCount: 2847,
    years: 8,
    coverImage: '🌆',
    theme: {
      primary: 'blue',
      secondary: 'indigo',
      accent: 'cyan',
      bgGradient: 'from-blue-50 via-indigo-50 to-cyan-50',
      cardBg: 'bg-blue-50/50',
      textPrimary: 'text-blue-900',
      textSecondary: 'text-blue-700',
      buttonPrimary: 'bg-blue-600 hover:bg-blue-700',
      buttonSecondary: 'border-blue-300 text-blue-700 hover:bg-blue-50',
      accent1: 'bg-blue-500',
      accent2: 'bg-indigo-500',
      accent3: 'bg-cyan-500',
    },
    categories: [
      { id: 'smartphones', name: 'Smartphones', count: 245, icon: '📱' },
      { id: 'laptops', name: 'Laptops', count: 189, icon: '💻' },
      { id: 'headphones', name: 'Headphones', count: 167, icon: '🎧' },
      { id: 'smartwatches', name: 'Smart Watches', count: 98, icon: '⌚' },
      { id: 'cameras', name: 'Cameras', count: 156, icon: '📷' },
      { id: 'gaming', name: 'Gaming Gear', count: 234, icon: '🎮' },
      { id: 'accessories', name: 'Accessories', count: 567, icon: '🔌' },
    ],
    products: [
      // Smartphones (24 products)
      { id: 1, name: 'iPhone 15 Pro Max', price: '$1299', originalPrice: '$1399', rating: 4.9, reviews: 1247, image: '📱', category: 'smartphones', badge: 'New Arrival' },
      { id: 2, name: 'Samsung Galaxy S24 Ultra', price: '$1199', originalPrice: '$1299', rating: 4.8, reviews: 892, image: '📱', category: 'smartphones', badge: 'Best Seller' },
      { id: 3, name: 'Google Pixel 8 Pro', price: '$999', originalPrice: '$1099', rating: 4.7, reviews: 678, image: '📱', category: 'smartphones', badge: 'AI Camera' },
      { id: 4, name: 'OnePlus 12', price: '$799', originalPrice: '$899', rating: 4.6, reviews: 543, image: '📱', category: 'smartphones', badge: 'Fast Charging' },
      { id: 5, name: 'iPhone 15 Pro', price: '$1099', originalPrice: '$1199', rating: 4.8, reviews: 967, image: '📱', category: 'smartphones', badge: 'Popular' },
      { id: 6, name: 'Xiaomi 14 Ultra', price: '$1149', originalPrice: '$1249', rating: 4.7, reviews: 432, image: '📱', category: 'smartphones', badge: 'Camera Pro' },
      { id: 7, name: 'Samsung Galaxy S24+', price: '$999', originalPrice: '$1099', rating: 4.6, reviews: 756, image: '📱', category: 'smartphones', badge: 'Galaxy AI' },
      { id: 8, name: 'iPhone 15', price: '$899', originalPrice: '$999', rating: 4.7, reviews: 1123, image: '📱', category: 'smartphones', badge: 'Value Pick' },
      { id: 9, name: 'Google Pixel 8', price: '$699', originalPrice: '$799', rating: 4.5, reviews: 634, image: '📱', category: 'smartphones', badge: 'Pure Android' },
      { id: 10, name: 'OnePlus 12R', price: '$599', originalPrice: '$699', rating: 4.4, reviews: 445, image: '📱', category: 'smartphones', badge: 'Gaming' },
      { id: 11, name: 'Samsung Galaxy A55', price: '$449', originalPrice: '$499', rating: 4.3, reviews: 567, image: '📱', category: 'smartphones', badge: 'Mid-Range' },
      { id: 12, name: 'Motorola Edge 50 Pro', price: '$799', originalPrice: '$899', rating: 4.5, reviews: 234, image: '📱', category: 'smartphones', badge: 'Premium' },
      
      // Laptops (18 products)
      { id: 13, name: 'MacBook Pro M3', price: '$2199', originalPrice: '$2399', rating: 4.8, reviews: 892, image: '💻', category: 'laptops', badge: 'Best Seller' },
      { id: 14, name: 'MacBook Air M3', price: '$1399', originalPrice: '$1499', rating: 4.7, reviews: 743, image: '💻', category: 'laptops', badge: 'Ultra Thin' },
      { id: 15, name: 'Dell XPS 13', price: '$1199', originalPrice: '$1299', rating: 4.6, reviews: 556, image: '💻', category: 'laptops', badge: 'Compact' },
      { id: 16, name: 'HP Spectre x360', price: '$1299', originalPrice: '$1399', rating: 4.5, reviews: 423, image: '💻', category: 'laptops', badge: '2-in-1' },
      { id: 17, name: 'Lenovo ThinkPad X1', price: '$1599', originalPrice: '$1699', rating: 4.7, reviews: 678, image: '💻', category: 'laptops', badge: 'Business' },
      { id: 18, name: 'ASUS ROG Zephyrus', price: '$2499', originalPrice: '$2699', rating: 4.8, reviews: 334, image: '💻', category: 'laptops', badge: 'Gaming' },
      { id: 19, name: 'Surface Laptop 5', price: '$1299', originalPrice: '$1399', rating: 4.4, reviews: 445, image: '💻', category: 'laptops', badge: 'Microsoft' },
      { id: 20, name: 'MacBook Pro 14"', price: '$1999', originalPrice: '$2199', rating: 4.8, reviews: 567, image: '💻', category: 'laptops', badge: 'Pro Display' },
      { id: 21, name: 'Razer Blade 15', price: '$2299', originalPrice: '$2499', rating: 4.6, reviews: 289, image: '💻', category: 'laptops', badge: 'RGB Gaming' },
      { id: 22, name: 'LG Gram 17', price: '$1699', originalPrice: '$1799', rating: 4.5, reviews: 234, image: '💻', category: 'laptops', badge: 'Lightweight' },
      
      // Headphones (15 products)
      { id: 23, name: 'AirPods Pro 3', price: '$299', originalPrice: '$349', rating: 4.9, reviews: 2156, image: '🎧', category: 'headphones', badge: 'Top Rated' },
      { id: 24, name: 'Sony WH-1000XM5', price: '$399', originalPrice: '$449', rating: 4.8, reviews: 1543, image: '🎧', category: 'headphones', badge: 'Noise Canceling' },
      { id: 25, name: 'Bose QuietComfort', price: '$349', originalPrice: '$399', rating: 4.7, reviews: 1234, image: '🎧', category: 'headphones', badge: 'Comfort' },
      { id: 26, name: 'Sennheiser HD 660S2', price: '$599', originalPrice: '$699', rating: 4.9, reviews: 445, image: '🎧', category: 'headphones', badge: 'Audiophile' },
      { id: 27, name: 'Audio-Technica ATH-M50x', price: '$149', originalPrice: '$199', rating: 4.6, reviews: 1876, image: '🎧', category: 'headphones', badge: 'Studio' },
      { id: 28, name: 'Beats Studio Pro', price: '$349', originalPrice: '$399', rating: 4.5, reviews: 678, image: '🎧', category: 'headphones', badge: 'Bass Heavy' },
      { id: 29, name: 'AirPods Max', price: '$549', originalPrice: '$599', rating: 4.7, reviews: 743, image: '🎧', category: 'headphones', badge: 'Premium' },
      { id: 30, name: 'Jabra Elite 85h', price: '$199', originalPrice: '$249', rating: 4.4, reviews: 556, image: '🎧', category: 'headphones', badge: 'Business' },
      
      // Smart Watches (12 products)
      { id: 31, name: 'Apple Watch Ultra 2', price: '$799', originalPrice: '$899', rating: 4.7, reviews: 634, image: '⌚', category: 'smartwatches', badge: 'Premium' },
      { id: 32, name: 'Apple Watch Series 9', price: '$429', originalPrice: '$479', rating: 4.6, reviews: 892, image: '⌚', category: 'smartwatches', badge: 'Popular' },
      { id: 33, name: 'Samsung Galaxy Watch 6', price: '$329', originalPrice: '$379', rating: 4.5, reviews: 567, image: '⌚', category: 'smartwatches', badge: 'Android' },
      { id: 34, name: 'Garmin Fenix 7', price: '$699', originalPrice: '$799', rating: 4.8, reviews: 334, image: '⌚', category: 'smartwatches', badge: 'Outdoor' },
      { id: 35, name: 'Fitbit Sense 2', price: '$249', originalPrice: '$299', rating: 4.3, reviews: 445, image: '⌚', category: 'smartwatches', badge: 'Health' },
      { id: 36, name: 'Amazfit GTR 4', price: '$199', originalPrice: '$249', rating: 4.4, reviews: 289, image: '⌚', category: 'smartwatches', badge: 'Long Battery' },
      
      // Cameras (15 products)
      { id: 37, name: 'Canon EOS R5', price: '$3899', originalPrice: '$4299', rating: 4.9, reviews: 543, image: '📷', category: 'cameras', badge: 'Professional' },
      { id: 38, name: 'Sony A7R V', price: '$3999', originalPrice: '$4399', rating: 4.8, reviews: 234, image: '📷', category: 'cameras', badge: 'High Resolution' },
      { id: 39, name: 'Nikon Z9', price: '$5499', originalPrice: '$5999', rating: 4.9, reviews: 178, image: '📷', category: 'cameras', badge: 'Flagship' },
      { id: 40, name: 'Canon EOS R6 Mark II', price: '$2499', originalPrice: '$2799', rating: 4.7, reviews: 445, image: '📷', category: 'cameras', badge: 'Video Pro' },
      { id: 41, name: 'Sony A7 IV', price: '$2299', originalPrice: '$2499', rating: 4.6, reviews: 667, image: '📷', category: 'cameras', badge: 'Hybrid' },
      { id: 42, name: 'Fujifilm X-T5', price: '$1699', originalPrice: '$1899', rating: 4.8, reviews: 356, image: '📷', category: 'cameras', badge: 'Retro Style' },
      { id: 43, name: 'Canon EOS R8', price: '$1499', originalPrice: '$1699', rating: 4.5, reviews: 289, image: '📷', category: 'cameras', badge: 'Compact Full Frame' },
      { id: 44, name: 'Sony A6700', price: '$1399', originalPrice: '$1549', rating: 4.6, reviews: 223, image: '📷', category: 'cameras', badge: 'APS-C' },
      
      // Gaming (18 products)
      { id: 45, name: 'PlayStation 5 Pro', price: '$699', originalPrice: '$799', rating: 4.8, reviews: 1876, image: '🎮', category: 'gaming', badge: 'Gaming' },
      { id: 46, name: 'Xbox Series X', price: '$499', originalPrice: '$599', rating: 4.7, reviews: 1234, image: '🎮', category: 'gaming', badge: 'Power' },
      { id: 47, name: 'Nintendo Switch OLED', price: '$349', originalPrice: '$399', rating: 4.6, reviews: 2345, image: '🎮', category: 'gaming', badge: 'Portable' },
      { id: 48, name: 'Steam Deck', price: '$649', originalPrice: '$699', rating: 4.5, reviews: 892, image: '🎮', category: 'gaming', badge: 'PC Gaming' },
      { id: 49, name: 'ASUS ROG Ally', price: '$699', originalPrice: '$799', rating: 4.4, reviews: 445, image: '🎮', category: 'gaming', badge: 'Windows Handheld' },
      { id: 50, name: 'Razer Wolverine V2 Pro', price: '$249', originalPrice: '$299', rating: 4.7, reviews: 334, image: '🎮', category: 'gaming', badge: 'Pro Controller' },
      { id: 51, name: 'Logitech G Pro X Superlight', price: '$149', originalPrice: '$199', rating: 4.8, reviews: 567, image: '🎮', category: 'gaming', badge: 'Esports' },
      { id: 52, name: 'SteelSeries Apex Pro TKL', price: '$199', originalPrice: '$249', rating: 4.6, reviews: 289, image: '🎮', category: 'gaming', badge: 'Mechanical' },
      
      // Accessories (20 products)
      { id: 53, name: 'Anker PowerCore 10000', price: '$39', originalPrice: '$49', rating: 4.5, reviews: 3456, image: '🔌', category: 'accessories', badge: 'Portable' },
      { id: 54, name: 'Belkin 3-in-1 Wireless Charger', price: '$149', originalPrice: '$199', rating: 4.4, reviews: 892, image: '🔌', category: 'accessories', badge: 'MagSafe' },
      { id: 55, name: 'Apple USB-C to Lightning Cable', price: '$19', originalPrice: '$29', rating: 4.3, reviews: 1234, image: '🔌', category: 'accessories', badge: 'Official' },
      { id: 56, name: 'Samsung 65W Fast Charger', price: '$49', originalPrice: '$59', rating: 4.6, reviews: 567, image: '🔌', category: 'accessories', badge: 'Super Fast' },
      { id: 57, name: 'Peak Design Everyday Backpack', price: '$279', originalPrice: '$329', rating: 4.8, reviews: 445, image: '🔌', category: 'accessories', badge: 'Photography' },
      { id: 58, name: 'Rode PodMic USB', price: '$199', originalPrice: '$249', rating: 4.7, reviews: 234, image: '🔌', category: 'accessories', badge: 'Podcasting' },
      { id: 59, name: 'Elgato Stream Deck', price: '$149', originalPrice: '$179', rating: 4.6, reviews: 356, image: '🔌', category: 'accessories', badge: 'Streaming' },
      { id: 60, name: 'CalDigit TS3 Plus', price: '$249', originalPrice: '$299', rating: 4.8, reviews: 178, image: '🔌', category: 'accessories', badge: 'Thunderbolt' },
    ]
  },
  'luxe-fashion': {
    name: 'Luxe Fashion House',
    description: 'Curated luxury fashion from emerging and established designers worldwide',
    logo: 'https://via.placeholder.com/80x80/0d9488/ffffff?text=LF',
    logoIcon: '👗',
    rating: 4.8,
    productCount: 1234,
    years: 12,
    coverImage: '✨',
    theme: {
      primary: 'pink',
      secondary: 'rose',
      accent: 'purple',
      bgGradient: 'from-pink-50 via-rose-50 to-purple-50',
      cardBg: 'bg-pink-50/50',
      textPrimary: 'text-pink-900',
      textSecondary: 'text-pink-700',
      buttonPrimary: 'bg-pink-600 hover:bg-pink-700',
      buttonSecondary: 'border-pink-300 text-pink-700 hover:bg-pink-50',
      accent1: 'bg-pink-500',
      accent2: 'bg-rose-500',
      accent3: 'bg-purple-500',
    },
    categories: [
      { id: 'dresses', name: 'Dresses', count: 145, icon: '👗' },
      { id: 'shoes', name: 'Shoes', count: 289, icon: '👠' },
      { id: 'bags', name: 'Handbags', count: 167, icon: '👜' },
      { id: 'jewelry', name: 'Jewelry', count: 98, icon: '💍' },
      { id: 'mens', name: 'Men\'s Fashion', count: 234, icon: '👔' },
      { id: 'accessories', name: 'Accessories', count: 301, icon: '🕶️' },
    ],
    products: [
      // Dresses (15 products)
      { id: 1, name: 'Designer Evening Dress', price: '$899', originalPrice: '$1299', rating: 4.9, reviews: 247, image: '👗', category: 'dresses', badge: 'Exclusive' },
      { id: 2, name: 'Silk Maxi Dress', price: '$649', originalPrice: '$899', rating: 4.8, reviews: 189, image: '👗', category: 'dresses', badge: 'Silk' },
      { id: 3, name: 'Cocktail Party Dress', price: '$549', originalPrice: '$749', rating: 4.7, reviews: 156, image: '👗', category: 'dresses', badge: 'Party' },
      { id: 4, name: 'Vintage Inspired Dress', price: '$429', originalPrice: '$599', rating: 4.6, reviews: 234, image: '👗', category: 'dresses', badge: 'Vintage' },
      { id: 5, name: 'Luxury Wedding Dress', price: '$2499', originalPrice: '$3299', rating: 4.9, reviews: 67, image: '👗', category: 'dresses', badge: 'Bridal' },
      { id: 6, name: 'Summer Floral Dress', price: '$299', originalPrice: '$449', rating: 4.5, reviews: 345, image: '👗', category: 'dresses', badge: 'Summer' },
      { id: 7, name: 'Business Professional Dress', price: '$399', originalPrice: '$549', rating: 4.6, reviews: 178, image: '👗', category: 'dresses', badge: 'Professional' },
      { id: 8, name: 'Designer Gown', price: '$1299', originalPrice: '$1799', rating: 4.8, reviews: 89, image: '👗', category: 'dresses', badge: 'Red Carpet' },
      
      // Shoes (18 products)
      { id: 9, name: 'Luxury Leather Heels', price: '$549', originalPrice: '$699', rating: 4.8, reviews: 392, image: '👠', category: 'shoes', badge: 'Designer' },
      { id: 10, name: 'Italian Leather Boots', price: '$799', originalPrice: '$999', rating: 4.9, reviews: 245, image: '👠', category: 'shoes', badge: 'Italian' },
      { id: 11, name: 'Designer Sneakers', price: '$450', originalPrice: '$650', rating: 4.6, reviews: 567, image: '👠', category: 'shoes', badge: 'Luxury Sneakers' },
      { id: 12, name: 'Silk Evening Pumps', price: '$650', originalPrice: '$850', rating: 4.7, reviews: 178, image: '👠', category: 'shoes', badge: 'Evening' },
      { id: 13, name: 'Handcrafted Loafers', price: '$549', originalPrice: '$749', rating: 4.8, reviews: 234, image: '👠', category: 'shoes', badge: 'Handmade' },
      { id: 14, name: 'Designer Sandals', price: '$399', originalPrice: '$549', rating: 4.5, reviews: 345, image: '👠', category: 'shoes', badge: 'Summer' },
      { id: 15, name: 'Luxury Ankle Boots', price: '$699', originalPrice: '$899', rating: 4.7, reviews: 167, image: '👠', category: 'shoes', badge: 'Ankle Boots' },
      { id: 16, name: 'Platform Heels', price: '$449', originalPrice: '$649', rating: 4.4, reviews: 289, image: '👠', category: 'shoes', badge: 'Platform' },
      
      // Handbags (12 products)
      { id: 17, name: 'Premium Handbag', price: '$1299', originalPrice: '$1699', rating: 4.9, reviews: 156, image: '👜', category: 'bags', badge: 'Limited Edition' },
      { id: 18, name: 'Designer Tote Bag', price: '$899', originalPrice: '$1199', rating: 4.8, reviews: 234, image: '👜', category: 'bags', badge: 'Tote' },
      { id: 19, name: 'Luxury Clutch', price: '$549', originalPrice: '$749', rating: 4.7, reviews: 178, image: '👜', category: 'bags', badge: 'Evening' },
      { id: 20, name: 'Crossbody Designer Bag', price: '$649', originalPrice: '$849', rating: 4.6, reviews: 189, image: '👜', category: 'bags', badge: 'Crossbody' },
      { id: 21, name: 'Italian Leather Satchel', price: '$999', originalPrice: '$1299', rating: 4.8, reviews: 123, image: '👜', category: 'bags', badge: 'Italian Leather' },
      { id: 22, name: 'Vintage Style Purse', price: '$449', originalPrice: '$649', rating: 4.5, reviews: 267, image: '👜', category: 'bags', badge: 'Vintage' },
      
      // Jewelry (15 products)
      { id: 23, name: 'Diamond Tennis Bracelet', price: '$2999', originalPrice: '$3999', rating: 4.9, reviews: 89, image: '💍', category: 'jewelry', badge: 'Diamond' },
      { id: 24, name: 'Gold Statement Necklace', price: '$1299', originalPrice: '$1699', rating: 4.8, reviews: 156, image: '💍', category: 'jewelry', badge: 'Gold' },
      { id: 25, name: 'Pearl Earrings', price: '$549', originalPrice: '$749', rating: 4.7, reviews: 234, image: '💍', category: 'jewelry', badge: 'Pearls' },
      { id: 26, name: 'Designer Ring Collection', price: '$899', originalPrice: '$1199', rating: 4.8, reviews: 178, image: '💍', category: 'jewelry', badge: 'Collection' },
      { id: 27, name: 'Silver Charm Bracelet', price: '$349', originalPrice: '$499', rating: 4.6, reviews: 345, image: '💍', category: 'jewelry', badge: 'Silver' },
      { id: 28, name: 'Emerald Pendant', price: '$1899', originalPrice: '$2499', rating: 4.9, reviews: 67, image: '💍', category: 'jewelry', badge: 'Emerald' },
      
      // Men's Fashion (12 products)
      { id: 29, name: 'Italian Wool Suit', price: '$1999', originalPrice: '$2699', rating: 4.9, reviews: 123, image: '👔', category: 'mens', badge: 'Italian Wool' },
      { id: 30, name: 'Luxury Dress Shirt', price: '$299', originalPrice: '$449', rating: 4.7, reviews: 345, image: '👔', category: 'mens', badge: 'Dress Shirt' },
      { id: 31, name: 'Designer Blazer', price: '$799', originalPrice: '$1099', rating: 4.8, reviews: 189, image: '👔', category: 'mens', badge: 'Blazer' },
      { id: 32, name: 'Luxury Tie Collection', price: '$149', originalPrice: '$249', rating: 4.6, reviews: 267, image: '👔', category: 'mens', badge: 'Ties' },
      { id: 33, name: 'Premium Polo Shirt', price: '$199', originalPrice: '$299', rating: 4.5, reviews: 456, image: '👔', category: 'mens', badge: 'Polo' },
      { id: 34, name: 'Cashmere Sweater', price: '$599', originalPrice: '$899', rating: 4.8, reviews: 156, image: '👔', category: 'mens', badge: 'Cashmere' },
      
      // Accessories (18 products)
      { id: 35, name: 'Designer Sunglasses', price: '$349', originalPrice: '$499', rating: 4.7, reviews: 234, image: '🕶️', category: 'accessories', badge: 'Sunglasses' },
      { id: 36, name: 'Luxury Watch', price: '$2999', originalPrice: '$3999', rating: 4.9, reviews: 89, image: '🕶️', category: 'accessories', badge: 'Swiss Made' },
      { id: 37, name: 'Designer Belt', price: '$299', originalPrice: '$449', rating: 4.6, reviews: 345, image: '🕶️', category: 'accessories', badge: 'Leather Belt' },
      { id: 38, name: 'Silk Scarf', price: '$199', originalPrice: '$299', rating: 4.8, reviews: 178, image: '🕶️', category: 'accessories', badge: 'Silk' },
      { id: 39, name: 'Designer Hat', price: '$249', originalPrice: '$349', rating: 4.5, reviews: 267, image: '🕶️', category: 'accessories', badge: 'Hat' },
      { id: 40, name: 'Luxury Wallet', price: '$399', originalPrice: '$549', rating: 4.7, reviews: 156, image: '🕶️', category: 'accessories', badge: 'Wallet' },
    ]
  },
  'artisan-home': {
    name: 'Artisan Home Studio',
    description: 'Unique, handcrafted home decor pieces that blend traditional craftsmanship with contemporary design',
    logo: 'https://via.placeholder.com/80x80/0891b2/ffffff?text=AH',
    logoIcon: '🏠',
    rating: 4.9,
    productCount: 892,
    years: 6,
    coverImage: '🌿',
    theme: {
      primary: 'emerald',
      secondary: 'teal',
      accent: 'green',
      bgGradient: 'from-emerald-50 via-teal-50 to-green-50',
      cardBg: 'bg-emerald-50/50',
      textPrimary: 'text-emerald-900',
      textSecondary: 'text-emerald-700',
      buttonPrimary: 'bg-emerald-600 hover:bg-emerald-700',
      buttonSecondary: 'border-emerald-300 text-emerald-700 hover:bg-emerald-50',
      accent1: 'bg-emerald-500',
      accent2: 'bg-teal-500',
      accent3: 'bg-green-500',
    },
    categories: [
      { id: 'furniture', name: 'Furniture', count: 145, icon: '🪑' },
      { id: 'decor', name: 'Home Decor', count: 289, icon: '🖼️' },
      { id: 'lighting', name: 'Lighting', count: 167, icon: '💡' },
      { id: 'textiles', name: 'Textiles', count: 98, icon: '🧶' },
      { id: 'kitchen', name: 'Kitchen', count: 193, icon: '🍽️' },
    ],
    products: [
      // Furniture (15 products)
      { id: 1, name: 'Handcrafted Oak Table', price: '$1899', originalPrice: '$2299', rating: 4.9, reviews: 89, image: '🪑', category: 'furniture', badge: 'Handmade' },
      { id: 2, name: 'Rustic Pine Bookshelf', price: '$899', originalPrice: '$1199', rating: 4.8, reviews: 134, image: '🪑', category: 'furniture', badge: 'Rustic' },
      { id: 3, name: 'Vintage Leather Armchair', price: '$1299', originalPrice: '$1699', rating: 4.7, reviews: 78, image: '🪑', category: 'furniture', badge: 'Vintage' },
      { id: 4, name: 'Reclaimed Wood Coffee Table', price: '$699', originalPrice: '$899', rating: 4.8, reviews: 156, image: '🪑', category: 'furniture', badge: 'Reclaimed' },
      { id: 5, name: 'Artisan Dining Chairs (Set of 4)', price: '$1599', originalPrice: '$1999', rating: 4.6, reviews: 67, image: '🪑', category: 'furniture', badge: 'Set' },
      { id: 6, name: 'Hand-carved Wooden Bench', price: '$549', originalPrice: '$749', rating: 4.9, reviews: 89, image: '🪑', category: 'furniture', badge: 'Hand-carved' },
      { id: 7, name: 'Custom Live Edge Desk', price: '$2299', originalPrice: '$2799', rating: 4.8, reviews: 45, image: '🪑', category: 'furniture', badge: 'Custom' },
      { id: 8, name: 'Bamboo Storage Cabinet', price: '$799', originalPrice: '$1099', rating: 4.5, reviews: 123, image: '🪑', category: 'furniture', badge: 'Eco-Friendly' },
      
      // Home Decor (18 products)
      { id: 9, name: 'Artisan Wall Art', price: '$299', originalPrice: '$399', rating: 4.8, reviews: 145, image: '🖼️', category: 'decor', badge: 'Unique' },
      { id: 10, name: 'Handwoven Wall Tapestry', price: '$449', originalPrice: '$599', rating: 4.7, reviews: 89, image: '🖼️', category: 'decor', badge: 'Handwoven' },
      { id: 11, name: 'Ceramic Sculpture Collection', price: '$199', originalPrice: '$299', rating: 4.6, reviews: 234, image: '🖼️', category: 'decor', badge: 'Ceramic' },
      { id: 12, name: 'Vintage Mirror Frame', price: '$349', originalPrice: '$499', rating: 4.8, reviews: 67, image: '🖼️', category: 'decor', badge: 'Vintage' },
      { id: 13, name: 'Macrame Plant Hangers (Set of 3)', price: '$89', originalPrice: '$129', rating: 4.5, reviews: 356, image: '🖼️', category: 'decor', badge: 'Plant Decor' },
      { id: 14, name: 'Hand-painted Canvas Art', price: '$599', originalPrice: '$799', rating: 4.9, reviews: 78, image: '🖼️', category: 'decor', badge: 'Hand-painted' },
      { id: 15, name: 'Artisan Photo Frames (Set of 5)', price: '$129', originalPrice: '$179', rating: 4.4, reviews: 189, image: '🖼️', category: 'decor', badge: 'Set' },
      { id: 16, name: 'Decorative Wooden Bowls', price: '$149', originalPrice: '$199', rating: 4.7, reviews: 145, image: '🖼️', category: 'decor', badge: 'Wooden' },
      
      // Lighting (12 products)
      { id: 17, name: 'Ceramic Lighting', price: '$449', originalPrice: '$599', rating: 4.9, reviews: 67, image: '💡', category: 'lighting', badge: 'Artisan' },
      { id: 18, name: 'Industrial Edison Pendant', price: '$299', originalPrice: '$399', rating: 4.6, reviews: 123, image: '💡', category: 'lighting', badge: 'Industrial' },
      { id: 19, name: 'Himalayan Salt Lamp', price: '$79', originalPrice: '$119', rating: 4.5, reviews: 456, image: '💡', category: 'lighting', badge: 'Natural' },
      { id: 20, name: 'Hand-blown Glass Chandelier', price: '$1299', originalPrice: '$1699', rating: 4.8, reviews: 34, image: '💡', category: 'lighting', badge: 'Hand-blown' },
      { id: 21, name: 'Bamboo Table Lamp', price: '$189', originalPrice: '$249', rating: 4.4, reviews: 189, image: '💡', category: 'lighting', badge: 'Bamboo' },
      { id: 22, name: 'Moroccan Floor Lamp', price: '$399', originalPrice: '$549', rating: 4.7, reviews: 89, image: '💡', category: 'lighting', badge: 'Moroccan' },
      
      // Textiles (12 products)
      { id: 23, name: 'Hand-woven Throw Blanket', price: '$149', originalPrice: '$199', rating: 4.8, reviews: 234, image: '🧶', category: 'textiles', badge: 'Hand-woven' },
      { id: 24, name: 'Organic Cotton Pillows (Set of 2)', price: '$89', originalPrice: '$129', rating: 4.6, reviews: 345, image: '🧶', category: 'textiles', badge: 'Organic' },
      { id: 25, name: 'Alpaca Wool Rug', price: '$599', originalPrice: '$799', rating: 4.9, reviews: 78, image: '🧶', category: 'textiles', badge: 'Alpaca Wool' },
      { id: 26, name: 'Linen Curtains (Pair)', price: '$199', originalPrice: '$279', rating: 4.5, reviews: 156, image: '🧶', category: 'textiles', badge: 'Linen' },
      { id: 27, name: 'Vintage Quilted Bedspread', price: '$299', originalPrice: '$399', rating: 4.7, reviews: 123, image: '🧶', category: 'textiles', badge: 'Vintage' },
      { id: 28, name: 'Jute Area Rug', price: '$249', originalPrice: '$349', rating: 4.4, reviews: 189, image: '🧶', category: 'textiles', badge: 'Natural Fiber' },
      
      // Kitchen (15 products)
      { id: 29, name: 'Handcrafted Cutting Board', price: '$79', originalPrice: '$119', rating: 4.8, reviews: 567, image: '🍽️', category: 'kitchen', badge: 'Handcrafted' },
      { id: 30, name: 'Ceramic Dinnerware Set', price: '$299', originalPrice: '$399', rating: 4.7, reviews: 234, image: '🍽️', category: 'kitchen', badge: 'Ceramic' },
      { id: 31, name: 'Copper Kitchen Utensils (Set of 6)', price: '$149', originalPrice: '$199', rating: 4.6, reviews: 345, image: '🍽️', category: 'kitchen', badge: 'Copper' },
      { id: 32, name: 'Artisan Fruit Bowl', price: '$89', originalPrice: '$129', rating: 4.5, reviews: 189, image: '🍽️', category: 'kitchen', badge: 'Artisan' },
      { id: 33, name: 'Hand-thrown Pottery Mugs (Set of 4)', price: '$119', originalPrice: '$159', rating: 4.8, reviews: 456, image: '🍽️', category: 'kitchen', badge: 'Pottery' },
      { id: 34, name: 'Wooden Spice Rack', price: '$129', originalPrice: '$179', rating: 4.4, reviews: 123, image: '🍽️', category: 'kitchen', badge: 'Wooden' },
      { id: 35, name: 'Cast Iron Cookware Set', price: '$399', originalPrice: '$549', rating: 4.9, reviews: 78, image: '🍽️', category: 'kitchen', badge: 'Cast Iron' },
      { id: 36, name: 'Bamboo Serving Tray', price: '$49', originalPrice: '$79', rating: 4.3, reviews: 267, image: '🍽️', category: 'kitchen', badge: 'Bamboo' },
    ]
  }
};

export default function VendorPage() {
  const params = useParams();
  const vendorId = params.vendorId as string;
  const vendor = vendorData[vendorId as keyof typeof vendorData];
  const { addItem, itemCount } = useCart();
  
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [filters, setFilters] = useState({
    freeShipping: false,
    onSale: false,
    highRated: false,
    inStock: false,
    minPrice: '',
    maxPrice: '',
    sortBy: 'featured',
  });
  
  const PRODUCTS_PER_PAGE = 9; // Show 9 products per page (3x3 grid)
  
  const heroRef = useRef<HTMLDivElement>(null);
  const sidebarRef = useRef<HTMLDivElement>(null);
  const productsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const timer = setTimeout(() => {
      const ctx = gsap.context(() => {
        // Hero animation - subtle fade in
        gsap.fromTo('.vendor-hero-content', 
          { y: 20, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.6, ease: 'power2.out' }
        );

        // Sidebar animation - gentle slide in
        gsap.fromTo('.sidebar-category', 
          { x: -20, opacity: 0 },
          { x: 0, opacity: 1, duration: 0.5, stagger: 0.05, ease: 'power2.out', delay: 0.1 }
        );

        // Products animation - smooth fade up
        gsap.fromTo('.product-card', 
          { y: 30, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.6, stagger: 0.06, ease: 'power2.out', delay: 0.2 }
        );
      });

      return () => ctx.revert();
    }, 100);

    return () => clearTimeout(timer);
  }, []);

  if (!vendor) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Vendor Not Found</h1>
          <p className="text-gray-600">The vendor you're looking for doesn't exist.</p>
        </div>
      </div>
    );
  }

  // Filter products based on category, search, and filters
  const filteredProducts = vendor.products.filter(product => {
    const matchesCategory = selectedCategory === 'all' || product.category === selectedCategory;
    const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase());
    
    // Price filter
    const price = parsePrice(product.price);
    const minPrice = filters.minPrice ? parseFloat(filters.minPrice) : 0;
    const maxPrice = filters.maxPrice ? parseFloat(filters.maxPrice) : Infinity;
    const matchesPrice = price >= minPrice && price <= maxPrice;
    
    // Other filters
    const matchesOnSale = !filters.onSale || product.originalPrice !== product.price;
    const matchesHighRated = !filters.highRated || product.rating >= 4;
    const matchesInStock = !filters.inStock; // All products are in stock in this mock
    const matchesFreeShipping = !filters.freeShipping || price >= 50; // Free shipping over $50
    
    return matchesCategory && matchesSearch && matchesPrice && matchesOnSale && 
           matchesHighRated && matchesInStock && matchesFreeShipping;
  });

  // Sort products
  const sortedProducts = [...filteredProducts].sort((a, b) => {
    switch (filters.sortBy) {
      case 'price-low':
        return parsePrice(a.price) - parsePrice(b.price);
      case 'price-high':
        return parsePrice(b.price) - parsePrice(a.price);
      case 'rating':
        return b.rating - a.rating;
      case 'name-az':
        return a.name.localeCompare(b.name);
      case 'popularity':
        return b.reviews - a.reviews;
      case 'newest':
        return b.id - a.id;
      default:
        return 0; // featured - keep original order
    }
  });

  // Calculate pagination
  const totalProducts = sortedProducts.length;
  const totalPages = Math.ceil(totalProducts / PRODUCTS_PER_PAGE);
  const displayedProducts = sortedProducts.slice(0, currentPage * PRODUCTS_PER_PAGE);
  const hasMoreProducts = currentPage < totalPages;

  // Handle load more
  const handleLoadMore = () => {
    setIsLoading(true);
    // Simulate API delay
    setTimeout(() => {
      setCurrentPage(prev => prev + 1);
      setIsLoading(false);
    }, 800);
  };

  // Reset pagination when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [selectedCategory, searchQuery, filters]);

  // Handlers
  const handleProductClick = (product: any) => {
    setSelectedProduct({
      ...product,
      vendorId,
      vendorName: vendor.name,
    });
    setIsProductModalOpen(true);
  };

  const handleAddToCart = (product: any, e: React.MouseEvent) => {
    e.stopPropagation();
    const priceNum = parsePrice(product.price);
    const originalPriceNum = parsePrice(product.originalPrice);
    
    addItem({
      productId: product.id.toString(),
      name: product.name,
      price: priceNum,
      originalPrice: originalPriceNum,
      image: product.image,
      vendorId,
      vendorName: vendor.name,
      category: product.category,
      badge: product.badge,
    });
  };

  const handleFilterChange = (key: string, value: any) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const handleClearFilters = () => {
    setFilters({
      freeShipping: false,
      onSale: false,
      highRated: false,
      inStock: false,
      minPrice: '',
      maxPrice: '',
      sortBy: 'featured',
    });
    setSearchQuery('');
    setSelectedCategory('all');
  };

  const handlePriceFilter = () => {
    // Price filter is applied automatically through the filteredProducts logic
    // This function could be used for additional validation if needed
  };

  return (
    <div className={`min-h-screen bg-gradient-to-br ${vendor.theme.bgGradient} relative`}>
      
      {/* Floating Cart Button - Bottom Right with Theme */}
      <div className="fixed bottom-8 right-8 z-50">
        <Button 
          size="lg"
          onClick={() => window.location.href = '/products'}
          className={`relative w-16 h-16 ${vendor.theme.buttonPrimary} shadow-2xl hover:shadow-${vendor.theme.primary}-500/25 border-0 rounded-full hover:scale-110 transition-all duration-500 group`}
        >
          <svg className="w-7 h-7 text-white group-hover:scale-110 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M3 3h2l.4 2M7 13h10l4-8H5.4m0 0L7 13m0 0l-2.5 5M7 13l2.5 5m10-5v6a1 1 0 01-1 1H9a1 1 0 01-1-1v-6m8 0V9a1 1 0 00-1-1H9a1 1 0 00-1 1v4.01" />
          </svg>
          
          {/* Dynamic Cart Badge */}
          {itemCount > 0 && (
            <>
          <div className="absolute -top-2 -right-2 w-7 h-7 bg-white border-3 border-white rounded-full flex items-center justify-center shadow-lg">
                <span className={`${vendor.theme.textSecondary} text-sm font-bold`}>{itemCount}</span>
          </div>
          
          {/* Pulse Ring Animation */}
          <div className={`absolute inset-0 rounded-full ${vendor.theme.accent1}/30 animate-ping`}></div>
            </>
          )}
        </Button>
      </div>
      
      <div className="flex">
        {/* Themed E-commerce Sidebar */}
        <div ref={sidebarRef} className={`hidden lg:block w-72 bg-white border-r border-${vendor.theme.primary}-200`}>
          <div className="h-screen overflow-y-auto">
            {/* Vendor Header with Theme */}
            <div className={`border-b border-${vendor.theme.primary}-200 p-4 ${vendor.theme.cardBg}`}>
              <div className="flex items-center gap-3">
                <img 
                  src={vendor.logo} 
                  alt={vendor.name}
                  className={`w-12 h-12 rounded-lg border border-${vendor.theme.primary}-300`}
                />
                <div className="flex-1 min-w-0">
                  <h2 className={`text-sm font-semibold ${vendor.theme.textPrimary} truncate`}>{vendor.name}</h2>
                  <div className={`flex items-center gap-2 text-xs ${vendor.theme.textSecondary}`}>
                    <span className="flex items-center gap-0.5">
                      <span className="text-yellow-400">★</span>
                      {vendor.rating}
                    </span>
                    <span>•</span>
                    <span>{vendor.productCount.toLocaleString()} products</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Categories - Amazon/Daraz Style */}
            <div className="py-2">
              <h3 className="px-4 py-2 text-xs font-semibold text-gray-500 uppercase tracking-wider border-b border-gray-100">
                Categories
              </h3>
              
              <div className="mt-1">
                  <button
                    onClick={() => setSelectedCategory('all')}
                  className={`w-full text-left px-4 py-2.5 text-sm transition-colors border-l-4 ${
                      selectedCategory === 'all'
                      ? `border-${vendor.theme.primary}-500 bg-${vendor.theme.primary}-50 ${vendor.theme.textSecondary} font-medium`
                      : 'border-transparent hover:bg-gray-50 text-gray-700'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-base">🏪</span>
                      <span>All Products</span>
                        </div>
                    <span className={`text-xs px-1.5 py-0.5 rounded ${
                        selectedCategory === 'all' 
                        ? `bg-${vendor.theme.primary}-100 text-${vendor.theme.primary}-600` 
                        : 'bg-gray-100 text-gray-500'
                    }`}>
                        {vendor.products.length}
                    </span>
                    </div>
                  </button>
                  
                  {vendor.categories.map((category) => (
                    <button
                      key={category.id}
                      onClick={() => setSelectedCategory(category.id)}
                    className={`w-full text-left px-4 py-2.5 text-sm transition-colors border-l-4 ${
                        selectedCategory === category.id
                        ? `border-${vendor.theme.primary}-500 bg-${vendor.theme.primary}-50 ${vendor.theme.textSecondary} font-medium`
                        : 'border-transparent hover:bg-gray-50 text-gray-700'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-base">{category.icon}</span>
                        <span>{category.name}</span>
                          </div>
                      <span className={`text-xs px-1.5 py-0.5 rounded ${
                          selectedCategory === category.id 
                          ? `bg-${vendor.theme.primary}-100 text-${vendor.theme.primary}-600` 
                          : 'bg-gray-100 text-gray-500'
                      }`}>
                          {category.count}
                      </span>
                      </div>
                    </button>
                  ))}
              </div>

              {/* Modern Dropdown Filters */}
              <div className="mt-6 px-4 space-y-4">
                
                {/* Quick Filters Dropdown */}
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                    Quick Filters
                  </label>
                  <select 
                    value={filters.onSale ? 'sale' : filters.highRated ? 'rated' : filters.freeShipping ? 'shipping' : filters.inStock ? 'stock' : 'all'}
                    onChange={(e) => {
                      const value = e.target.value;
                      handleFilterChange('onSale', value === 'sale');
                      handleFilterChange('highRated', value === 'rated');
                      handleFilterChange('freeShipping', value === 'shipping');
                      handleFilterChange('inStock', value === 'stock');
                    }}
                    className={`w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-${vendor.theme.primary}-500 focus:border-${vendor.theme.primary}-500 bg-white`}
                  >
                    <option value="all">All Products</option>
                    <option value="sale">On Sale</option>
                    <option value="rated">4+ Stars</option>
                    <option value="shipping">Free Shipping</option>
                    <option value="stock">In Stock</option>
                  </select>
                </div>

                {/* Price Range Dropdown */}
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                    Price Range
                  </label>
                  <select 
                    value={filters.minPrice && filters.maxPrice ? 'custom' : filters.minPrice || filters.maxPrice ? 'partial' : 'all'}
                    onChange={(e) => {
                      const value = e.target.value;
                      switch(value) {
                        case 'under50':
                          handleFilterChange('minPrice', '0');
                          handleFilterChange('maxPrice', '50');
                          break;
                        case '50to100':
                          handleFilterChange('minPrice', '50');
                          handleFilterChange('maxPrice', '100');
                          break;
                        case '100to500':
                          handleFilterChange('minPrice', '100');
                          handleFilterChange('maxPrice', '500');
                          break;
                        case 'over500':
                          handleFilterChange('minPrice', '500');
                          handleFilterChange('maxPrice', '');
                          break;
                        default:
                          handleFilterChange('minPrice', '');
                          handleFilterChange('maxPrice', '');
                      }
                    }}
                    className={`w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-${vendor.theme.primary}-500 focus:border-${vendor.theme.primary}-500 bg-white`}
                  >
                    <option value="all">Any Price</option>
                    <option value="under50">Under $50</option>
                    <option value="50to100">$50 - $100</option>
                    <option value="100to500">$100 - $500</option>
                    <option value="over500">Over $500</option>
                  </select>
                </div>

                {/* Sort By Dropdown */}
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                    Sort By
                  </label>
                  <select 
                    value={filters.sortBy}
                    onChange={(e) => handleFilterChange('sortBy', e.target.value)}
                    className={`w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-${vendor.theme.primary}-500 focus:border-${vendor.theme.primary}-500 bg-white`}
                  >
                    <option value="featured">Featured</option>
                    <option value="price-low">Price: Low to High</option>
                    <option value="price-high">Price: High to Low</option>
                    <option value="newest">Newest First</option>
                    <option value="rating">Customer Rating</option>
                    <option value="name-az">Name: A to Z</option>
                    <option value="popularity">Best Selling</option>
                  </select>
                </div>

                {/* Custom Price Inputs */}
                {(filters.minPrice || filters.maxPrice) && (
                  <div className={`p-3 rounded-lg ${vendor.theme.cardBg} border border-${vendor.theme.primary}-200`}>
                    <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                      Custom Price Range
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <input 
                          type="number" 
                          placeholder="Min $" 
                          value={filters.minPrice}
                          onChange={(e) => handleFilterChange('minPrice', e.target.value)}
                          className={`w-full px-2 py-1 text-xs border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-${vendor.theme.primary}-500 focus:border-${vendor.theme.primary}-500`}
                        />
                      </div>
                      <div>
                        <input 
                          type="number" 
                          placeholder="Max $" 
                          value={filters.maxPrice}
                          onChange={(e) => handleFilterChange('maxPrice', e.target.value)}
                          className={`w-full px-2 py-1 text-xs border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-${vendor.theme.primary}-500 focus:border-${vendor.theme.primary}-500`}
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* Clear Filters */}
                <button 
                  onClick={handleClearFilters}
                  className={`w-full px-3 py-2 text-sm ${vendor.theme.buttonSecondary} border rounded-md hover:scale-105 transition-all duration-200`}
                >
                  Clear All Filters
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content Area */}
        <div className="flex-1">
          {/* Products Section with Hero */}
          <div className="container mx-auto px-4 py-8">
            {/* Small Hero Section - Above products */}
            <section ref={heroRef} className="relative bg-gradient-to-r from-emerald-700 to-teal-600 text-white py-4 px-6 rounded-xl mb-6 overflow-hidden">
              <div className="relative z-10">
                <div className="text-center">
                  <h1 className="text-xl font-bold text-white mb-1">
                    {vendor.name}
                  </h1>
                  <p className="text-emerald-100 text-sm leading-relaxed max-w-2xl mx-auto">
                    {vendor.description}
                  </p>
                </div>
              </div>
            </section>

            <div ref={productsRef} className="space-y-6">
              
              {/* Search & Sort Bar */}
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
                <div className="flex flex-col sm:flex-row gap-4">
                  
                  {/* Search */}
                  <div className="flex-1">
                    <div className="relative">
                      <svg className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                      </svg>
                      <Input
                        type="text"
                        placeholder="Search products..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className={`pl-10 pr-4 h-10 border-gray-300 rounded-md focus:ring-2 focus:ring-${vendor.theme.primary}-500/20 focus:border-${vendor.theme.primary}-400`}
                      />
                    </div>
                  </div>

                  {/* Sort Only */}
                  <div className="flex items-center gap-3">
                    <span className="text-sm text-gray-600 font-medium whitespace-nowrap">Sort by:</span>
                    <div className="relative">
                      <select 
                        value={filters.sortBy}
                        onChange={(e) => handleFilterChange('sortBy', e.target.value)}
                        className={`border border-gray-300 rounded-md px-3 py-2 text-sm h-10 min-w-[160px] appearance-none bg-white pr-8 focus:ring-2 focus:ring-${vendor.theme.primary}-500/20 focus:border-${vendor.theme.primary}-400`}
                      >
                        <option value="featured">Featured</option>
                        <option value="price-low">Price: Low to High</option>
                        <option value="price-high">Price: High to Low</option>
                        <option value="newest">Newest First</option>
                        <option value="rating">Customer Rating</option>
                        <option value="name-az">Name: A to Z</option>
                        <option value="popularity">Best Selling</option>
                      </select>
                      <svg className="absolute right-2 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Results Header */}
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">
                    {selectedCategory === 'all' ? 'All Products' : 
                     vendor.categories.find(c => c.id === selectedCategory)?.name || 'Products'}
                  </h2>
                  <p className="text-gray-600">
                    {searchQuery && `Search results for "${searchQuery}" • `}
                    {totalProducts} product{totalProducts !== 1 ? 's' : ''} found
                  </p>
                </div>
              </div>

              {/* Products Grid */}
              <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
                {displayedProducts.map((product) => (
                  <Card 
                    key={product.id} 
                    onClick={() => handleProductClick(product)}
                    className="product-card group relative overflow-hidden border-0 shadow-lg hover:shadow-xl transition-all duration-300 cursor-pointer"
                  >
                    <CardContent className="p-0">
                      {/* Product Image */}
                      <div className="relative h-48 bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center overflow-hidden">
                        <div className="text-6xl group-hover:scale-110 transition-transform duration-500">
                          {product.image}
                        </div>
                        
                        {/* Badge */}
                        <Badge className={`absolute top-4 left-4 ${vendor.theme.accent1} text-white border-0`}>
                          {product.badge}
                        </Badge>
                        
                        {/* Quick Actions */}
                        <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                          <Button size="sm" variant="secondary" className="rounded-full w-10 h-10 p-0 bg-white/90 hover:bg-white shadow-lg">
                            ❤️
                          </Button>
                        </div>
                        
                        {/* Quick View Overlay */}
                        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                          <Button className="bg-white text-gray-900 hover:bg-gray-100">
                            Quick View
                          </Button>
                        </div>
                      </div>
                      
                      {/* Product Info */}
                      <div className="p-6 space-y-4">
                        <h3 className={`font-bold text-lg group-hover:${vendor.theme.textSecondary} transition-colors line-clamp-2`}>
                          {product.name}
                        </h3>
                        
                        {/* Rating */}
                        <div className="flex items-center gap-2">
                          <div className="flex items-center">
                            <span className="text-yellow-400 text-lg">★</span>
                            <span className="font-semibold ml-1">{product.rating}</span>
                          </div>
                          <span className="text-sm text-gray-500">({product.reviews.toLocaleString()} reviews)</span>
                        </div>
                        
                        {/* Price */}
                        <div className="flex items-center gap-3">
                          <span className="text-2xl font-bold text-gray-900">{product.price}</span>
                          <span className="text-lg text-gray-500 line-through">{product.originalPrice}</span>
                          <Badge variant="secondary" className="bg-green-100 text-green-800">
                            {Math.round((1 - parseInt(product.price.slice(1)) / parseInt(product.originalPrice.slice(1))) * 100)}% OFF
                          </Badge>
                        </div>
                        
                        {/* Add to Cart */}
                        <Button 
                          onClick={(e) => handleAddToCart(product, e)}
                          className={`w-full ${vendor.theme.buttonPrimary} text-white border-0`}
                        >
                          Add to Cart
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {/* Load More */}
              {hasMoreProducts && (
                <div className="text-center pt-8">
                  <Button 
                    variant="outline" 
                    size="lg" 
                    className="px-8 py-3 min-w-[200px] relative"
                    onClick={handleLoadMore}
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <div className="flex items-center space-x-2">
                        <div className={`w-4 h-4 border-2 border-${vendor.theme.primary}-600 border-t-transparent rounded-full animate-spin`}></div>
                        <span>Loading...</span>
                      </div>
                    ) : (
                      <div className="flex items-center space-x-2">
                        <span>Load More Products</span>
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                      </div>
                    )}
                  </Button>
                  <p className="text-sm text-gray-500 mt-3">
                    {totalProducts - displayedProducts.length} more products available
                  </p>
                </div>
              )}

              {/* End of products message */}
              {!hasMoreProducts && displayedProducts.length > 0 && (
                <div className="text-center pt-8">
                  <div className="inline-flex items-center space-x-2 text-gray-500 bg-gray-50 px-6 py-3 rounded-full">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    <span className="font-medium">You've seen all {totalProducts} products!</span>
                  </div>
                  <p className="text-sm text-gray-400 mt-2">
                    Try exploring different categories or adjusting your search
                  </p>
                </div>
              )}

              {/* No Results */}
              {filteredProducts.length === 0 && (
                <div className="text-center py-16">
                  <div className="text-6xl mb-4">🔍</div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2">No products found</h3>
                  <p className="text-gray-600 mb-6">
                    Try adjusting your search or browse different categories
                  </p>
                  <Button onClick={() => { setSearchQuery(''); setSelectedCategory('all'); }}>
                    Clear Filters
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
        
        {/* Mobile Category Filter */}
        <div className="lg:hidden bg-white border-t border-gray-200 p-4">
          <div className="flex items-center gap-3 overflow-x-auto">
            <button
              onClick={() => setSelectedCategory('all')}
              className={`flex-shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                selectedCategory === 'all'
                  ? 'bg-emerald-500 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              All
            </button>
            {vendor.categories.map((category) => (
              <button
                key={category.id}
                onClick={() => setSelectedCategory(category.id)}
                className={`flex-shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                  selectedCategory === category.id
                    ? 'bg-emerald-500 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                    {category.icon} {category.name}
              </button>
                ))}
          </div>
        </div>
      </div>
      
      {/* Product Detail Modal */}
      <ProductDetailModal 
        product={selectedProduct}
        isOpen={isProductModalOpen}
        onClose={() => setIsProductModalOpen(false)}
      />
    </div>
  );
}

'use client';

import { X, Plus, Minus, ShoppingBag, Trash2 } from 'lucide-react';
import { Button } from '@my-store/ui';
import { Badge } from '@my-store/ui';
import * as Sheet from '@radix-ui/react-dialog';
import { useCart } from '@/contexts/cart-context';
import { useCartSidebar } from '@/contexts/cart-sidebar-context';
import { useRouter } from 'next/navigation';

export function CartDrawer() {
  const { items, total, itemCount, updateQuantity, removeItem } = useCart();
  const { isOpen, closeSidebar } = useCartSidebar();
  const router = useRouter();

  const closeCart = () => closeSidebar();

  const handleCheckout = () => {
    closeCart();
    router.push('/checkout');
  };

  const handleContinueShopping = () => {
    closeCart();
  };

  return (
    <Sheet.Root open={isOpen} onOpenChange={closeCart}>
      <Sheet.Portal>
        <Sheet.Overlay className="fixed inset-0 bg-black/50 z-50" />
        <Sheet.Content className="fixed top-0 right-0 h-full w-full max-w-md bg-white shadow-xl z-50 overflow-hidden">
          <div className="flex flex-col h-full">
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-gray-200">
              <div className="flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-gray-600" />
                <h2 className="text-lg font-semibold text-gray-900">
                  Shopping Cart
                </h2>
                {itemCount > 0 && (
                  <Badge className="bg-emerald-100 text-emerald-800">
                    {itemCount}
                  </Badge>
                )}
              </div>
              <Sheet.Close asChild>
                <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </Sheet.Close>
            </div>

            {/* Cart Items */}
            <div className="flex-1 overflow-y-auto">
              {items.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full p-8 text-center">
                  <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                    <ShoppingBag className="w-12 h-12 text-gray-400" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Your cart is empty</h3>
                  <p className="text-gray-600 mb-6">Add some products to get started!</p>
                  <Button onClick={handleContinueShopping} className="bg-emerald-600 hover:bg-emerald-700">
                    Continue Shopping
                  </Button>
                </div>
              ) : (
                <div className="p-4 space-y-4">
                  {items.map((item) => (
                    <div key={item.id} className="flex gap-4 p-4 bg-gray-50 rounded-lg">
                      {/* Product Image */}
                      <div className="w-16 h-16 bg-white rounded-lg flex items-center justify-center border border-gray-200">
                        <div className="text-2xl">{item.image}</div>
                      </div>

                      {/* Product Info */}
                      <div className="flex-1 min-w-0">
                        <h4 className="font-medium text-gray-900 truncate">{item.name}</h4>
                        <p className="text-sm text-gray-600 truncate">{item.vendorName}</p>
                        {item.badge && (
                          <Badge className="mt-1 bg-emerald-100 text-emerald-800 text-xs">
                            {item.badge}
                          </Badge>
                        )}
                        
                        {/* Price */}
                        <div className="flex items-center gap-2 mt-2">
                          <span className="font-semibold text-gray-900">${item.price}</span>
                          {item.originalPrice > item.price && (
                            <span className="text-sm text-gray-500 line-through">
                              ${item.originalPrice}
                            </span>
                          )}
                        </div>

                        {/* Quantity Controls */}
                        <div className="flex items-center justify-between mt-3">
                          <div className="flex items-center border border-gray-300 rounded-lg">
                            <button
                              onClick={() => updateQuantity(item.id, item.quantity - 1)}
                              className="p-1 hover:bg-gray-100 rounded-l-lg"
                            >
                              <Minus className="w-4 h-4" />
                            </button>
                            <span className="px-3 py-1 text-sm font-medium">{item.quantity}</span>
                            <button
                              onClick={() => updateQuantity(item.id, item.quantity + 1)}
                              className="p-1 hover:bg-gray-100 rounded-r-lg"
                            >
                              <Plus className="w-4 h-4" />
                            </button>
                          </div>

                          <button
                            onClick={() => removeItem(item.id)}
                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Footer */}
            {items.length > 0 && (
              <div className="border-t border-gray-200 p-4 space-y-4">
                {/* Subtotal */}
                <div className="flex items-center justify-between">
                  <span className="text-lg font-semibold text-gray-900">Subtotal:</span>
                  <span className="text-xl font-bold text-gray-900">${total.toFixed(2)}</span>
                </div>

                {/* Shipping Info */}
                <div className="text-sm text-gray-600 text-center">
                  🚚 Free shipping on orders over $50
                </div>

                {/* Action Buttons */}
                <div className="space-y-3">
                  <Button
                    onClick={handleCheckout}
                    className="w-full bg-emerald-600 hover:bg-emerald-700 text-white h-12"
                  >
                    Proceed to Checkout (${total.toFixed(2)})
                  </Button>
                  <Button
                    onClick={handleContinueShopping}
                    variant="secondary"
                    className="w-full h-10"
                  >
                    Continue Shopping
                  </Button>
                </div>
              </div>
            )}
          </div>
        </Sheet.Content>
      </Sheet.Portal>
    </Sheet.Root>
  );
}







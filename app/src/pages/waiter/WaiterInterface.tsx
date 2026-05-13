import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { productApi, orderApi } from '@/services/api';
import type { Product, CartItem, Station } from '@/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/context/AuthContext';
import {
  LogOut, Plus, Minus, ShoppingCart, Trash2, Check,
  ChefHat, Wine, ArrowLeft, StickyNote, Search, ClipboardList,
  Clock, RotateCcw
} from 'lucide-react';

interface WaiterOrderItem {
  id: number;
  product_name: string;
  quantity: number;
  special_instructions?: string;
}

interface WaiterOrder {
  id: number;
  table_id: number;
  status: string;
  total_amount: string;
  created_at: string;
  items: WaiterOrderItem[];
}

const WaiterInterface: React.FC = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [activeTab, setActiveTab] = useState('kitchen');
  const [search, setSearch] = useState('');
  const [noteInput, setNoteInput] = useState<Record<number, string>>({});
  const [showNoteFor, setShowNoteFor] = useState<number | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(false);
  const [orders, setOrders] = useState<WaiterOrder[]>([]);
  const [showOrders, setShowOrders] = useState(false);

  const fetchProducts = async () => {
    try {
      const productsData = await productApi.getAll({ available: true });
      setProducts(productsData);
    } catch (error) {
      console.error('Failed to load products:', error);
    }
  };

  const fetchOrders = async () => {
    try {
      const data = await orderApi.getAll();
      setOrders((data as unknown as WaiterOrder[]).map(o => ({ ...o, items: o.items || [] })));
    } catch (error) {
      console.error('Failed to load orders:', error);
    }
  };

  useEffect(() => {
    fetchProducts();
    fetchOrders();
    const interval = setInterval(fetchOrders, 8000);
    return () => clearInterval(interval);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const addToCart = (product: Product) => {
    const existingItem = cart.find((item) => item.productId === product.id);
    if (existingItem) {
      setCart(cart.map((item) =>
        item.productId === product.id
          ? { ...item, quantity: item.quantity + 1 }
          : item
      ));
    } else {
      setCart([...cart, {
        productId: product.id,
        name: product.name,
        price: Number(product.price),
        quantity: 1,
        station: product.station || 'kitchen',
        specialInstructions: '',
      }]);
    }
  };

  const removeFromCart = (productId: number) => {
    setCart(cart.filter((item) => item.productId !== productId));
    setShowNoteFor(null);
  };

  const updateQuantity = (productId: number, delta: number) => {
    setCart(cart
      .map((item) =>
        item.productId === productId
          ? { ...item, quantity: item.quantity + delta }
          : item
      )
      .filter((item) => item.quantity > 0)
    );
  };

  const saveNote = (productId: number) => {
    setCart(cart.map((item) =>
      item.productId === productId
        ? { ...item, specialInstructions: noteInput[productId] || '' }
        : item
    ));
    setShowNoteFor(null);
  };

  const getCartTotal = () =>
    cart.reduce((total, item) => total + item.price * item.quantity, 0);

  const getProductsByStation = (station: Station) => {
    return products
      .filter((p) => p.station === station)
      .filter((p) =>
        search.trim() === '' ||
        p.name.toLowerCase().includes(search.toLowerCase())
      );
  };

  const submitOrder = async () => {
    if (cart.length === 0) return;
    setIsSubmitting(true);
    try {
      await orderApi.create({
        tableId: 1,
        items: cart.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
          specialInstructions: item.specialInstructions,
        })),
      });
      setOrderSuccess(true);
      setCart([]);
      setNoteInput({});
      fetchOrders();
      setTimeout(() => setOrderSuccess(false), 3000);
    } catch (error) {
      console.error('Failed to submit order:', error);
      alert('Failed to submit order. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      pending: 'bg-yellow-100 text-yellow-700',
      preparing: 'bg-blue-100 text-blue-700',
      ready: 'bg-green-100 text-green-700',
      served: 'bg-purple-100 text-purple-700',
      paid: 'bg-gray-100 text-gray-700',
    };
    return colors[status] || 'bg-gray-100';
  };

  const renderProductCard = (product: Product) => (
    <Card key={product.id} className="hover:shadow-md transition-shadow">
      <CardContent className="p-4">
        <div className="flex justify-between items-start gap-2">
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold truncate">{product.name}</h3>
            {product.description && (
              <p className="text-xs text-gray-400 mt-0.5 line-clamp-1">{product.description}</p>
            )}
            <p className="text-green-600 font-medium mt-1">
              ${Number(product.price).toFixed(2)}
            </p>
          </div>
          <Button
            size="sm"
            onClick={() => addToCart(product)}
            className="bg-orange-600 hover:bg-orange-700 shrink-0"
          >
            <Plus className="w-4 h-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <header className="bg-white shadow-sm border-b px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="outline" onClick={() => navigate('/dashboard')}>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
            <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center">
              <ChefHat className="w-5 h-5 text-orange-600" />
            </div>
            <div>
              <h1 className="font-bold text-lg">Waiter Station</h1>
              <p className="text-sm text-gray-500">{user?.name}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {orderSuccess && (
              <Badge className="bg-green-100 text-green-700 px-3 py-1 text-sm">
                ✓ Order submitted!
              </Badge>
            )}
            <Button
              variant="outline"
              onClick={() => setShowOrders(!showOrders)}
              className={showOrders ? 'bg-orange-50 text-orange-600 border-orange-200' : ''}
            >
              <ClipboardList className="w-4 h-4 mr-2" />
              Orders ({orders.length})
            </Button>
            <Badge variant="outline" className="px-3 py-1">
              <ShoppingCart className="w-3 h-3 mr-1" />
              {cart.reduce((t, i) => t + i.quantity, 0)} items
            </Badge>
            <Button variant="outline" onClick={handleLogout}>
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1 p-6">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* Menu / Orders Section */}
          <div className="lg:col-span-2">
            {showOrders ? (
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-bold">My Orders</h2>
                  <Button variant="outline" size="sm" onClick={fetchOrders}>
                    <RotateCcw className="w-4 h-4 mr-1" />
                    Refresh
                  </Button>
                </div>
                <div className="space-y-3">
                  {orders.length === 0 ? (
                    <Card className="p-8 text-center">
                      <ClipboardList className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                      <p className="text-gray-400">No orders yet</p>
                    </Card>
                  ) : (
                    orders.map((order) => (
                      <Card key={order.id} className="overflow-hidden">
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-2">
                              <span className="font-bold">Order #{order.id}</span>
                              <Badge className={getStatusColor(order.status)}>
                                <Clock className="w-3 h-3 mr-1" />
                                {order.status}
                              </Badge>
                            </div>
                            <span className="text-sm text-gray-500">
                              {new Date(order.created_at).toLocaleTimeString()}
                            </span>
                          </div>
                          <div className="space-y-1">
                            {(order.items || []).map((item) => (
                              <div key={item.id} className="flex justify-between text-sm">
                                <span>
                                  {item.quantity}x {item.product_name}
                                  {item.special_instructions && (
                                    <span className="text-gray-400 text-xs"> ({item.special_instructions})</span>
                                  )}
                                </span>
                              </div>
                            ))}
                          </div>
                          <Separator className="my-2" />
                          <div className="flex justify-between font-bold text-sm">
                            <span>Total:</span>
                            <span>${Number(order.total_amount || 0).toFixed(2)}</span>
                          </div>
                        </CardContent>
                      </Card>
                    ))
                  )}
                </div>
              </div>
            ) : (
              <div>
                <div className="flex items-center justify-between mb-4 gap-4">
                  <h2 className="text-xl font-bold whitespace-nowrap">Menu</h2>
                  <div className="relative flex-1 max-w-xs">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <Input
                      placeholder="Search items..."
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      className="pl-9"
                    />
                  </div>
                </div>

                <Tabs value={activeTab} onValueChange={setActiveTab}>
                  <TabsList className="grid w-full max-w-xs grid-cols-2 mb-4">
                    <TabsTrigger value="kitchen" className="flex items-center gap-2">
                      <ChefHat className="w-4 h-4" />
                      Kitchen
                    </TabsTrigger>
                    <TabsTrigger value="bar" className="flex items-center gap-2">
                      <Wine className="w-4 h-4" />
                      Bar
                    </TabsTrigger>
                  </TabsList>

                  <TabsContent value="kitchen">
                    {getProductsByStation('kitchen').length === 0 ? (
                      <Card className="p-8 text-center">
                        <p className="text-gray-400">No kitchen items found</p>
                      </Card>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {getProductsByStation('kitchen').map(renderProductCard)}
                      </div>
                    )}
                  </TabsContent>

                  <TabsContent value="bar">
                    {getProductsByStation('bar').length === 0 ? (
                      <Card className="p-8 text-center">
                        <p className="text-gray-400">No bar items found</p>
                      </Card>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {getProductsByStation('bar').map(renderProductCard)}
                      </div>
                    )}
                  </TabsContent>
                </Tabs>
              </div>
            )}
          </div>

          {/* Cart Section */}
          <div className="lg:col-span-1">
            <Card className="sticky top-6">
              <div className="p-4 border-b">
                <h2 className="font-bold text-lg flex items-center gap-2">
                  <ShoppingCart className="w-5 h-5" />
                  Order
                </h2>
              </div>
              <CardContent className="p-4">
                <ScrollArea className="h-80 mb-4">
                  {cart.length === 0 ? (
                    <div className="text-center py-12 text-gray-400">
                      <ShoppingCart className="w-10 h-10 mx-auto mb-2 opacity-30" />
                      <p>Add items from the menu</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {cart.map((item) => (
                        <div key={item.productId} className="bg-gray-50 rounded-lg p-3">
                          <div className="flex items-center justify-between">
                            <div className="flex-1 min-w-0">
                              <p className="font-medium text-sm truncate">{item.name}</p>
                              <p className="text-xs text-gray-500">
                                ${item.price.toFixed(2)} × {item.quantity} = ${(item.price * item.quantity).toFixed(2)}
                              </p>
                              {item.specialInstructions && (
                                <p className="text-xs text-orange-600 mt-0.5 italic">
                                  📝 {item.specialInstructions}
                                </p>
                              )}
                            </div>
                            <div className="flex items-center gap-1 ml-2">
                              <button
                                onClick={() => updateQuantity(item.productId, -1)}
                                className="w-6 h-6 rounded-full bg-gray-200 flex items-center justify-center hover:bg-gray-300 text-xs"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <span className="w-6 text-center text-sm font-medium">{item.quantity}</span>
                              <button
                                onClick={() => updateQuantity(item.productId, 1)}
                                className="w-6 h-6 rounded-full bg-gray-200 flex items-center justify-center hover:bg-gray-300"
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 mt-2">
                            <button
                              onClick={() => {
                                setShowNoteFor(
                                  showNoteFor === item.productId ? null : item.productId
                                );
                                setNoteInput((prev) => ({
                                  ...prev,
                                  [item.productId]: item.specialInstructions || '',
                                }));
                              }}
                              className="text-xs text-blue-500 hover:text-blue-700 flex items-center gap-1"
                            >
                              <StickyNote className="w-3 h-3" />
                              {item.specialInstructions ? 'Edit note' : 'Add note'}
                            </button>
                            <button
                              onClick={() => removeFromCart(item.productId)}
                              className="text-xs text-red-400 hover:text-red-600 ml-auto flex items-center gap-1"
                            >
                              <Trash2 className="w-3 h-3" />
                              Remove
                            </button>
                          </div>

                          {showNoteFor === item.productId && (
                            <div className="mt-2 flex gap-2">
                              <Input
                                placeholder="e.g. no onions, extra spicy..."
                                value={noteInput[item.productId] || ''}
                                onChange={(e) =>
                                  setNoteInput((prev) => ({
                                    ...prev,
                                    [item.productId]: e.target.value,
                                  }))
                                }
                                className="text-xs h-8"
                                autoFocus
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') saveNote(item.productId);
                                  if (e.key === 'Escape') setShowNoteFor(null);
                                }}
                              />
                              <Button
                                size="sm"
                                className="h-8 px-2 bg-orange-600 hover:bg-orange-700"
                                onClick={() => saveNote(item.productId)}
                              >
                                <Check className="w-3 h-3" />
                              </Button>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </ScrollArea>

                <Separator className="my-3" />

                <div className="space-y-1 mb-4 text-sm">
                  <div className="flex justify-between text-gray-500">
                    <span>Subtotal</span>
                    <span>${getCartTotal().toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-gray-500">
                    <span>Tax (10%)</span>
                    <span>${(getCartTotal() * 0.1).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between font-bold text-base pt-1 border-t">
                    <span>Total</span>
                    <span>${(getCartTotal() * 1.1).toFixed(2)}</span>
                  </div>
                </div>

                <Button
                  className="w-full bg-orange-600 hover:bg-orange-700"
                  disabled={cart.length === 0 || isSubmitting}
                  onClick={submitOrder}
                >
                  {isSubmitting ? (
                    'Submitting...'
                  ) : (
                    <>
                      <Check className="w-4 h-4 mr-2" />
                      Submit Order
                    </>
                  )}
                </Button>

                {cart.length > 0 && (
                  <Button
                    variant="outline"
                    className="w-full mt-2 text-red-500 border-red-200 hover:bg-red-50"
                    onClick={() => setCart([])}
                  >
                    <Trash2 className="w-4 h-4 mr-2" />
                    Clear Order
                  </Button>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
};

export default WaiterInterface;
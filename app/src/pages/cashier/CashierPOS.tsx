import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { orderApi } from '@/services/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Separator } from '@/components/ui/separator';
import { useAuth } from '@/context/AuthContext';
import {
  ArrowLeft, LogOut, Receipt, CheckCircle, Clock, ChefHat,
  Wine, DollarSign, Search, Banknote, CreditCard, Smartphone,
  RotateCcw, Ticket
} from 'lucide-react';

interface POSOrderItem {
  id: number;
  product_name: string;
  product_price: string;
  quantity: number;
  special_instructions?: string;
}

interface POSOrder {
  id: number;
  table_number: string;
  status: string;
  total_amount: string;
  created_at: string;
  items: POSOrderItem[];
}

const CashierPOS: React.FC = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [orders, setOrders] = useState<POSOrder[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState<'pending' | 'tickets'>('pending');
  const [selectedOrder, setSelectedOrder] = useState<POSOrder | null>(null);
  const [showPaymentDialog, setShowPaymentDialog] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [tipAmount, setTipAmount] = useState('');
  const [discountAmount, setDiscountAmount] = useState('');

  const fetchOrders = async () => {
    try {
      const data = await orderApi.getAll();
      setOrders(
        (data as unknown as POSOrder[]).map((order) => ({
          ...order,
          items: order.items || [],
        }))
      );
    } catch (error) {
      console.error('Failed to load orders:', error);
    }
  };

useEffect(() => {
  const loadOrders = async () => {
    await fetchOrders();
  };

  loadOrders();

  const interval = setInterval(() => {
    loadOrders();
  }, 5000);

  return () => clearInterval(interval);
}, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const openPayment = (order: POSOrder) => {
    setSelectedOrder(order);
    setPaymentMethod('cash');
    setTipAmount('');
    setDiscountAmount('');
    setShowPaymentDialog(true);
  };

  const processPayment = async () => {
    if (!selectedOrder) return;
    try {
      await orderApi.processPayment(selectedOrder.id, {
        paymentMethod,
        tipAmount: parseFloat(tipAmount) || 0,
        discountAmount: parseFloat(discountAmount) || 0,
      });
      setShowPaymentDialog(false);
      setSelectedOrder(null);
      fetchOrders();
      alert('Payment processed successfully!');
    } catch (error) {
      console.error('Failed to process payment:', error);
      alert('Failed to process payment');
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

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending': return Clock;
      case 'preparing': return ChefHat;
      case 'ready': return CheckCircle;
      case 'served': return Wine;
      case 'paid': return DollarSign;
      default: return Receipt;
    }
  };

  const getPaymentIcon = (method: string) => {
    switch (method) {
      case 'cash': return Banknote;
      case 'card': return CreditCard;
      case 'mobile': return Smartphone;
      default: return DollarSign;
    }
  };

  const pendingOrders = orders.filter((o) => o.status !== 'paid');
  const ticketOrders = orders.filter((o) => o.status === 'paid');

  const filteredPending = pendingOrders.filter((order) => {
    if (!searchTerm) return true;
    return order.table_number?.toString().includes(searchTerm);
  });

  const filteredTickets = ticketOrders.filter((order) => {
    if (!searchTerm) return true;
    return order.table_number?.toString().includes(searchTerm);
  });

  const calculateSubtotal = (items: POSOrderItem[]) => {
    return items.reduce((sum, item) => sum + Number(item.product_price) * item.quantity, 0);
  };

  const calculateFinalTotal = () => {
    if (!selectedOrder) return 0;
    const subtotal = calculateSubtotal(selectedOrder.items);
    const tax = subtotal * 0.1;
    const tip = parseFloat(tipAmount) || 0;
    const discount = parseFloat(discountAmount) || 0;
    return subtotal + tax + tip - discount;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="outline" onClick={() => navigate('/dashboard')}>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
            <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
              <DollarSign className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <h1 className="font-bold text-lg">Cashier POS</h1>
              <p className="text-sm text-gray-500">{user?.name}</p>
            </div>
          </div>
          <Button variant="outline" onClick={handleLogout}>
            <LogOut className="w-4 h-4 mr-2" />
            Logout
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 p-6">
        <div className="max-w-6xl mx-auto">
          <div className="mb-6">
            <h2 className="text-2xl font-bold mb-2">
              {viewMode === 'pending' ? 'Orders Ready for Payment' : 'Paid Tickets'}
            </h2>
            <div className="flex gap-2 mb-4">
              <Button
                variant={viewMode === 'pending' ? 'default' : 'outline'}
                onClick={() => setViewMode('pending')}
                className={viewMode === 'pending' ? 'bg-green-600 hover:bg-green-700' : ''}
              >
                <Receipt className="w-4 h-4 mr-2" />
                Pending ({pendingOrders.length})
              </Button>
              <Button
                variant={viewMode === 'tickets' ? 'default' : 'outline'}
                onClick={() => setViewMode('tickets')}
                className={viewMode === 'tickets' ? 'bg-blue-600 hover:bg-blue-700' : ''}
              >
                <Ticket className="w-4 h-4 mr-2" />
                Tickets ({ticketOrders.length})
              </Button>
              <Button variant="outline" onClick={fetchOrders} className="ml-auto">
                <RotateCcw className="w-4 h-4 mr-2" />
                Refresh
              </Button>
            </div>
            <div className="relative max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <Input
                placeholder="Search by table number..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          {viewMode === 'pending' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredPending.map((order) => {
                const StatusIcon = getStatusIcon(order.status);
                const subtotal = calculateSubtotal(order.items);
                return (
                  <Card key={order.id} className="hover:shadow-md transition-shadow">
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <Badge className="text-lg">Table {order.table_number}</Badge>
                          <Badge className={`ml-2 ${getStatusColor(order.status)}`}>
                            <StatusIcon className="w-3 h-3 mr-1" />
                            {order.status}
                          </Badge>
                        </div>
                        <p className="text-sm text-gray-500">
                          {new Date(order.created_at).toLocaleTimeString()}
                        </p>
                      </div>

                      <div className="space-y-1 mb-4">
                        {(order.items || []).slice(0, 3).map((item) => (
                          <div key={item.id} className="flex justify-between text-sm">
                            <span>{item.quantity}x {item.product_name}</span>
                            <span>${(Number(item.product_price) * item.quantity).toFixed(2)}</span>
                          </div>
                        ))}
                        {(order.items || []).length > 3 && (
                          <p className="text-xs text-gray-400">
                            +{(order.items || []).length - 3} more items
                          </p>
                        )}
                      </div>

                      <Separator className="my-3" />

                      <div className="space-y-1 mb-4">
                        <div className="flex justify-between text-sm">
                          <span>Subtotal:</span>
                          <span>${subtotal.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span>Tax (10%):</span>
                          <span>${(subtotal * 0.1).toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between font-bold">
                          <span>Total:</span>
                          <span>${(subtotal * 1.1).toFixed(2)}</span>
                        </div>
                      </div>

                      <Button
                        className="w-full bg-green-600 hover:bg-green-700"
                        onClick={() => openPayment(order)}
                      >
                        <Receipt className="w-4 h-4 mr-2" />
                        Process Payment
                      </Button>
                    </CardContent>
                  </Card>
                );
              })}

              {filteredPending.length === 0 && (
                <Card className="col-span-full p-12 text-center">
                  <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold mb-2">All Caught Up!</h3>
                  <p className="text-gray-500">No orders waiting for payment</p>
                </Card>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredTickets.map((order) => {
                const subtotal = calculateSubtotal(order.items);
                return (
                  <Card key={order.id} className="overflow-hidden border-green-200">
                    <div className="bg-green-50 px-4 py-2 border-b border-green-100 flex items-center justify-between">
                      <span className="font-bold text-green-800">PAID</span>
                      <span className="text-sm text-green-600">
                        {new Date(order.created_at).toLocaleString()}
                      </span>
                    </div>
                    <CardContent className="p-4">
                      <div className="mb-3">
                        <Badge className="text-lg">Table {order.table_number}</Badge>
                        <span className="text-sm text-gray-500 ml-2">Order #{order.id}</span>
                      </div>

                      <div className="space-y-1 mb-4">
                        {(order.items || []).map((item) => (
                          <div key={item.id} className="flex justify-between text-sm">
                            <span>
                              {item.quantity}x {item.product_name}
                            </span>
                            <span>${(Number(item.product_price) * item.quantity).toFixed(2)}</span>
                          </div>
                        ))}
                      </div>

                      <Separator className="my-3" />

                      <div className="space-y-1">
                        <div className="flex justify-between text-sm">
                          <span>Subtotal:</span>
                          <span>${subtotal.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span>Tax (10%):</span>
                          <span>${(subtotal * 0.1).toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between font-bold text-green-700 text-lg pt-1 border-t">
                          <span>Paid Total:</span>
                          <span>${(subtotal * 1.1).toFixed(2)}</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}

              {filteredTickets.length === 0 && (
                <Card className="col-span-full p-12 text-center">
                  <Ticket className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold mb-2">No Tickets Yet</h3>
                  <p className="text-gray-500">Paid orders will appear here</p>
                </Card>
              )}
            </div>
          )}
        </div>
      </main>

      {/* Payment Dialog */}
      <Dialog open={showPaymentDialog} onOpenChange={setShowPaymentDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Process Payment</DialogTitle>
          </DialogHeader>

          {selectedOrder && (
            <div className="space-y-4">
              <div className="bg-gray-50 p-4 rounded-lg">
                <div className="flex justify-between mb-2">
                  <span className="text-gray-600">Table</span>
                  <span className="font-medium">{selectedOrder.table_number}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Items</span>
                  <span className="font-medium">{selectedOrder.items.length}</span>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Payment Method</Label>
                <div className="grid grid-cols-3 gap-2">
                  {['cash', 'card', 'mobile'].map((method) => {
                    const Icon = getPaymentIcon(method);
                    return (
                      <button
                        key={method}
                        onClick={() => setPaymentMethod(method)}
                        className={`p-3 rounded-lg border-2 flex flex-col items-center gap-1 transition-colors ${
                          paymentMethod === method
                            ? 'border-green-500 bg-green-50'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <Icon className="w-5 h-5" />
                        <span className="text-xs capitalize">{method}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="tip">Tip ($)</Label>
                  <Input
                    id="tip"
                    type="number"
                    step="0.01"
                    value={tipAmount}
                    onChange={(e) => setTipAmount(e.target.value)}
                    placeholder="0.00"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="discount">Discount ($)</Label>
                  <Input
                    id="discount"
                    type="number"
                    step="0.01"
                    value={discountAmount}
                    onChange={(e) => setDiscountAmount(e.target.value)}
                    placeholder="0.00"
                  />
                </div>
              </div>

              <div className="bg-green-50 p-4 rounded-lg space-y-1">
                <div className="flex justify-between text-sm">
                  <span>Subtotal:</span>
                  <span>${calculateSubtotal(selectedOrder.items).toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Tax:</span>
                  <span>${(calculateSubtotal(selectedOrder.items) * 0.1).toFixed(2)}</span>
                </div>
                {tipAmount && (
                  <div className="flex justify-between text-sm">
                    <span>Tip:</span>
                    <span>${parseFloat(tipAmount).toFixed(2)}</span>
                  </div>
                )}
                {discountAmount && (
                  <div className="flex justify-between text-sm">
                    <span>Discount:</span>
                    <span>-${parseFloat(discountAmount).toFixed(2)}</span>
                  </div>
                )}
                <Separator className="my-2" />
                <div className="flex justify-between text-xl font-bold">
                  <span>Total:</span>
                  <span>${calculateFinalTotal().toFixed(2)}</span>
                </div>
              </div>

              <Button
                className="w-full bg-green-600 hover:bg-green-700"
                onClick={processPayment}
              >
                <CheckCircle className="w-4 h-4 mr-2" />
                Complete Payment
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default CashierPOS;
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { orderItemApi, productApi } from '@/services/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuth } from '@/context/AuthContext';
import {
  LogOut, Clock, CheckCircle2, ChefHat, AlertCircle, Timer, UtensilsCrossed
} from 'lucide-react';

interface KitchenOrderItem {
  id: number;
  product_name: string;
  quantity: number;
  status: string;
  notes: string;
  order_number: string;
  table_id: number;
  order_time: string;
}

interface MenuItem {
  id: number;
  name: string;
  description?: string;
  price: number;
  is_available: boolean;
  category_name?: string;
}

const KitchenDisplay: React.FC = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [orders, setOrders] = useState<KitchenOrderItem[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [activeTab, setActiveTab] = useState('orders');

  const loadOrders = async () => {
    try {
      const data = await orderItemApi.getByStation('kitchen');
      setOrders(data as unknown as KitchenOrderItem[]);
    } catch (error) {
      console.error('Failed to load orders:', error);
    }
  };

  const loadMenu = async () => {
    try {
      const data = await productApi.getAll();
      // show only kitchen items
      const kitchenItems = (data as unknown as MenuItem[]).filter(
        (p) => (p as unknown as { station: string }).station === 'kitchen'
      );
      setMenuItems(kitchenItems);
    } catch (error) {
      console.error('Failed to load menu:', error);
    }
  };

  useEffect(() => {
    const init = async () => {
      await loadOrders();
      await loadMenu();
    };
    init();
    const interval = setInterval(() => {
      loadOrders();
      setCurrentTime(new Date());
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const updateItemStatus = async (itemId: number, status: string) => {
    try {
      await orderItemApi.updateStatus(itemId, status);
      loadOrders();
    } catch (error) {
      console.error('Failed to update status:', error);
    }
  };

  const getElapsedTime = (orderTime: string) => {
    if (!orderTime) return '0:00';
    const diff = Math.floor((new Date().getTime() - new Date(orderTime).getTime()) / 1000);
    return `${Math.floor(diff / 60)}:${(diff % 60).toString().padStart(2, '0')}`;
  };

  const getUrgencyColor = (orderTime: string, prepTime = 15) => {
    if (!orderTime) return 'border-green-500 bg-green-50';
    const elapsed = (new Date().getTime() - new Date(orderTime).getTime()) / 60000;
    if (elapsed > prepTime) return 'border-red-500 bg-red-50';
    if (elapsed > prepTime * 0.7) return 'border-yellow-500 bg-yellow-50';
    return 'border-green-500 bg-green-50';
  };

  const pendingOrders = orders.filter((o) => o.status === 'pending');
  const preparingOrders = orders.filter((o) => o.status === 'preparing');

  const renderOrderCard = (order: KitchenOrderItem) => (
    <Card
      key={order.id}
      className={`border-2 ${getUrgencyColor(order.order_time)} transition-all hover:shadow-lg`}
    >
      <CardContent className="p-4">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-2 flex-wrap">
            <Badge className="text-base px-3 py-1 bg-orange-600">
              Order #{order.order_number}
            </Badge>
          </div>
          <div className="flex items-center gap-1 text-sm font-medium text-gray-600">
            <Clock className="w-4 h-4" />
            {getElapsedTime(order.order_time)}
          </div>
        </div>

        <div className="mb-4">
          <h3 className="text-xl font-bold text-gray-800">{order.product_name}</h3>
          <p className="text-3xl font-bold text-orange-600 mt-1">×{order.quantity}</p>
          {order.notes && order.notes.trim() !== '' && (
            <div className="mt-2 p-2 bg-yellow-100 border border-yellow-300 rounded text-sm flex items-start gap-1">
              <AlertCircle className="w-4 h-4 text-yellow-600 mt-0.5 shrink-0" />
              <span>{order.notes}</span>
            </div>
          )}
        </div>

        <div className="flex gap-2">
          {order.status === 'pending' && (
            <Button
              className="flex-1 bg-blue-600 hover:bg-blue-700"
              onClick={() => updateItemStatus(order.id, 'preparing')}
            >
              <Timer className="w-4 h-4 mr-2" />
              Start Cooking
            </Button>
          )}
          {order.status === 'preparing' && (
            <Button
              className="flex-1 bg-green-600 hover:bg-green-700"
              onClick={() => updateItemStatus(order.id, 'ready')}
            >
              <CheckCircle2 className="w-4 h-4 mr-2" />
              Mark Ready
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-white shadow-sm border-b px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center">
              <ChefHat className="w-6 h-6 text-orange-600" />
            </div>
            <div>
              <h1 className="font-bold text-2xl">Kitchen Display</h1>
              <p className="text-sm text-gray-500">{user?.name}</p>
            </div>
          </div>
          <div className="flex items-center gap-6">
            <div className="text-right">
              <p className="text-3xl font-bold">{currentTime.toLocaleTimeString()}</p>
              <p className="text-sm text-gray-500">{currentTime.toLocaleDateString()}</p>
            </div>
            <Button variant="outline" onClick={handleLogout}>
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      {/* Stats Bar */}
      <div className="bg-orange-600 text-white px-6 py-3">
        <div className="flex items-center justify-center gap-12">
          <div className="text-center">
            <p className="text-3xl font-bold">{pendingOrders.length}</p>
            <p className="text-sm opacity-80">Pending</p>
          </div>
          <div className="w-px h-12 bg-white/30" />
          <div className="text-center">
            <p className="text-3xl font-bold">{preparingOrders.length}</p>
            <p className="text-sm opacity-80">Preparing</p>
          </div>
          <div className="w-px h-12 bg-white/30" />
          <div className="text-center">
            <p className="text-3xl font-bold">{orders.length}</p>
            <p className="text-sm opacity-80">Total Active</p>
          </div>
        </div>
      </div>

      <main className="p-6">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="mb-6">
            <TabsTrigger value="orders" className="flex items-center gap-2">
              <ChefHat className="w-4 h-4" />
              Active Orders
            </TabsTrigger>
            <TabsTrigger value="menu" className="flex items-center gap-2">
              <UtensilsCrossed className="w-4 h-4" />
              Menu / Stock
            </TabsTrigger>
          </TabsList>

          {/* Orders Tab */}
          <TabsContent value="orders">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div>
                <h2 className="text-xl font-bold flex items-center gap-2 mb-4">
                  <AlertCircle className="w-5 h-5 text-red-500" />
                  Pending
                  <Badge className="bg-red-100 text-red-700">{pendingOrders.length}</Badge>
                </h2>
                <div className="space-y-4">
                  {pendingOrders.length === 0 ? (
                    <Card className="p-8 text-center">
                      <ChefHat className="w-12 h-12 mx-auto mb-2 text-gray-300" />
                      <p className="text-gray-500">No pending orders</p>
                    </Card>
                  ) : (
                    pendingOrders.map(renderOrderCard)
                  )}
                </div>
              </div>

              <div>
                <h2 className="text-xl font-bold flex items-center gap-2 mb-4">
                  <Timer className="w-5 h-5 text-blue-500" />
                  In Progress
                  <Badge className="bg-blue-100 text-blue-700">{preparingOrders.length}</Badge>
                </h2>
                <div className="space-y-4">
                  {preparingOrders.length === 0 ? (
                    <Card className="p-8 text-center">
                      <Timer className="w-12 h-12 mx-auto mb-2 text-gray-300" />
                      <p className="text-gray-500">No orders in progress</p>
                    </Card>
                  ) : (
                    preparingOrders.map(renderOrderCard)
                  )}
                </div>
              </div>
            </div>
          </TabsContent>

          {/* Menu/Stock Tab */}
          <TabsContent value="menu">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {menuItems.length === 0 ? (
                <Card className="col-span-full p-8 text-center">
                  <p className="text-gray-500">No menu items found</p>
                </Card>
              ) : (
                menuItems.map((item) => (
                  <Card
                    key={item.id}
                    className={`border-2 ${
                      item.is_available
                        ? 'border-green-200 bg-green-50'
                        : 'border-red-200 bg-red-50 opacity-70'
                    }`}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h3 className="font-bold text-gray-800">{item.name}</h3>
                          {item.description && (
                            <p className="text-xs text-gray-500 mt-0.5">{item.description}</p>
                          )}
                          <p className="text-green-600 font-medium mt-1">
                            ${Number(item.price).toFixed(2)}
                          </p>
                        </div>
                        <Badge
                          className={
                            item.is_available
                              ? 'bg-green-100 text-green-700'
                              : 'bg-red-100 text-red-700'
                          }
                        >
                          {item.is_available ? 'In Stock' : 'Out of Stock'}
                        </Badge>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
};

export default KitchenDisplay;
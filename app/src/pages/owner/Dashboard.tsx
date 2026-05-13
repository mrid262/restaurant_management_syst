import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { reportApi } from '@/services/api';
import type { DashboardStats } from '@/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  LayoutDashboard, Users, Utensils, Table, ClipboardList, 
  TrendingUp, AlertTriangle, LogOut, DollarSign, ChefHat, Wine,
  UserCircle, CreditCard
} from 'lucide-react';

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);

     useEffect(() => {
    const fetchStats = async () => {
      try {
        const data = await reportApi.getDashboardStats();
        setStats(data);
      } catch (error) {
        console.error('Failed to load dashboard stats:', error);
      }
    };
    fetchStats();
  }, []);
  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  const statCards = [
    {
      title: "Today's Sales",
      value: stats ? formatCurrency(stats.todaySales) : '$0.00',
      icon: DollarSign,
      color: 'bg-green-100 text-green-600',
    },
    {
      title: "Today's Orders",
      value: stats?.todayOrders || 0,
      icon: ClipboardList,
      color: 'bg-blue-100 text-blue-600',
    },
    {
      title: 'Active Orders',
      value: stats?.activeOrders || 0,
      icon: TrendingUp,
      color: 'bg-purple-100 text-purple-600',
    },
    {
      title: 'Kitchen Pending',
      value: stats?.pendingKitchen || 0,
      icon: ChefHat,
      color: 'bg-orange-100 text-orange-600',
    },
    {
      title: 'Bar Pending',
      value: stats?.pendingBar || 0,
      icon: Wine,
      color: 'bg-pink-100 text-pink-600',
    },
    {
      title: 'Low Stock Items',
      value: stats?.lowStockItems || 0,
      icon: AlertTriangle,
      color: 'bg-red-100 text-red-600',
    },
  ];

  const menuItems = [
    { label: 'Dashboard', icon: LayoutDashboard, path: '/dashboard', active: true },
    { label: 'Employees', icon: Users, path: '/employees' },
    { label: 'Menu Items', icon: Utensils, path: '/menu' },
    { label: 'Tables', icon: Table, path: '/tables' },
    { label: 'Orders', icon: ClipboardList, path: '/orders' },
    { label: 'Reports', icon: TrendingUp, path: '/reports' },
    { label: 'Waiter Station', icon: UserCircle, path: '/waiter' },
    { label: 'Cashier POS', icon: CreditCard, path: '/cashier' },
  ];

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <aside className="w-64 bg-white shadow-md">
        <div className="p-6 border-b">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center">
              <Utensils className="w-5 h-5 text-orange-600" />
            </div>
            <div>
              <h1 className="font-bold text-lg">Restaurant</h1>
              <p className="text-xs text-gray-500">Management System</p>
            </div>
          </div>
        </div>

        <nav className="p-4 space-y-1">
          {menuItems.map((item) => (
            <button
              key={item.label}
              onClick={() => navigate(item.path)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-colors ${
                item.active
                  ? 'bg-orange-50 text-orange-600'
                  : 'hover:bg-gray-50 text-gray-700'
              }`}
            >
              <item.icon className="w-5 h-5" />
              {item.label}
            </button>
          ))}
        </nav>

        <div className="absolute bottom-0 left-0 right-0 p-4 border-t bg-white">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
              <Users className="w-5 h-5 text-gray-500" />
            </div>
            <div>
              <p className="font-medium text-sm">{user?.name}</p>
              <Badge variant="secondary" className="text-xs capitalize">
                {user?.role}
              </Badge>
            </div>
          </div>
          <Button
            variant="outline"
            className="w-full"
            onClick={handleLogout}
          >
            <LogOut className="w-4 h-4 mr-2" />
            Logout
          </Button>
        </div>
      </aside>

      <main className="flex-1 p-8 overflow-auto">
        <div className="max-w-7xl mx-auto">
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-gray-900">Dashboard</h2>
            <p className="text-gray-500">Welcome back! Here's what's happening today.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            {statCards.map((stat, index) => (
              <Card key={index}>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-500">{stat.title}</p>
                      <p className="text-3xl font-bold mt-2">{stat.value}</p>
                    </div>
                    <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${stat.color}`}>
                      <stat.icon className="w-6 h-6" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4">
                  <Button 
                    variant="outline" 
                    className="h-20 flex flex-col items-center justify-center gap-2"
                    onClick={() => navigate('/employees')}
                  >
                    <Users className="w-6 h-6" />
                    Manage Staff
                  </Button>
                  <Button 
                    variant="outline" 
                    className="h-20 flex flex-col items-center justify-center gap-2"
                    onClick={() => navigate('/menu')}
                  >
                    <Utensils className="w-6 h-6" />
                    Edit Menu
                  </Button>
                  <Button 
                    variant="outline" 
                    className="h-20 flex flex-col items-center justify-center gap-2"
                    onClick={() => navigate('/tables')}
                  >
                    <Table className="w-6 h-6" />
                    Manage Tables
                  </Button>
                  <Button 
                    variant="outline" 
                    className="h-20 flex flex-col items-center justify-center gap-2"
                    onClick={() => navigate('/orders')}
                  >
                    <ClipboardList className="w-6 h-6" />
                    View Orders
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>System Status</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Database Connection</span>
                    <Badge className="bg-green-100 text-green-700">Connected</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">API Status</span>
                    <Badge className="bg-green-100 text-green-700">Online</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Last Sync</span>
                    <span className="text-sm text-gray-500">Just now</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Version</span>
                    <span className="text-sm text-gray-500">v1.0.0</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
import React, { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Utensils, Loader2 } from 'lucide-react';

const Login: React.FC = () => {
  const navigate = useNavigate();
  const { login, user } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // ✅ useCallback so it's stable and can be added to useEffect deps
  const redirectBasedOnRole = useCallback((role: string) => {
    switch (role) {
      case 'owner':
      case 'manager':
        navigate('/dashboard');
        break;
      case 'waiter':
        navigate('/waiter');
        break;
      case 'kitchen':
        navigate('/kitchen');
        break;
      case 'bar':
        navigate('/bar');
        break;
      case 'cashier':
        navigate('/cashier');
        break;
      default:
        navigate('/dashboard');
    }
  }, [navigate]);

  // ✅ redirectBasedOnRole now safely included in deps
  React.useEffect(() => {
    if (user) {
      redirectBasedOnRole(user.role);
    }
  }, [user, redirectBasedOnRole]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      await login(email, password);
      // user will be set and useEffect will redirect
    } catch (err) {
      // ✅ no more 'any' — properly typed error handling
      const message = err instanceof Error ? err.message : 'Invalid email or password';
      setError(message);
    } finally {
      setIsLoading(false);
    }
  };

  const quickLogin = (role: string) => {
    const emails: Record<string, string> = {
      owner: 'owner@restaurant.com',
      manager: 'manager@restaurant.com',
      waiter: 'waiter1@restaurant.com',
      cashier: 'cashier@restaurant.com',
      kitchen: 'kitchen@restaurant.com',
      bar: 'bar@restaurant.com',
    };
    setEmail(emails[role] || '');
    setPassword('password');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-orange-50 to-red-50 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mb-4">
            <Utensils className="w-8 h-8 text-orange-600" />
          </div>
          <CardTitle className="text-2xl font-bold">Restaurant Management</CardTitle>
          <CardDescription>Sign in to access your dashboard</CardDescription>
        </CardHeader>
        <CardContent>
          {error && (
            <Alert variant="destructive" className="mb-4">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <Button
              type="submit"
              className="w-full bg-orange-600 hover:bg-orange-700"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Signing in...
                </>
              ) : (
                'Sign In'
              )}
            </Button>
          </form>

          <div className="mt-6">
            <p className="text-sm text-gray-500 text-center mb-3">Quick Login (Demo)</p>
            <div className="grid grid-cols-3 gap-2">
              {['owner', 'manager', 'waiter', 'cashier', 'kitchen', 'bar'].map((role) => (
                <button
                  key={role}
                  onClick={() => quickLogin(role)}
                  className="text-xs px-2 py-1 bg-gray-100 hover:bg-gray-200 rounded capitalize transition-colors"
                >
                  {role}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4 text-center text-sm text-gray-500">
            <p>Default password for all demo accounts:</p>
            <code className="bg-gray-100 px-2 py-1 rounded">password</code>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Login;
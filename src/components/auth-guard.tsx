
'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Smartphone, Lock, User, AlertCircle } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';

/**
 * Authentication Guard component that protects the entire application.
 * It uses a custom username/password from localStorage or defaults to admin / 123.
 */
export function AuthGuard({ children }: { children: React.ReactNode }) {
  const [isLoggedIn, setIsLoggedIn] = useState<boolean | null>(null);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    // Check for existing session on mount
    const session = localStorage.getItem('nanofix_session');
    setIsLoggedIn(session === 'active');
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Get custom credentials or fallback to defaults
    const targetUsername = localStorage.getItem('nanofix_custom_username') || 'admin';
    const targetPassword = localStorage.getItem('nanofix_custom_password') || '123';

    if (username === targetUsername && password === targetPassword) {
      localStorage.setItem('nanofix_session', 'active');
      setIsLoggedIn(true);
      setError('');
    } else {
      setError('Invalid username or password');
    }
  };

  // Prevent flash of login screen while checking session
  if (isLoggedIn === null) return null;

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/20 via-background to-background">
        <div className="w-full max-w-md space-y-8 animate-in fade-in zoom-in-95 duration-500">
          <div className="text-center space-y-2">
            <div className="inline-flex p-4 rounded-3xl bg-primary/10 mb-2">
              <Smartphone className="w-12 h-12 text-primary" />
            </div>
            <h1 className="text-4xl font-headline font-bold tracking-tight">NanoFix</h1>
            <p className="text-muted-foreground font-medium uppercase tracking-[0.2em] text-xs">Mobile Solution Terminal</p>
          </div>

          <Card className="glass-panel border-white/5 shadow-2xl backdrop-blur-xl">
            <CardHeader>
              <CardTitle className="font-headline text-2xl">Terminal Login</CardTitle>
              <CardDescription>Enter credentials to access the POS system</CardDescription>
            </CardHeader>
            <form onSubmit={handleLogin}>
              <CardContent className="space-y-4">
                {error && (
                  <Alert variant="destructive" className="bg-destructive/10 border-destructive/20 text-destructive py-2">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription className="text-xs font-bold">{error}</AlertDescription>
                  </Alert>
                )}
                <div className="space-y-2">
                  <Label htmlFor="username">Username</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                    <Input
                      id="username"
                      placeholder="Enter username"
                      className="pl-10 h-12 bg-secondary/30"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      required
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                    <Input
                      id="password"
                      type="password"
                      placeholder="••••"
                      className="pl-10 h-12 bg-secondary/30"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                    />
                  </div>
                </div>
              </CardContent>
              <CardFooter>
                <Button type="submit" className="w-full h-14 text-lg font-headline font-bold rounded-xl shadow-lg shadow-primary/20 hover:shadow-primary/40 transition-all">
                  Authenticate Terminal
                </Button>
              </CardFooter>
            </form>
          </Card>
          
          <p className="text-center text-[10px] text-muted-foreground uppercase tracking-widest font-bold">
            Authorized Personnel Only
          </p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}

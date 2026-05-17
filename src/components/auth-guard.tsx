
'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Smartphone, Lock, User, AlertCircle, Eye, EyeOff, KeyRound } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";

/**
 * Authentication Guard component that protects the entire application.
 * It uses a custom username/password from localStorage or defaults to admin / 123.
 * Includes password visibility toggle and a PIN-based recovery mechanism.
 */
export function AuthGuard({ children }: { children: React.ReactNode }) {
  const { toast } = useToast();
  const [isLoggedIn, setIsLoggedIn] = useState<boolean | null>(null);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  // Recovery State
  const [isRecoveryOpen, setIsRecoveryOpen] = useState(false);
  const [enteredPin, setEnteredPin] = useState('');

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

  const handleRecoverPassword = () => {
    const savedPin = localStorage.getItem('nanofix_recovery_pin') || '0000';
    
    if (enteredPin === savedPin) {
      localStorage.setItem('nanofix_custom_password', '123');
      setIsRecoveryOpen(false);
      setEnteredPin('');
      toast({
        title: "Password Reset Success",
        description: "Your password has been reset to default: 123",
      });
      setError('');
    } else {
      toast({
        title: "Recovery Failed",
        description: "Incorrect Secret PIN. Access denied.",
        variant: "destructive"
      });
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
                  <div className="flex items-center justify-between">
                    <Label htmlFor="password">Password</Label>
                    <button 
                      type="button"
                      onClick={() => setIsRecoveryOpen(true)}
                      className="text-[10px] font-bold text-primary hover:text-accent transition-colors uppercase tracking-widest"
                    >
                      Forgot Password?
                    </button>
                  </div>
                  <div className="relative">
                    <Lock className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                    <Input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      placeholder="••••"
                      className="pl-10 pr-10 h-12 bg-secondary/30"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-3 text-muted-foreground hover:text-foreground"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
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

        {/* Password Recovery Dialog */}
        <Dialog open={isRecoveryOpen} onOpenChange={setIsRecoveryOpen}>
          <DialogContent className="glass-panel border-border sm:max-w-[400px]">
            <DialogHeader>
              <DialogTitle className="font-headline flex items-center gap-2">
                <KeyRound className="w-5 h-5 text-primary" />
                Password Recovery
              </DialogTitle>
              <DialogDescription>
                Enter your 4-digit Secret Recovery PIN to reset your terminal password.
              </DialogDescription>
            </DialogHeader>
            <div className="py-4">
              <Label className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-2 block">Recovery PIN</Label>
              <Input
                type="password"
                maxLength={4}
                placeholder="0000"
                className="text-center text-2xl tracking-[1em] h-14 font-headline bg-secondary/30 border-border"
                value={enteredPin}
                onChange={(e) => setEnteredPin(e.target.value.replace(/\D/g, ''))}
              />
            </div>
            <DialogFooter>
              <Button onClick={handleRecoverPassword} className="w-full rounded-xl">Reset Password to "123"</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    );
  }

  return <>{children}</>;
}

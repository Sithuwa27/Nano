
import type {Metadata} from 'next';
import './globals.css';
import {SidebarProvider} from '@/components/ui/sidebar';
import {AppSidebar} from '@/components/app-sidebar';
import {TopNav} from '@/components/top-nav';
import {Toaster} from '@/components/ui/toaster';
import {PointerEventsCleanup} from '@/components/pointer-events-cleanup';
import {PWARegistration} from '@/components/pwa-registration';
import {AuthGuard} from '@/components/auth-guard';

export const metadata: Metadata = {
  title: 'NanoFix Mobile Solution',
  description: 'Smart POS for Mobile Repair & Accessories',
  manifest: '/manifest.json',
  themeColor: '#6366f1',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'NanoFix',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Space+Grotesk:wght@400;500;600;700&display=swap" rel="stylesheet" />
        <link rel="manifest" href="/manifest.json" />
        <meta name="theme-color" content="#6366f1" />
      </head>
      <body className="font-body antialiased bg-background text-foreground">
        <PWARegistration />
        <PointerEventsCleanup />
        <AuthGuard>
          <SidebarProvider>
            <div className="flex min-h-screen w-full">
              <AppSidebar />
              <div className="flex-1 flex flex-col min-w-0">
                <TopNav />
                <main className="flex-1 overflow-auto p-6 md:p-8">
                  {children}
                </main>
              </div>
            </div>
          </SidebarProvider>
        </AuthGuard>
        <Toaster />
      </body>
    </html>
  );
}

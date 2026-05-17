
"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { 
  LayoutDashboard, 
  Package, 
  CreditCard, 
  Smartphone,
  Menu
} from "lucide-react"
import { cn } from "@/lib/utils"
import { SidebarTrigger } from "@/components/ui/sidebar"

const navItems = [
  { name: "Dashboard", icon: LayoutDashboard, href: "/" },
  { name: "Billing", icon: CreditCard, href: "/checkout" },
  { name: "Inventory", icon: Package, href: "/inventory" },
]

export function TopNav() {
  const pathname = usePathname()

  return (
    <nav className="sticky top-0 z-40 w-full border-b border-border bg-card/80 backdrop-blur-md h-16 flex items-center justify-between px-4 md:px-8">
      <div className="flex items-center gap-4">
        <SidebarTrigger className="md:hidden" />
        <div className="flex items-center gap-2">
          <div className="bg-primary p-1.5 rounded-lg">
            <Smartphone className="w-5 h-5 text-primary-foreground" />
          </div>
          <span className="font-headline font-bold text-sm hidden sm:inline-block">MobiPOS</span>
        </div>
      </div>

      <div className="flex items-center gap-1 md:gap-2">
        {navItems.map((item) => {
          const isActive = pathname === item.href
          return (
            <Link 
              key={item.name}
              href={item.href}
              className={cn(
                "flex items-center gap-2 px-3 py-2 rounded-xl transition-all duration-200 text-sm font-medium",
                isActive 
                  ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20" 
                  : "text-muted-foreground hover:bg-secondary hover:text-foreground"
              )}
            >
              <item.icon className="w-4 h-4" />
              <span className={cn(
                "hidden md:inline-block",
                isActive && "inline-block"
              )}>
                {item.name}
              </span>
            </Link>
          )
        })}
      </div>

      <div className="w-10 md:hidden" /> {/* Spacer for symmetry on mobile */}
      <div className="hidden md:flex items-center gap-2">
         <div className="w-2 h-2 rounded-full bg-accent animate-pulse" />
         <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">System Ready</span>
      </div>
    </nav>
  )
}

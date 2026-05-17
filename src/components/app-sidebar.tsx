"use client"

import {
  LayoutDashboard,
  Package,
  Smartphone,
  Receipt,
  Settings,
  PlusCircle,
  Menu,
  ChevronRight,
  LogOut,
  CreditCard
} from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarSeparator,
} from "@/components/ui/sidebar"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

const navItems = [
  { name: "Dashboard", icon: LayoutDashboard, href: "/" },
  { name: "Billing & POS", icon: CreditCard, href: "/checkout" },
  { name: "Inventory", icon: Package, href: "/inventory" },
  { name: "Repair AI", icon: Smartphone, href: "/repairs" },
  { name: "History", icon: Receipt, href: "/invoices" },
]

export function AppSidebar() {
  const pathname = usePathname()

  return (
    <Sidebar className="border-r border-border bg-card">
      <SidebarHeader className="p-6">
        <div className="flex items-center gap-3">
          <div className="bg-primary p-2 rounded-lg">
            <Smartphone className="w-6 h-6 text-primary-foreground" />
          </div>
          <div>
            <h1 className="font-headline font-bold text-lg leading-tight">NanoFix</h1>
            <p className="text-xs text-muted-foreground">Mobile Solution</p>
          </div>
        </div>
      </SidebarHeader>
      
      <SidebarSeparator />
      
      <SidebarContent className="px-3 py-4">
        <SidebarMenu>
          {navItems.map((item) => (
            <SidebarMenuItem key={item.name}>
              <SidebarMenuButton
                asChild
                isActive={pathname === item.href}
                className={`flex items-center gap-3 px-4 py-6 rounded-xl transition-all duration-200 ${
                  pathname === item.href 
                    ? "bg-primary/10 text-primary shadow-sm" 
                    : "hover:bg-secondary text-muted-foreground hover:text-foreground"
                }`}
              >
                <Link href={item.href}>
                  <item.icon className="w-5 h-5" />
                  <span className="font-medium">{item.name}</span>
                  {pathname === item.href && (
                    <ChevronRight className="ml-auto w-4 h-4 opacity-50" />
                  )}
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarContent>

      <SidebarFooter className="p-4 mt-auto">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton className="w-full flex items-center gap-3 px-4 py-6 hover:bg-secondary rounded-xl">
              <Settings className="w-5 h-5 text-muted-foreground" />
              <span className="font-medium">Settings</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <div className="flex items-center gap-3 px-4 py-4 rounded-xl mt-4 bg-secondary/50 border border-border">
              <Avatar className="w-10 h-10 border border-primary/20">
                <AvatarImage src="https://picsum.photos/seed/staff1/100" />
                <AvatarFallback>AD</AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold truncate">Admin Staff</p>
                <p className="text-xs text-muted-foreground truncate">NanoFix #01</p>
              </div>
              <button className="text-muted-foreground hover:text-destructive transition-colors">
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <div className="px-4 py-4 mt-2">
              <p className="text-[10px] text-muted-foreground/40 font-bold uppercase tracking-[0.2em] text-center">
                Developed by Sithum Kalhara
              </p>
            </div>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  )
}

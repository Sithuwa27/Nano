
"use client"

import { useState, useEffect } from "react"
import { 
  TrendingUp, 
  Package, 
  Smartphone, 
  Clock, 
  AlertTriangle, 
  Banknote,
  User
} from "lucide-react"
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card"
import {
  Area,
  AreaChart,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Bar,
  BarChart,
  CartesianGrid
} from "recharts"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"

export default function DashboardPage() {
  const [stats, setStats] = useState({
    dailyRevenue: 0,
    repairsActive: 0,
    repairsPending: 0,
    repairsInProgress: 0,
    salesVolume: 0,
    lowStockCount: 0,
    totalRevenue: 0
  })
  const [recentRepairs, setRecentRepairs] = useState<any[]>([])
  const [isMounted, setIsMounted] = useState(false)

  useEffect(() => {
    // Load all data from LocalStorage
    const savedInvoices = JSON.parse(localStorage.getItem("nanofix_invoices") || "[]")
    const savedInventory = JSON.parse(localStorage.getItem("nanofix_inventory") || "[]")
    const savedRepairs = JSON.parse(localStorage.getItem("nanofix_repairs") || "[]")
    
    const today = new Date().toISOString().split('T')[0]
    const todayInvoices = savedInvoices.filter((inv: any) => inv.date === today)
    
    const dailyRevenue = todayInvoices.reduce((acc: number, inv: any) => acc + inv.amount, 0)
    const salesVolume = todayInvoices.length
    const lowStockCount = savedInventory.filter((item: any) => item.stock < 10 && item.stock > 0).length
    const totalRevenue = savedInvoices.reduce((acc: number, inv: any) => acc + inv.amount, 0)

    // Calculate Active Repairs (Pending + In-Progress)
    const pending = savedRepairs.filter((r: any) => r.status === 'Pending').length
    const inProgress = savedRepairs.filter((r: any) => r.status === 'In-Progress').length
    
    setStats({
      dailyRevenue,
      repairsActive: pending + inProgress,
      repairsPending: pending,
      repairsInProgress: inProgress,
      salesVolume,
      lowStockCount,
      totalRevenue
    })

    // Get 3 most recent repairs from the top of the queue
    setRecentRepairs(savedRepairs.slice(0, 3))
    
    setIsMounted(true)
  }, [])

  const chartData = [
    { name: "Mon", sales: 40000, repairs: 24000 },
    { name: "Tue", sales: 30000, repairs: 13900 },
    { name: "Wed", sales: 20000, repairs: 98000 },
    { name: "Thu", sales: 27800, repairs: 39000 },
    { name: "Fri", sales: 18900, repairs: 48000 },
    { name: "Sat", sales: 23900, repairs: 38000 },
    { name: "Sun", sales: stats.dailyRevenue, repairs: 43000 },
  ]

  const topAccessories = [
    { name: "Screen Protectors", count: 145 },
    { name: "Fast Chargers", count: 86 },
    { name: "iPhone Cases", count: 62 },
    { name: "AirPods Pro", count: 42 },
  ]

  if (!isMounted) return null

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-3xl font-headline font-bold">Performance Dashboard</h2>
          <p className="text-muted-foreground">Live insights for NanoFix Mobile Solution</p>
        </div>
        <div className="flex gap-2">
          <Badge variant="outline" className="px-4 py-1 text-xs border-primary/20 text-primary uppercase tracking-widest font-bold">
            Live Feed
          </Badge>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="glass-panel border-none shadow-xl">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Daily Revenue</CardTitle>
            <Banknote className="w-4 h-4 text-accent" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-headline font-bold">Rs. {stats.dailyRevenue.toLocaleString()}</div>
            <p className="text-xs text-accent mt-1 flex items-center gap-1">
              <TrendingUp className="w-3 h-3" /> Today's earnings
            </p>
          </CardContent>
        </Card>

        <Card className="glass-panel border-none shadow-xl">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Repairs Active</CardTitle>
            <Clock className="w-4 h-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-headline font-bold">{stats.repairsActive}</div>
            <Progress 
              value={stats.repairsActive > 0 ? (stats.repairsInProgress / stats.repairsActive) * 100 : 0} 
              className="h-1 mt-2 bg-secondary" 
            />
            <p className="text-xs text-muted-foreground mt-2">
              {stats.repairsPending} pending, {stats.repairsInProgress} in-progress
            </p>
          </CardContent>
        </Card>

        <Card className="glass-panel border-none shadow-xl">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Sales Today</CardTitle>
            <Package className="w-4 h-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-headline font-bold">{stats.salesVolume}</div>
            <p className="text-xs text-muted-foreground mt-1">Units sold today</p>
          </CardContent>
        </Card>

        <Card className="glass-panel border-none shadow-xl">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Low Stock SKUs</CardTitle>
            <AlertTriangle className="w-4 h-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-headline font-bold">{stats.lowStockCount}</div>
            <p className="text-xs text-destructive mt-1">Reorder alerts active</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 glass-panel border-none shadow-xl">
          <CardHeader>
            <CardTitle className="font-headline">Revenue Trend</CardTitle>
            <CardDescription>Daily sales vs repair income (in Rs.)</CardDescription>
          </CardHeader>
          <CardContent className="h-[300px] w-full pt-4">
            <ChartContainer config={{
              sales: { label: "Accessories", color: "hsl(var(--chart-1))" },
              repairs: { label: "Repairs", color: "hsl(var(--chart-2))" },
            }}>
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--chart-1))" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="hsl(var(--chart-1))" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorRepairs" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--chart-2))" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="hsl(var(--chart-2))" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Area type="monotone" dataKey="sales" stroke="hsl(var(--chart-1))" fillOpacity={1} fill="url(#colorSales)" strokeWidth={2} />
                <Area type="monotone" dataKey="repairs" stroke="hsl(var(--chart-2))" fillOpacity={1} fill="url(#colorRepairs)" strokeWidth={2} />
              </AreaChart>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card className="glass-panel border-none shadow-xl">
          <CardHeader>
            <CardTitle className="font-headline">Market Leaders</CardTitle>
            <CardDescription>Units sold by category</CardDescription>
          </CardHeader>
          <CardContent className="h-[300px] w-full pt-4">
            <ChartContainer config={{ count: { label: "Units Sold", color: "hsl(var(--primary))" } }}>
              <BarChart data={topAccessories} layout="vertical" margin={{ left: 0 }}>
                <XAxis type="number" hide />
                <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} width={100} tick={{ fill: 'hsl(var(--foreground))', fontSize: 11, fontWeight: 500 }} />
                <ChartTooltip content={<ChartTooltipContent hideLabel />} />
                <Bar dataKey="count" radius={[0, 4, 4, 0]} barSize={32} fill="hsl(var(--primary))" />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>

      <Card className="glass-panel border-none shadow-xl overflow-hidden">
        <CardHeader className="flex flex-row items-center justify-between bg-card/50 border-b border-border/50">
          <div>
            <CardTitle className="font-headline">Repair Job Queue</CardTitle>
            <CardDescription>Live status tracking for active customer devices</CardDescription>
          </div>
          <Badge variant="outline" className="cursor-pointer hover:bg-secondary border-primary/20 text-primary">
            TRACKER LIVE
          </Badge>
        </CardHeader>
        <CardContent className="pt-6">
          <div className="space-y-4">
            {recentRepairs.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground italic text-sm">
                No active repairs in the queue.
              </div>
            ) : recentRepairs.map((repair) => (
              <div key={repair.id} className="flex items-center justify-between p-4 rounded-xl bg-secondary/20 border border-border/50 hover:border-primary/30 transition-all cursor-pointer group">
                <div className="flex items-center gap-4">
                  <div className="p-2 rounded-lg bg-secondary text-primary group-hover:scale-110 transition-transform shadow-inner">
                    <Smartphone className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="font-bold flex items-center gap-2">
                      {repair.deviceModel}
                      <span className="text-[10px] text-muted-foreground bg-secondary px-1.5 py-0.5 rounded uppercase font-bold border border-white/5">{repair.id}</span>
                    </div>
                    <p className="text-sm text-muted-foreground truncate max-w-[200px] md:max-w-md">{repair.issue}</p>
                  </div>
                </div>
                <div className="text-right">
                  <Badge 
                    className={`status-badge border-none mb-1 ${
                      repair.status === 'Completed' ? 'bg-accent/20 text-accent' : 
                      repair.status === 'In-Progress' ? 'bg-primary/20 text-primary' : 
                      'bg-muted text-muted-foreground'
                    }`}
                  >
                    {repair.status}
                  </Badge>
                  <p className="text-xs text-muted-foreground flex items-center justify-end gap-1 font-medium">
                    <User className="w-3 h-3" /> {repair.customerName}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

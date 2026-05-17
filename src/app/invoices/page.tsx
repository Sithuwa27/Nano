
"use client"

import { useState, useEffect } from "react"
import { 
  Receipt, 
  Search, 
  FileDown, 
  Share2, 
  Filter, 
  Calendar,
  ExternalLink,
  CheckCircle2,
  Clock,
  User,
  MoreVertical,
  Download,
  Trash2
} from "lucide-react"
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Separator } from "@/components/ui/separator"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useToast } from "@/hooks/use-toast"

export default function InvoicesPage() {
  const { toast } = useToast()
  const [searchTerm, setSearchTerm] = useState("")
  const [invoices, setInvoices] = useState<any[]>([])
  const [isMounted, setIsMounted] = useState(false)

  useEffect(() => {
    const saved = localStorage.getItem("nanofix_invoices")
    if (saved) {
      setInvoices(JSON.parse(saved))
    }
    setIsMounted(true)
  }, [])

  const filteredInvoices = invoices.filter(inv => 
    inv.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
    inv.customer.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const handleShareWhatsApp = (invoice: any) => {
    if (!invoice.phone) {
      toast({
        title: "No Phone Number",
        description: "This invoice doesn't have a contact number.",
        variant: "destructive"
      })
      return
    }

    // WhatsApp Number Formatting Logic
    let formattedPhone = invoice.phone.replace(/\D/g, '') // Strip non-digits
    if (formattedPhone.startsWith('0')) {
      formattedPhone = '94' + formattedPhone.substring(1)
    }

    const message = `*NanoFix Mobile Solution - Receipt Reminder*\nInvoice ID: ${invoice.id}\nCustomer: ${invoice.customer}\nTotal: Rs. ${invoice.amount.toLocaleString()}`
    const encodedMessage = encodeURIComponent(message)
    const whatsappUrl = `https://wa.me/${formattedPhone}?text=${encodedMessage}`
    window.open(whatsappUrl, '_blank')
  }

  const handleDeleteInvoice = (id: string) => {
    const updated = invoices.filter(inv => inv.id !== id)
    setInvoices(updated)
    localStorage.setItem("nanofix_invoices", JSON.stringify(updated))
    toast({
      title: "Invoice Removed",
      description: `Record ${id} has been deleted from history.`,
    })
  }

  if (!isMounted) return null

  const totalRevenue = invoices.reduce((acc, inv) => acc + inv.amount, 0)
  const monthlyGoal = 1200000
  const progressPercent = Math.min((totalRevenue / monthlyGoal) * 100, 100)

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-3xl font-headline font-bold">Billing & Invoices</h2>
          <p className="text-muted-foreground">Digital receipts and customer transaction history</p>
        </div>
        <Button className="gap-2 rounded-xl h-12 px-6">
          <Calendar className="w-4 h-4" /> View Statements
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-3 space-y-6">
          <div className="glass-panel rounded-2xl border-none shadow-xl overflow-hidden">
            <div className="p-6 flex flex-col md:flex-row gap-4 justify-between items-center bg-card/50 border-b border-border">
              <div className="relative w-full md:w-96">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input 
                  placeholder="Search invoices by ID or customer..." 
                  className="pl-10 bg-secondary/30 border-border rounded-xl"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <Button variant="outline" size="sm" className="gap-2 w-full md:w-auto rounded-lg">
                <Filter className="w-4 h-4" /> Filter by Date
              </Button>
            </div>
            
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="border-border hover:bg-transparent">
                    <TableHead className="font-bold">Invoice ID</TableHead>
                    <TableHead className="font-bold">Customer</TableHead>
                    <TableHead className="font-bold">Date</TableHead>
                    <TableHead className="font-bold text-right">Amount</TableHead>
                    <TableHead className="font-bold text-center">Status</TableHead>
                    <TableHead className="w-[120px]"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredInvoices.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-10 text-muted-foreground">
                        No transactions found in history.
                      </TableCell>
                    </TableRow>
                  ) : filteredInvoices.map((inv) => (
                    <TableRow key={inv.id} className="border-border hover:bg-secondary/20 transition-all group">
                      <TableCell className="font-headline font-bold text-primary">{inv.id}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center text-[10px] font-bold">
                            {inv.customer ? inv.customer.split(' ').map((n: string) => n[0]).join('') : "G"}
                          </div>
                          <div className="flex flex-col">
                            <span className="font-medium text-sm">{inv.customer || "Guest"}</span>
                            <span className="text-[10px] text-muted-foreground">{inv.phone || "No contact"}</span>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-muted-foreground text-sm">{inv.date}</TableCell>
                      <TableCell className="text-right font-headline font-bold text-accent">Rs. {inv.amount.toLocaleString()}</TableCell>
                      <TableCell className="text-center">
                        <Badge className={`status-badge border-none ${
                          inv.status === 'Paid' ? 'bg-accent/20 text-accent' : 'bg-primary/20 text-primary'
                        }`}>
                          {inv.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center justify-end gap-1">
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-8 w-8 hover:bg-[#25D366]/10 hover:text-[#25D366] transition-colors"
                            onClick={() => handleShareWhatsApp(inv)}
                            title="Resend WhatsApp"
                          >
                            <Share2 className="w-4 h-4" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-8 w-8 hover:bg-destructive/10 hover:text-destructive"
                            onClick={() => handleDeleteInvoice(inv.id)}
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <Card className="glass-panel border-none">
            <CardHeader>
              <CardTitle className="font-headline text-lg">Billing Overview</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Monthly Goal</span>
                  <span className="font-bold">Rs. 1.2M</span>
                </div>
                <Progress value={progressPercent} className="h-2" />
                <p className="text-[10px] text-accent font-bold uppercase tracking-widest text-right">{progressPercent.toFixed(1)}% Achieved</p>
              </div>
              
              <Separator />
              
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="bg-accent/20 p-2 rounded-lg">
                    <CheckCircle2 className="w-4 h-4 text-accent" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Total Revenue</p>
                    <p className="font-headline font-bold">Rs. {totalRevenue.toLocaleString()}</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

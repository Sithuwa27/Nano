"use client"

import { useState } from "react"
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
  Download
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

const recentInvoices = [
  { id: "INV-8802", customer: "Alex Johnson", date: "2023-11-20", amount: 14500, status: "Paid", method: "Credit Card" },
  { id: "INV-8801", customer: "Sarah Williams", date: "2023-11-19", amount: 2500, status: "Paid", method: "Cash" },
  { id: "INV-8800", customer: "Michael Chen", date: "2023-11-19", amount: 32500, status: "Pending", method: "Unpaid" },
  { id: "INV-8799", customer: "Jessica Miller", date: "2023-11-18", amount: 8900, status: "Paid", method: "WhatsApp Pay" },
  { id: "INV-8798", customer: "David Brown", date: "2023-11-18", amount: 1500, status: "Paid", method: "Cash" },
]

export default function InvoicesPage() {
  const { toast } = useToast()
  const [searchTerm, setSearchTerm] = useState("")

  const handleShareWhatsApp = (invoiceId: string) => {
    toast({
      title: "WhatsApp Share Triggered",
      description: `Sending PDF link for ${invoiceId} to customer...`,
    })
  }

  const handleDownloadPDF = (invoiceId: string) => {
     toast({
      title: "PDF Generating",
      description: `Downloading invoice ${invoiceId}...`,
    })
  }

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
                  {recentInvoices.map((inv) => (
                    <TableRow key={inv.id} className="border-border hover:bg-secondary/20 transition-all group">
                      <TableCell className="font-headline font-bold text-primary">{inv.id}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center text-[10px] font-bold">
                            {inv.customer.split(' ').map(n => n[0]).join('')}
                          </div>
                          <span className="font-medium text-sm">{inv.customer}</span>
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
                            className="h-8 w-8 hover:bg-primary/10 hover:text-primary transition-colors"
                            onClick={() => handleDownloadPDF(inv.id)}
                            title="Download PDF"
                          >
                            <Download className="w-4 h-4" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-8 w-8 hover:bg-[#25D366]/10 hover:text-[#25D366] transition-colors"
                            onClick={() => handleShareWhatsApp(inv.id)}
                            title="Share via WhatsApp"
                          >
                            <Share2 className="w-4 h-4" />
                          </Button>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <MoreVertical className="w-4 h-4" />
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
                <Progress value={78} className="h-2" />
                <p className="text-[10px] text-accent font-bold uppercase tracking-widest text-right">78% Achieved</p>
              </div>
              
              <Separator />
              
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="bg-accent/20 p-2 rounded-lg">
                    <CheckCircle2 className="w-4 h-4 text-accent" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Total Paid</p>
                    <p className="font-headline font-bold">Rs. 924,000</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="bg-primary/20 p-2 rounded-lg">
                    <Clock className="w-4 h-4 text-primary" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Unpaid / Pending</p>
                    <p className="font-headline font-bold">Rs. 128,050</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <div className="bg-[#25D366]/5 border border-[#25D366]/20 rounded-2xl p-6 space-y-4">
             <div className="flex items-center gap-3">
                <div className="bg-[#25D366] p-2 rounded-lg">
                  <Share2 className="w-5 h-5 text-white" />
                </div>
                <h4 className="font-headline font-bold text-sm">WhatsApp Integration</h4>
             </div>
             <p className="text-xs text-muted-foreground leading-relaxed">
               All invoices can be instantly shared via the WhatsApp API. Enable automatic receipt delivery in settings to improve customer experience.
             </p>
             <Button variant="outline" className="w-full text-xs h-9 border-[#25D366]/30 hover:bg-[#25D366]/10 hover:text-[#25D366]">
               API Status: <span className="text-[#25D366] font-bold ml-1">Connected</span>
             </Button>
          </div>
        </div>
      </div>
    </div>
  )
}

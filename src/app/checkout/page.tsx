
"use client"

import { useState, useEffect, useRef } from "react"
import { 
  ShoppingCart, 
  Trash2, 
  Plus, 
  Minus, 
  Search, 
  CreditCard, 
  Banknote, 
  Smartphone,
  Receipt,
  UserPlus,
  Send,
  MessageSquare,
  FileText,
  Camera,
  Barcode,
  X
} from "lucide-react"
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardFooter, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import { Label } from "@/components/ui/label"
import { useToast } from "@/hooks/use-toast"
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle 
} from "@/components/ui/dialog"
import { jsPDF } from "jspdf"
import "jspdf-autotable"
import { Html5Qrcode, Html5QrcodeSupportedFormats } from "html5-qrcode"

const DEFAULT_FOOTER = "_Thank you for your business!_\n_For support, contact our station #01._\n_PDF Receipt available upon request._"

export default function CheckoutPage() {
  const { toast } = useToast()
  const [cart, setCart] = useState<{id: number | string, name: string, price: number, qty: number}[]>([])
  const [customerName, setCustomerName] = useState("")
  const [customerPhone, setCustomerPhone] = useState("")
  const [discount, setDiscount] = useState<number | string>("")
  const [catalog, setCatalog] = useState<any[]>([])
  const [isMounted, setIsMounted] = useState(false)
  
  // Scanner State
  const [isScannerOpen, setIsScannerOpen] = useState(false)
  const scannerRef = useRef<Html5Qrcode | null>(null)

  useEffect(() => {
    const savedInventory = localStorage.getItem("nanofix_inventory")
    if (savedInventory) {
      setCatalog(JSON.parse(savedInventory))
    } else {
      setCatalog([])
    }
    setIsMounted(true)
  }, [])

  // Handle Scanner State Cleanup
  useEffect(() => {
    if (!isScannerOpen && scannerRef.current && scannerRef.current.isScanning) {
      scannerRef.current.stop().catch(() => {});
    }
  }, [isScannerOpen])

  const addToCart = (product: any) => {
    const existing = cart.find(item => item.id === product.id)
    if (existing) {
      setCart(cart.map(item => item.id === product.id ? {...item, qty: item.qty + 1} : item))
    } else {
      setCart([...cart, { ...product, qty: 1 }])
    }
  }

  const removeFromCart = (id: number | string) => {
    setCart(cart.filter(item => item.id !== id))
  }

  const updateQty = (id: number | string, delta: number) => {
    setCart(cart.map(item => {
      if (item.id === id) {
        const newQty = Math.max(1, item.qty + delta)
        return { ...item, qty: newQty }
      }
      return item
    }))
  }

  const subtotal = cart.reduce((acc, item) => acc + (item.price * item.qty), 0)
  const discountVal = Number(discount) || 0
  const total = Math.max(0, subtotal - discountVal)

  const startScanner = async () => {
    setIsScannerOpen(true)
    setTimeout(async () => {
      try {
        const readerElement = document.getElementById("checkout-reader")
        if (!readerElement) return

        const html5QrCode = new Html5Qrcode("checkout-reader", {
          verbose: false,
          formatsToSupport: [
            Html5QrcodeSupportedFormats.CODE_128,
            Html5QrcodeSupportedFormats.CODE_39,
            Html5QrcodeSupportedFormats.EAN_13,
            Html5QrcodeSupportedFormats.QR_CODE,
          ]
        })
        scannerRef.current = html5QrCode
        
        await html5QrCode.start(
          { facingMode: "environment" },
          { fps: 20, qrbox: { width: 350, height: 150 } },
          (decodedText) => {
            // Find item in catalog
            const foundItem = catalog.find(item => 
              (item.barcode && item.barcode === decodedText) || 
              item.id === decodedText
            )

            if (foundItem) {
              addToCart(foundItem)
              toast({ 
                title: "Item Added", 
                description: `${foundItem.name} added to cart.` 
              })
              setIsScannerOpen(false)
            } else {
              toast({ 
                title: "Not Found", 
                description: `Code ${decodedText} doesn't match any inventory items.`,
                variant: "destructive"
              })
            }
          },
          () => {}
        )
      } catch (err) {
        setIsScannerOpen(false)
        toast({ title: "Scanner Error", description: "Camera access denied or failed.", variant: "destructive" })
      }
    }, 500)
  }

  const generatePDFReceipt = (invoiceNo: string, date: string) => {
    const doc = new jsPDF()
    const shopName = "NanoFix Mobile Solution"

    // Header
    doc.setFontSize(22)
    doc.setTextColor(63, 107, 245) // Primary color
    doc.text(shopName, 105, 20, { align: "center" })
    
    doc.setFontSize(10)
    doc.setTextColor(100)
    doc.text("Official Mobile Repair & Accessories Receipt", 105, 28, { align: "center" })
    
    doc.setDrawColor(200)
    doc.line(10, 35, 200, 35)

    // Invoice Info
    doc.setFontSize(12)
    doc.setTextColor(0)
    doc.text(`Invoice No: ${invoiceNo}`, 10, 45)
    doc.text(`Date: ${date}`, 10, 52)
    doc.text(`Customer: ${customerName || "Valued Guest"}`, 10, 59)
    if (customerPhone) doc.text(`Phone: ${customerPhone}`, 10, 66)

    // Table
    const tableData = cart.map(item => [
      item.name,
      item.qty.toString(),
      `Rs. ${item.price.toLocaleString()}`,
      `Rs. ${(item.price * item.qty).toLocaleString()}`
    ])

    ;(doc as any).autoTable({
      startY: 75,
      head: [['Item Name', 'Qty', 'Unit Price', 'Amount']],
      body: tableData,
      theme: 'striped',
      headStyles: { fillColor: [63, 107, 245] },
      margin: { top: 75 },
    })

    const finalY = (doc as any).lastAutoTable.finalY + 10

    // Totals Section
    doc.setFontSize(10)
    doc.setTextColor(0)
    doc.setFont("helvetica", "normal")
    
    if (discountVal > 0) {
      doc.text(`Subtotal:`, 140, finalY)
      doc.text(`Rs. ${subtotal.toLocaleString()}`, 190, finalY, { align: "right" })
      
      doc.text(`Discount:`, 140, finalY + 7)
      doc.text(`- Rs. ${discountVal.toLocaleString()}`, 190, finalY + 7, { align: "right" })
      
      doc.setFontSize(14)
      doc.setFont("helvetica", "bold")
      doc.text(`TOTAL DUE:`, 140, finalY + 17)
      doc.text(`Rs. ${total.toLocaleString()}`, 190, finalY + 17, { align: "right" })
    } else {
      doc.setFontSize(14)
      doc.setFont("helvetica", "bold")
      doc.text(`TOTAL DUE:`, 140, finalY + 7)
      doc.text(`Rs. ${total.toLocaleString()}`, 190, finalY + 7, { align: "right" })
    }

    // Footer
    doc.setFont("helvetica", "normal")
    doc.setFontSize(10)
    doc.setTextColor(150)
    doc.text("Thank you for choosing NanoFix Mobile Solution!", 105, 280, { align: "center" })
    doc.text("Visit us again for quality mobile repairs.", 105, 285, { align: "center" })

    doc.save(`${invoiceNo}_Receipt.pdf`)
  }

  const handleCheckout = (sendWhatsApp: boolean = false) => {
    if (cart.length === 0) return
    
    const shopName = "NanoFix Mobile Solution"
    const dateObj = new Date()
    const date = dateObj.toLocaleDateString()
    
    // Auto-increment Invoice ID Logic
    const savedInvoices = JSON.parse(localStorage.getItem("nanofix_invoices") || "[]")
    let nextIdNumber = 1
    if (savedInvoices.length > 0) {
      const ids = savedInvoices.map((inv: any) => {
        const numPart = inv.id.replace('INV-', '')
        return parseInt(numPart) || 0
      })
      nextIdNumber = Math.max(...ids) + 1
    }
    const invoiceNo = `INV-${String(nextIdNumber).padStart(3, '0')}`
    
    // Save to LocalStorage history
    const newInvoice = {
      id: invoiceNo,
      customer: customerName || "Guest",
      phone: customerPhone,
      date: dateObj.toISOString().split('T')[0],
      amount: total,
      status: "Paid",
      method: sendWhatsApp ? "WhatsApp" : "Cash"
    }
    const updatedInvoices = [newInvoice, ...savedInvoices]
    localStorage.setItem("nanofix_invoices", JSON.stringify(updatedInvoices))

    // Update Inventory stock
    const savedInventory = JSON.parse(localStorage.getItem("nanofix_inventory") || "[]")
    if (savedInventory.length > 0) {
      const updatedInventory = savedInventory.map((invItem: any) => {
        const cartItem = cart.find(c => c.id === invItem.id)
        if (cartItem) {
          return { ...invItem, stock: Math.max(0, invItem.stock - cartItem.qty) }
        }
        return invItem
      })
      localStorage.setItem("nanofix_inventory", JSON.stringify(updatedInventory))
    }
    
    // Load custom settings
    const savedSettings = localStorage.getItem("nanofix_settings")
    let customFooter = DEFAULT_FOOTER
    if (savedSettings) {
      const settings = JSON.parse(savedSettings)
      if (settings.whatsappFooter) {
        customFooter = settings.whatsappFooter
      }
    }
    
    const invoiceSummary = cart.map(item => `• *${item.name}* (x${item.qty}) \n  _Rs. ${(item.price * item.qty).toLocaleString()}_`).join('\n')
    
    const message = `*${shopName} - OFFICIAL INVOICE*\n` +
      `-------------------------------------------\n` +
      `*Receipt ID:* ${invoiceNo}\n` +
      `*Date:* ${date}\n` +
      `*Customer:* ${customerName || 'Valued Guest'}\n` +
      `-------------------------------------------\n` +
      `*ITEMS:*\n${invoiceSummary}\n` +
      `-------------------------------------------\n` +
      (discountVal > 0 ? `*Subtotal:* Rs. ${subtotal.toLocaleString()}\n*Discount:* -Rs. ${discountVal.toLocaleString()}\n` : "") +
      `*TOTAL DUE:* Rs. ${total.toLocaleString()}\n` +
      `-------------------------------------------\n` +
      `${customFooter}`

    if (sendWhatsApp) {
      if (!customerPhone) {
        toast({
          title: "Phone Required",
          description: "Please enter a WhatsApp phone number.",
          variant: "destructive"
        })
        return
      }
      
      let formattedPhone = customerPhone.replace(/\D/g, '')
      if (formattedPhone.startsWith('0')) {
        formattedPhone = '94' + formattedPhone.substring(1)
      }

      const encodedMessage = encodeURIComponent(message)
      const whatsappUrl = `https://wa.me/${formattedPhone}?text=${encodedMessage}`
      window.open(whatsappUrl, '_blank')
    }

    generatePDFReceipt(invoiceNo, date)

    toast({
      title: "Invoice Finalized",
      description: `Receipt ${invoiceNo} generated for ${customerName || 'Guest'}.`,
    })

    // Clear states
    setCart([])
    setCustomerName("")
    setCustomerPhone("")
    setDiscount("")
  }

  if (!isMounted) return null

  return (
    <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-headline font-bold text-primary">NanoFix Mobile Solution</h2>
          <p className="text-muted-foreground">Billing & Invoice Terminal</p>
        </div>
        <div className="flex items-center gap-4 bg-secondary/30 p-2 rounded-2xl border border-border">
          <Badge variant="outline" className="border-accent text-accent">STATION #01</Badge>
          <div className="flex items-center gap-2 pr-4">
             <div className="w-2 h-2 rounded-full bg-accent animate-pulse" />
             <span className="text-xs font-bold uppercase tracking-wider">POS Active</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Product Selection */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input 
                placeholder="Search catalog by name or SKU..." 
                className="pl-12 h-14 bg-card border-border rounded-2xl shadow-sm text-lg"
              />
            </div>
            <Button 
              onClick={startScanner}
              className="h-14 px-8 rounded-2xl gap-2 font-bold shadow-lg shadow-primary/20"
            >
              <Camera className="w-5 h-5" /> Scan
            </Button>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {catalog.length === 0 ? (
              <div className="col-span-full py-24 text-center border-2 border-dashed border-border rounded-3xl opacity-50 italic">
                Catalog is empty. Add products in the Inventory tab.
              </div>
            ) : catalog.map((p) => (
              <Card 
                key={p.id} 
                className="glass-panel border-none cursor-pointer hover:bg-primary/5 hover:border-primary/20 transition-all border border-transparent group"
                onClick={() => addToCart(p)}
              >
                <CardContent className="p-6">
                  <div className="flex flex-col gap-2">
                    <span className="text-[10px] font-bold text-primary uppercase tracking-widest">{p.category}</span>
                    <h3 className="font-bold text-sm line-clamp-2 min-h-[40px] group-hover:text-primary transition-colors">{p.name}</h3>
                    <div className="flex justify-between items-center mt-2">
                      <span className="text-lg font-headline font-bold">Rs. {p.price.toLocaleString()}</span>
                      <div className="bg-secondary p-1.5 rounded-lg group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                        <Plus className="w-4 h-4" />
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Current Order Summary */}
        <Card className="glass-panel border-none shadow-2xl h-fit sticky top-6">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="font-headline">Current Invoice</CardTitle>
              <CardDescription>Customer billing details</CardDescription>
            </div>
            <ShoppingCart className="w-5 h-5 text-primary" />
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 gap-4">
              <div className="space-y-2">
                <Label className="text-[10px] uppercase tracking-widest font-bold">Customer Name</Label>
                <div className="relative">
                  <UserPlus className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                  <Input 
                    placeholder="e.g. Alex Silva" 
                    className="pl-10 h-10 bg-secondary/30 rounded-xl"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] uppercase tracking-widest font-bold">WhatsApp Number</Label>
                <div className="relative">
                  <MessageSquare className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                  <Input 
                    placeholder="e.g. 0771234567" 
                    className="pl-10 h-10 bg-secondary/30 rounded-xl"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                  />
                </div>
              </div>
            </div>

            <Separator />

            <div className="space-y-4 max-h-[250px] overflow-auto pr-2 custom-scrollbar">
              {cart.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground opacity-50 italic text-sm">
                  Invoice is empty. Select items to begin.
                </div>
              ) : (
                cart.map((item) => (
                  <div key={item.id} className="flex justify-between items-start animate-in slide-in-from-right-4">
                    <div className="flex-1 space-y-1">
                      <p className="text-sm font-bold line-clamp-1">{item.name}</p>
                      <div className="flex items-center gap-3">
                        <button onClick={() => updateQty(item.id, -1)} className="p-1 hover:bg-secondary rounded"><Minus className="w-3 h-3"/></button>
                        <span className="text-xs font-bold w-4 text-center">{item.qty}</span>
                        <button onClick={() => updateQty(item.id, 1)} className="p-1 hover:bg-secondary rounded"><Plus className="w-3 h-3"/></button>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold">Rs. {(item.price * item.qty).toLocaleString()}</p>
                      <button onClick={() => removeFromCart(item.id)} className="text-destructive hover:text-destructive/70"><Trash2 className="w-3.5 h-3.5"/></button>
                    </div>
                  </div>
                ))
              )}
            </div>

            <Separator />

            <div className="space-y-4 font-medium">
              <div className="space-y-2">
                <div className="flex justify-between text-sm text-muted-foreground">
                  <span>Subtotal</span>
                  <span>Rs. {subtotal.toLocaleString()}</span>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <Label className="text-[10px] uppercase tracking-widest font-bold text-muted-foreground">Discount (Rs.)</Label>
                  <Input 
                    type="number" 
                    placeholder="0"
                    className="h-8 w-32 bg-secondary/30 rounded-lg text-right font-bold text-accent"
                    value={discount}
                    onFocus={(e) => e.target.select()}
                    onChange={(e) => setDiscount(e.target.value === "" ? "" : parseInt(e.target.value) || 0)}
                  />
                </div>
              </div>
              
              <Separator className="bg-border/50" />
              
              <div className="flex justify-between text-xl font-headline font-bold pt-2">
                <span>Total Due</span>
                <span className="text-accent">Rs. {total.toLocaleString()}</span>
              </div>
            </div>
          </CardContent>
          <CardFooter className="flex flex-col gap-3">
            <Button 
              className="w-full h-14 rounded-xl text-md font-headline font-bold gap-2 bg-[#25D366] hover:bg-[#128C7E] text-white shadow-xl shadow-[#25D366]/20 border-none"
              onClick={() => handleCheckout(true)}
              disabled={cart.length === 0}
            >
              <MessageSquare className="w-5 h-5" /> Send via WhatsApp
            </Button>
            <Button 
              variant="outline"
              className="w-full h-12 rounded-xl text-sm font-bold gap-2"
              onClick={() => handleCheckout(false)}
              disabled={cart.length === 0}
            >
              <FileText className="w-4 h-4" /> Save PDF & Print
            </Button>
          </CardFooter>
        </Card>
      </div>

      {/* Scanner Dialog */}
      <Dialog open={isScannerOpen} onOpenChange={setIsScannerOpen}>
        <DialogContent className="glass-panel border-border sm:max-w-[500px] p-0 overflow-hidden">
          <div className="p-4 bg-primary flex justify-between items-center text-primary-foreground">
            <h3 className="font-headline font-bold flex items-center gap-2"><Barcode className="w-5 h-5" /> POS Scanner</h3>
            <Button variant="ghost" size="icon" onClick={() => setIsScannerOpen(false)} className="text-white"><X className="w-5 h-5" /></Button>
          </div>
          <div className="p-4 bg-black relative">
            <div id="checkout-reader" className="w-full h-[350px] overflow-hidden rounded-xl bg-zinc-900" />
            <div className="absolute inset-0 pointer-events-none p-8">
              <div className="relative w-full h-full">
                <div className="scanner-overlay" />
                <div className="scanner-laser" />
              </div>
            </div>
          </div>
          <div className="p-4 bg-secondary/30 text-center">
            <p className="text-sm font-medium text-muted-foreground italic">Point camera at product QR/Barcode to instantly add to cart.</p>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}

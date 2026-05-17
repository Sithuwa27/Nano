
"use client"

import { useState } from "react"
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
  MessageSquare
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

const quickProducts = [
  { id: 1, name: "Tempered Glass (Generic)", price: 1500, category: "Screen" },
  { id: 2, name: "Silicone Case (iPhone)", price: 2500, category: "Case" },
  { id: 3, name: "20W Wall Charger", price: 4500, category: "Power" },
  { id: 4, name: "Lightning Cable (1m)", price: 1800, category: "Power" },
  { id: 5, name: "Repair: Screen Replacement", price: 12000, category: "Repair" },
  { id: 6, name: "Repair: Battery Change", price: 6500, category: "Repair" },
]

export default function CheckoutPage() {
  const { toast } = useToast()
  const [cart, setCart] = useState<{id: number, name: string, price: number, qty: number}[]>([])
  const [customerName, setCustomerName] = useState("")
  const [customerPhone, setCustomerPhone] = useState("")

  const addToCart = (product: any) => {
    const existing = cart.find(item => item.id === product.id)
    if (existing) {
      setCart(cart.map(item => item.id === product.id ? {...item, qty: item.qty + 1} : item))
    } else {
      setCart([...cart, { ...product, qty: 1 }])
    }
  }

  const removeFromCart = (id: number) => {
    setCart(cart.filter(item => item.id !== id))
  }

  const updateQty = (id: number, delta: number) => {
    setCart(cart.map(item => {
      if (item.id === id) {
        const newQty = Math.max(1, item.qty + delta)
        return { ...item, qty: newQty }
      }
      return item
    }))
  }

  const subtotal = cart.reduce((acc, item) => acc + (item.price * item.qty), 0)
  const tax = subtotal * 0.08
  const total = subtotal + tax

  const handleCheckout = (sendWhatsApp: boolean = false) => {
    if (cart.length === 0) return
    
    const invoiceSummary = cart.map(item => `${item.name} (x${item.qty}) - Rs. ${(item.price * item.qty).toLocaleString()}`).join('\n')
    const message = `*MobiPOS Repair Hub - Invoice*\n\nCustomer: ${customerName || 'Valued Guest'}\n\nItems:\n${invoiceSummary}\n\n*Total Amount: Rs. ${total.toLocaleString()}*\n\nThank you for choosing MobiPOS! 📱`

    if (sendWhatsApp) {
      if (!customerPhone) {
        toast({
          title: "Phone Required",
          description: "Please enter a phone number to share via WhatsApp.",
          variant: "destructive"
        })
        return
      }
      const encodedMessage = encodeURIComponent(message)
      const whatsappUrl = `https://wa.me/${customerPhone.replace(/\D/g, '')}?text=${encodedMessage}`
      window.open(whatsappUrl, '_blank')
    }

    toast({
      title: "Invoice Generated",
      description: `Bill for ${customerName || 'Guest'} has been processed. Total: Rs. ${total.toLocaleString()}`,
    })

    setCart([])
    setCustomerName("")
    setCustomerPhone("")
  }

  return (
    <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-headline font-bold">Billing & Invoice Terminal</h2>
          <p className="text-muted-foreground">Process repairs and generate digital receipts</p>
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
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <Input 
              placeholder="Search catalog by name or SKU..." 
              className="pl-12 h-14 bg-card border-border rounded-2xl shadow-sm text-lg"
            />
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {quickProducts.map((p) => (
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
          
          <div className="bg-card border border-border rounded-2xl p-8 text-center space-y-4">
            <div className="bg-secondary w-16 h-16 rounded-full flex items-center justify-center mx-auto">
              <Plus className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="font-headline font-bold">Inventory Search</h3>
            <p className="text-sm text-muted-foreground max-w-xs mx-auto">Add a one-time service charge or search deeper catalog items.</p>
            <Button variant="outline" className="rounded-xl">Browse Full Inventory</Button>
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
                    placeholder="e.g. 94771234567" 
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

            <div className="space-y-2 font-medium">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Subtotal</span>
                <span>Rs. {subtotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Tax (8%)</span>
                <span>Rs. {tax.toLocaleString()}</span>
              </div>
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
              <Receipt className="w-4 h-4" /> Print Receipt Only
            </Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  )
}

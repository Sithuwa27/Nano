
"use client"

import { useState, useEffect, useRef } from "react"
import { 
  Package, 
  Search, 
  Plus, 
  MoreVertical, 
  ArrowUpDown, 
  Filter,
  Camera,
  AlertCircle,
  TrendingDown,
  Edit2,
  Trash2,
  Barcode,
  X,
  Maximize,
  Wand2,
  Printer,
  Eye,
  Info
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
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { useToast } from "@/hooks/use-toast"
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select"
import { Html5Qrcode, Html5QrcodeSupportedFormats } from "html5-qrcode"
import JsBarcode from "jsbarcode"

interface InventoryItem {
  id: string
  name: string
  category: string
  stock: number
  price: number
  status: string
  barcode?: string
}

export default function InventoryPage() {
  const { toast } = useToast()
  const [inventory, setInventory] = useState<InventoryItem[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isScannerOpen, setIsScannerOpen] = useState(false)
  const [isBarcodeViewOpen, setIsBarcodeViewOpen] = useState(false)
  const [viewingBarcodeItem, setViewingBarcodeItem] = useState<InventoryItem | null>(null)
  const [barcodeDataUrl, setBarcodeDataUrl] = useState("")
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null)
  const [isMounted, setIsMounted] = useState(false)
  
  const scannerRef = useRef<Html5Qrcode | null>(null)

  // Form State
  const [formData, setFormData] = useState<Partial<Omit<InventoryItem, 'stock' | 'price'>> & { stock?: number | string, price?: number | string }>({
    name: "",
    category: "Cases",
    stock: "",
    price: "",
    barcode: ""
  })

  // Load from LocalStorage
  useEffect(() => {
    const saved = localStorage.getItem("nanofix_inventory")
    if (saved) {
      setInventory(JSON.parse(saved))
    }
    setIsMounted(true)
  }, [])

  // Save to LocalStorage
  useEffect(() => {
    if (isMounted) {
      localStorage.setItem("nanofix_inventory", JSON.stringify(inventory))
    }
  }, [inventory, isMounted])

  // Isolate JsBarcode generation from the DOM lifecycle
  useEffect(() => {
    if (viewingBarcodeItem?.barcode) {
      try {
        const canvas = document.createElement("canvas")
        JsBarcode(canvas, viewingBarcodeItem.barcode, {
          format: "CODE128",
          width: 2,
          height: 80,
          displayValue: true,
          fontSize: 16,
          background: "#ffffff",
          lineColor: "#000000",
          margin: 10
        })
        setBarcodeDataUrl(canvas.toDataURL("image/png"))
      } catch (err) {
        console.error("JsBarcode generation failed", err)
        setBarcodeDataUrl("")
      }
    } else {
      setBarcodeDataUrl("")
    }
  }, [viewingBarcodeItem])

  // Cleanup scanner on unmount
  useEffect(() => {
    return () => {
      if (scannerRef.current && scannerRef.current.isScanning) {
        scannerRef.current.stop().catch(() => {});
      }
    }
  }, [])

  if (!isMounted) return null

  const filteredInventory = inventory.filter(item => 
    item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (item.barcode && item.barcode.includes(searchTerm))
  )

  const handleOpenAddDialog = () => {
    setEditingItem(null)
    setFormData({ name: "", category: "Cases", stock: "", price: "", barcode: "" })
    setIsDialogOpen(true)
  }

  const handleOpenEditDialog = (item: InventoryItem) => {
    setEditingItem(item)
    setFormData({ ...item })
    setIsDialogOpen(true)
  }

  const handleDeleteItem = (id: string) => {
    setInventory(inventory.filter(item => item.id !== id))
    toast({
      title: "Item Deleted",
      description: `Item ${id} removed.`,
      variant: "destructive"
    })
  }

  const handleGenerateBarcode = () => {
    const randomNum = Math.floor(10000 + Math.random() * 90000)
    const generated = `NANO-${randomNum}`
    setFormData(prev => ({ ...prev, barcode: generated }))
    toast({
      title: "Code Generated",
      description: generated
    })
  }

  const handleSaveItem = () => {
    if (!formData.name || formData.price === "" || formData.price === undefined) {
      toast({
        title: "Validation Error",
        description: "Name and Price are required.",
        variant: "destructive"
      })
      return
    }

    const priceValue = Number(formData.price) || 0
    const stockValue = Number(formData.stock) || 0
    const status = stockValue <= 0 ? "Out of Stock" : stockValue < 10 ? "Low Stock" : "In Stock"

    if (editingItem) {
      setInventory(inventory.map(item => 
        item.id === editingItem.id ? { ...item, ...formData, price: priceValue, stock: stockValue, status } as InventoryItem : item
      ))
      toast({ title: "Item Updated" })
    } else {
      const isPart = ["Repair Parts", "Back Glass / Housing", "Tools / Consumables"].includes(formData.category || "")
      const prefix = isPart ? 'PRT' : 'ACC'
      const newId = `${prefix}-${Math.floor(100 + Math.random() * 900)}`
      
      const newItem: InventoryItem = {
        name: formData.name!,
        category: formData.category!,
        barcode: formData.barcode,
        price: priceValue,
        stock: stockValue,
        id: newId,
        status
      }
      setInventory([newItem, ...inventory])
      toast({ title: "Item Added", description: `ID: ${newId}` })
    }
    setIsDialogOpen(false)
  }

  const handlePrintBarcode = () => {
    if (!viewingBarcodeItem || !barcodeDataUrl) return
    
    const printWindow = window.open('', '_blank')
    if (!printWindow) return

    printWindow.document.write(`
      <html>
        <head>
          <title>Label - ${viewingBarcodeItem.name}</title>
          <style>
            @page { size: 50mm 30mm; margin: 0; }
            body { margin: 0; display: flex; align-items: center; justify-content: center; height: 100vh; font-family: sans-serif; }
            .label { text-align: center; width: 48mm; height: 28mm; display: flex; flex-direction: column; align-items: center; justify-content: center; }
            .name { font-weight: bold; font-size: 10pt; margin-bottom: 2px; line-height: 1.1; overflow: hidden; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; }
            .price { font-size: 9pt; margin-bottom: 4px; }
            img { max-width: 100%; height: auto; display: block; margin: 0 auto; }
          </style>
        </head>
        <body>
          <div class="label">
            <div class="name">${viewingBarcodeItem.name}</div>
            <div class="price">Rs. ${viewingBarcodeItem.price.toLocaleString()}</div>
            <img src="${barcodeDataUrl}" />
          </div>
          <script>window.onload = () => { window.print(); setTimeout(() => window.close(), 500); }</script>
        </body>
      </html>
    `)
    printWindow.document.close()
  }

  const startScanner = async () => {
    setIsScannerOpen(true)
    setTimeout(async () => {
      try {
        const html5QrCode = new Html5Qrcode("reader", {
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
            setFormData(prev => ({ ...prev, barcode: decodedText }))
            stopScanner()
            if (!isDialogOpen) setIsDialogOpen(true)
            toast({ title: "Barcode Detected", description: decodedText })
          },
          () => {}
        )
      } catch (err) {
        setIsScannerOpen(false)
        toast({ title: "Scanner Error", description: "Camera access denied.", variant: "destructive" })
      }
    }, 500)
  }

  const stopScanner = () => {
    if (scannerRef.current && scannerRef.current.isScanning) {
      scannerRef.current.stop().finally(() => setIsScannerOpen(false))
    } else {
      setIsScannerOpen(false)
    }
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-3xl font-headline font-bold">Inventory Management</h2>
          <p className="text-muted-foreground">Manage products and barcode identifiers</p>
        </div>
        <div className="flex gap-3 w-full md:w-auto">
          <Button variant="outline" className="flex-1 md:flex-none gap-2 rounded-xl" onClick={startScanner}>
            <Camera className="w-4 h-4" /> Scan
          </Button>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={handleOpenAddDialog} className="flex-1 md:flex-none gap-2 rounded-xl">
                <Plus className="w-4 h-4" /> Add Item
              </Button>
            </DialogTrigger>
            <DialogContent className="glass-panel border-border sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>{editingItem ? "Edit Item" : "Add Item"}</DialogTitle>
                <DialogDescription>Enter product details and stock information.</DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <Label>Item Name</Label>
                  <Input 
                    placeholder="e.g. iPhone 15 Pro Case" 
                    className="bg-secondary/50" 
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  />
                </div>
                <div className="grid gap-2">
                  <Label>Barcode / SKU</Label>
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Barcode className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                      <Input 
                        placeholder="Scan or enter code..." 
                        className="pl-10 bg-secondary/50" 
                        value={formData.barcode}
                        onChange={(e) => setFormData({ ...formData, barcode: e.target.value })}
                      />
                    </div>
                    <Button variant="secondary" size="icon" onClick={handleGenerateBarcode} title="Generate Code">
                      <Wand2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label>Category</Label>
                    <Select value={formData.category} onValueChange={(val) => setFormData({ ...formData, category: val })}>
                      <SelectTrigger className="bg-secondary/50">
                        <SelectValue placeholder="Category" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Cases">Cases</SelectItem>
                        <SelectItem value="Chargers">Chargers</SelectItem>
                        <SelectItem value="Cables / Hubs">Cables / Hubs</SelectItem>
                        <SelectItem value="Audio / Bluetooth">Audio / Bluetooth</SelectItem>
                        <SelectItem value="Storage / Memory">Storage / Memory</SelectItem>
                        <SelectItem value="Repair Parts">Repair Parts</SelectItem>
                        <SelectItem value="Tools / Consumables">Tools / Consumables</SelectItem>
                        <SelectItem value="Other Accessories">Other Accessories</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid gap-2">
                    <Label>Stock</Label>
                    <Input 
                      type="number" 
                      placeholder="0"
                      className="bg-secondary/50" 
                      value={formData.stock}
                      onFocus={(e) => e.target.select()}
                      onChange={(e) => setFormData({ ...formData, stock: e.target.value === "" ? "" : parseInt(e.target.value) || 0 })}
                    />
                  </div>
                </div>
                <div className="grid gap-2">
                  <Label>Unit Price (Rs.)</Label>
                  <Input 
                    type="number" 
                    placeholder="0"
                    className="bg-secondary/50" 
                    value={formData.price}
                    onFocus={(e) => e.target.select()}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value === "" ? "" : parseInt(e.target.value) || 0 })}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button className="w-full" onClick={handleSaveItem}>{editingItem ? "Update" : "Save"}</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <Dialog open={isScannerOpen} onOpenChange={(open) => !open && stopScanner()}>
        <DialogContent className="glass-panel border-border sm:max-w-[500px] p-0 overflow-hidden">
          <div className="p-4 bg-primary flex justify-between items-center text-primary-foreground">
            <h3 className="font-headline font-bold flex items-center gap-2"><Barcode className="w-5 h-5" /> Scanner</h3>
            <Button variant="ghost" size="icon" onClick={stopScanner} className="text-white"><X className="w-5 h-5" /></Button>
          </div>
          <div className="p-4 bg-black relative">
            <div id="reader" className="w-full h-[350px] overflow-hidden rounded-xl bg-zinc-900" />
            <div className="absolute inset-0 pointer-events-none p-8">
              <div className="relative w-full h-full">
                <div className="scanner-overlay" />
                <div className="scanner-laser" />
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={isBarcodeViewOpen} onOpenChange={(open) => {
        setIsBarcodeViewOpen(open);
        if (!open) {
          setViewingBarcodeItem(null);
          setBarcodeDataUrl("");
        }
      }}>
        <DialogContent className="glass-panel border-border sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 font-headline"><Info className="w-5 h-5 text-primary" /> Label Preview</DialogTitle>
          </DialogHeader>
          
          <div className="flex flex-col items-center justify-center p-8 bg-white rounded-2xl my-4 shadow-inner">
             <div className="text-black font-bold text-sm mb-1 text-center w-full truncate px-4">{viewingBarcodeItem?.name}</div>
             <div className="text-black font-medium text-xs mb-4">Rs. {viewingBarcodeItem?.price.toLocaleString()}</div>
             <div className="bg-white p-2 min-h-[100px] flex items-center justify-center">
                {barcodeDataUrl ? (
                  <img src={barcodeDataUrl} alt="Barcode" className="max-w-full h-auto" />
                ) : (
                  <div className="flex flex-col items-center gap-2 text-zinc-400">
                    <Loader2 className="w-6 h-6 animate-spin" />
                    <span className="text-[10px] italic">Generating code...</span>
                  </div>
                )}
             </div>
             <p className="text-[9px] text-zinc-400 mt-4 font-bold tracking-widest uppercase">NanoFix Mobile Solution</p>
          </div>

          <DialogFooter className="flex flex-col sm:flex-row gap-3">
            <Button variant="outline" onClick={() => setIsBarcodeViewOpen(false)} className="flex-1 rounded-xl">Close</Button>
            <Button onClick={handlePrintBarcode} className="flex-1 gap-2 rounded-xl" disabled={!barcodeDataUrl}>
              <Printer className="w-4 h-4" /> Print Sticker
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div className="bg-secondary/40 border border-border rounded-2xl p-6">
          <div className="flex justify-between items-start mb-2">
            <p className="text-sm font-medium text-muted-foreground">Total SKUs</p>
            <Package className="w-4 h-4 text-primary" />
          </div>
          <p className="text-2xl font-headline font-bold">{inventory.length}</p>
        </div>
        <div className="bg-destructive/5 border border-destructive/20 rounded-2xl p-6">
          <div className="flex justify-between items-start mb-2">
            <p className="text-sm font-medium text-destructive">Low Stock</p>
            <AlertCircle className="w-4 h-4 text-destructive" />
          </div>
          <p className="text-2xl font-headline font-bold text-destructive">{inventory.filter(i => i.stock < 10 && i.stock > 0).length}</p>
        </div>
        <div className="bg-accent/5 border border-accent/20 rounded-2xl p-6">
          <div className="flex justify-between items-start mb-2">
            <p className="text-sm font-medium text-accent">Value</p>
            <TrendingDown className="w-4 h-4 text-accent rotate-180" />
          </div>
          <p className="text-2xl font-headline font-bold text-accent">Rs. {(inventory.reduce((acc, curr) => acc + (curr.price * curr.stock), 0)).toLocaleString()}</p>
        </div>
      </div>

      <div className="glass-panel rounded-2xl overflow-hidden border-none shadow-xl">
        <div className="p-6 border-b border-border flex flex-col md:flex-row gap-4 justify-between items-center bg-card/30">
          <div className="relative w-full md:w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              placeholder="Search inventory..." 
              className="pl-10 bg-secondary/50"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-secondary/20">
              <TableRow className="border-border">
                <TableHead className="font-bold">Item Detail</TableHead>
                <TableHead className="font-bold">Category</TableHead>
                <TableHead className="font-bold text-right">Price</TableHead>
                <TableHead className="font-bold text-center">Stock</TableHead>
                <TableHead className="font-bold">Status</TableHead>
                <TableHead className="w-[50px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredInventory.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-12 text-muted-foreground italic">No items found.</TableCell>
                </TableRow>
              ) : filteredInventory.map((item) => (
                <TableRow 
                  key={item.id} 
                  className="border-border hover:bg-secondary/20 transition-colors cursor-pointer group"
                  onClick={() => {
                    setViewingBarcodeItem(item)
                    setIsBarcodeViewOpen(true)
                  }}
                >
                  <TableCell>
                    <div className="flex flex-col">
                      <span className="font-bold text-sm group-hover:text-primary">{item.name}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] text-muted-foreground font-bold">{item.id}</span>
                        {item.barcode && <div className="text-[10px] text-accent flex items-center gap-1 font-bold"><Barcode className="w-3 h-3" /> {item.barcode}</div>}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell onClick={(e) => e.stopPropagation()}><Badge variant="outline">{item.category}</Badge></TableCell>
                  <TableCell className="text-right font-headline font-bold" onClick={(e) => e.stopPropagation()}>Rs. {item.price.toLocaleString()}</TableCell>
                  <TableCell className="text-center" onClick={(e) => e.stopPropagation()}>{item.stock}</TableCell>
                  <TableCell onClick={(e) => e.stopPropagation()}>
                    <Badge className={`status-badge border-none ${item.status === 'In Stock' ? 'bg-accent/20 text-accent' : item.status === 'Low Stock' ? 'bg-primary/20 text-primary' : 'bg-destructive/20 text-destructive'}`}>
                      {item.status}
                    </Badge>
                  </TableCell>
                  <TableCell onClick={(e) => e.stopPropagation()}>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full"><MoreVertical className="w-4 h-4" /></Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="glass-panel border-border w-44">
                        <DropdownMenuItem className="gap-2 cursor-pointer" onClick={() => { setViewingBarcodeItem(item); setIsBarcodeViewOpen(true); }}>
                          <Eye className="w-3.5 h-3.5" /> View Label
                        </DropdownMenuItem>
                        <DropdownMenuItem className="gap-2 cursor-pointer" onClick={() => handleOpenEditDialog(item)}>
                          <Edit2 className="w-3.5 h-3.5" /> Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem className="gap-2 cursor-pointer text-destructive focus:text-destructive" onClick={() => handleDeleteItem(item.id)}>
                          <Trash2 className="w-3.5 h-3.5" /> Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  )
}

function Loader2(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M21 12a9 9 0 1 1-6.219-8.56" />
    </svg>
  )
}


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
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null)
  const [isMounted, setIsMounted] = useState(false)
  
  const scannerRef = useRef<Html5Qrcode | null>(null)

  // Form State with undefined/empty numeric values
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
    } else {
      setInventory([])
    }
    setIsMounted(true)
  }, [])

  // Save to LocalStorage
  useEffect(() => {
    if (isMounted) {
      localStorage.setItem("nanofix_inventory", JSON.stringify(inventory))
    }
  }, [inventory, isMounted])

  // Barcode Rendering Effect for the Modal
  useEffect(() => {
    if (isBarcodeViewOpen && viewingBarcodeItem?.barcode) {
      // Use a small timeout to ensure the DOM element with the ID exists within the Dialog Portal
      const timer = setTimeout(() => {
        try {
          const barcodeElement = document.getElementById("barcode-svg");
          if (barcodeElement) {
            JsBarcode("#barcode-svg", viewingBarcodeItem.barcode!, {
              format: "CODE128",
              width: 2.2,
              height: 70,
              displayValue: true,
              fontSize: 16,
              background: "transparent",
              lineColor: "#000000",
              margin: 10
            })
          }
        } catch (err) {
          console.error("JsBarcode error:", err)
        }
      }, 50)
      return () => clearTimeout(timer)
    }
  }, [isBarcodeViewOpen, viewingBarcodeItem])

  // Cleanup scanner on unmount or close
  useEffect(() => {
    return () => {
      if (scannerRef.current && scannerRef.current.isScanning) {
        scannerRef.current.stop().catch(console.error)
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
      description: `Item ${id} has been removed from inventory.`,
      variant: "destructive"
    })
  }

  const handleGenerateBarcode = () => {
    const randomNum = Math.floor(10000 + Math.random() * 90000)
    const generated = `NANO-${randomNum}`
    setFormData(prev => ({ ...prev, barcode: generated }))
    toast({
      title: "Barcode Generated",
      description: `New Code: ${generated}`
    })
  }

  const handleSaveItem = () => {
    if (!formData.name || formData.price === "" || formData.price === undefined) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields.",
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
      toast({
        title: "Item Updated",
        description: `${formData.name} has been updated.`,
      })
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
      toast({
        title: "Item Added",
        description: `${formData.name} added to catalog with ID: ${newId}`,
      })
    }
    setIsDialogOpen(false)
  }

  const handlePrintBarcode = () => {
    const barcodeSvg = document.getElementById("barcode-svg");
    if (!viewingBarcodeItem?.barcode || !barcodeSvg) return
    
    const printWindow = window.open('', '_blank')
    if (!printWindow) return

    const svgHtml = barcodeSvg.outerHTML || ''
    
    printWindow.document.write(`
      <html>
        <head>
          <title>Print Label - ${viewingBarcodeItem.name}</title>
          <style>
            @page {
              size: 50mm 30mm;
              margin: 0;
            }
            body { 
              margin: 0; 
              display: flex; 
              flex-direction: column; 
              align-items: center; 
              justify-content: center; 
              height: 100vh; 
              font-family: 'Inter', sans-serif;
              background: white;
            }
            .label { 
              text-align: center; 
              width: 48mm;
              height: 28mm;
              display: flex;
              flex-direction: column;
              align-items: center;
              justify-content: center;
              overflow: hidden;
            }
            .name { 
              font-weight: bold; 
              font-size: 10pt; 
              margin-bottom: 2px;
              color: black;
              white-space: nowrap;
              overflow: hidden;
              text-overflow: ellipsis;
              width: 100%;
            }
            .price { 
              font-size: 9pt; 
              margin-bottom: 4px; 
              color: black;
              font-weight: 500;
            }
            svg { 
              max-width: 100%; 
              height: auto; 
            }
          </style>
        </head>
        <body>
          <div class="label">
            <div class="name">${viewingBarcodeItem.name}</div>
            <div class="price">Rs. ${viewingBarcodeItem.price.toLocaleString()}</div>
            ${svgHtml}
          </div>
          <script>
            window.onload = () => { 
              window.print(); 
              setTimeout(() => { window.close(); }, 500);
            }
          </script>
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
            Html5QrcodeSupportedFormats.EAN_8,
            Html5QrcodeSupportedFormats.UPC_A,
            Html5QrcodeSupportedFormats.UPC_E,
            Html5QrcodeSupportedFormats.QR_CODE,
          ]
        })
        scannerRef.current = html5QrCode
        
        const config = { 
          fps: 20, 
          qrbox: { width: 350, height: 150 },
          aspectRatio: 1.0,
          disableFlip: false,
        }
        
        await html5QrCode.start(
          { facingMode: "environment" },
          config,
          (decodedText) => {
            setFormData(prev => ({ ...prev, barcode: decodedText }))
            stopScanner()
            if (!isDialogOpen) {
              setEditingItem(null)
              setIsDialogOpen(true)
            }
            toast({
              title: "Barcode Detected",
              description: `Value: ${decodedText}`,
            })
          },
          () => {}
        )
      } catch (err) {
        console.error("Scanner error:", err)
        toast({
          title: "Scanner Error",
          description: "Could not access camera. Please check permissions.",
          variant: "destructive"
        })
        setIsScannerOpen(false)
      }
    }, 500)
  }

  const stopScanner = () => {
    if (scannerRef.current && scannerRef.current.isScanning) {
      scannerRef.current.stop().then(() => {
        setIsScannerOpen(false)
      }).catch(err => {
        console.error("Error stopping scanner:", err)
        setIsScannerOpen(false)
      })
    } else {
      setIsScannerOpen(false)
    }
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-3xl font-headline font-bold">Inventory Management</h2>
          <p className="text-muted-foreground">Real-time stock tracking and catalog management</p>
        </div>
        <div className="flex gap-3 w-full md:w-auto">
          <Button 
            variant="outline" 
            className="flex-1 md:flex-none gap-2 rounded-xl"
            onClick={startScanner}
          >
            <Camera className="w-4 h-4" /> Barcode Scan
          </Button>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button 
                onClick={handleOpenAddDialog}
                className="flex-1 md:flex-none gap-2 rounded-xl bg-primary text-primary-foreground shadow-lg shadow-primary/20 hover:shadow-primary/40"
              >
                <Plus className="w-4 h-4" /> Add Item
              </Button>
            </DialogTrigger>
            <DialogContent className="glass-panel border-border sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>{editingItem ? "Edit Item" : "Add Inventory Item"}</DialogTitle>
                <DialogDescription>
                  {editingItem ? "Update the details for this product." : "Add a new accessory or repair part to the catalog."}
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <Label htmlFor="name">Item Name</Label>
                  <Input 
                    id="name" 
                    placeholder="e.g. iPhone 15 Pro Case" 
                    className="bg-secondary/50 border-border" 
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="barcode">Barcode / SKU Code</Label>
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Barcode className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                      <Input 
                        id="barcode" 
                        placeholder="Scan or enter barcode..." 
                        className="pl-10 bg-secondary/50 border-border" 
                        value={formData.barcode}
                        onChange={(e) => setFormData({ ...formData, barcode: e.target.value })}
                      />
                    </div>
                    <Button 
                      variant="secondary" 
                      size="icon" 
                      onClick={handleGenerateBarcode}
                      title="Generate Unique Barcode"
                      className="rounded-lg h-10 w-10"
                    >
                      <Wand2 className="w-4 h-4" />
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-10 w-10 hover:bg-primary/20"
                      onClick={startScanner}
                    >
                      <Camera className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="category">Category</Label>
                    <Select 
                      value={formData.category} 
                      onValueChange={(val) => setFormData({ ...formData, category: val })}
                    >
                      <SelectTrigger className="bg-secondary/50 border-border">
                        <SelectValue placeholder="Category" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Cases">Cases</SelectItem>
                        <SelectItem value="Chargers">Chargers</SelectItem>
                        <SelectItem value="Cables / Hubs">Cables / Hubs</SelectItem>
                        <SelectItem value="Audio / Bluetooth">Audio / Bluetooth</SelectItem>
                        <SelectItem value="Storage / Memory">Storage / Memory</SelectItem>
                        <SelectItem value="Screen Protectors">Screen Protectors</SelectItem>
                        <SelectItem value="Power / Battery">Power / Battery</SelectItem>
                        <SelectItem value="Repair Parts">Repair Parts</SelectItem>
                        <SelectItem value="Back Glass / Housing">Back Glass / Housing</SelectItem>
                        <SelectItem value="Tools / Consumables">Tools / Consumables</SelectItem>
                        <SelectItem value="Other Accessories">Other Accessories</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="stock">Stock Count</Label>
                    <Input 
                      id="stock" 
                      type="number" 
                      placeholder="0"
                      className="bg-secondary/50 border-border" 
                      value={formData.stock}
                      onChange={(e) => setFormData({ ...formData, stock: e.target.value === "" ? "" : parseInt(e.target.value) || 0 })}
                    />
                  </div>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="price">Unit Price (Rs.)</Label>
                  <Input 
                    id="price" 
                    type="number" 
                    step="1" 
                    placeholder="0"
                    className="bg-secondary/50 border-border" 
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value === "" ? "" : parseInt(e.target.value) || 0 })}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button 
                  type="submit" 
                  className="w-full" 
                  onClick={handleSaveItem}
                >
                  {editingItem ? "Update Item" : "Save Item"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Barcode Scanner Modal */}
      <Dialog open={isScannerOpen} onOpenChange={(open) => !open && stopScanner()}>
        <DialogContent className="glass-panel border-border sm:max-w-[500px] p-0 overflow-hidden">
          <div className="p-4 bg-primary flex justify-between items-center text-primary-foreground">
            <h3 className="font-headline font-bold flex items-center gap-2">
              <Barcode className="w-5 h-5" /> Precision Scanner
            </h3>
            <Button variant="ghost" size="icon" onClick={stopScanner} className="hover:bg-primary-foreground/20 text-white">
              <X className="w-5 h-5" />
            </Button>
          </div>
          <div className="p-4 bg-black relative">
            <div id="reader" className="w-full h-[350px] overflow-hidden rounded-xl bg-zinc-900">
               {/* html5-qrcode injects video here */}
            </div>
            <div className="absolute inset-0 pointer-events-none p-8">
              <div className="relative w-full h-full">
                <div className="scanner-overlay" />
                <div className="scanner-laser" />
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-white/50 flex flex-col items-center gap-4">
                  <Maximize className="w-12 h-12 opacity-20" />
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] whitespace-nowrap">Align Barcode in Center</p>
                </div>
              </div>
            </div>
          </div>
          <div className="p-4 flex flex-col gap-2 text-center bg-secondary/30">
            <p className="text-xs font-bold text-accent">Supports 1D Barcodes & QR Codes</p>
            <p className="text-[10px] text-muted-foreground">Keep the barcode steady for automatic focus.</p>
          </div>
        </DialogContent>
      </Dialog>

      {/* Barcode / Item Details Viewer Modal */}
      <Dialog open={isBarcodeViewOpen} onOpenChange={setIsBarcodeViewOpen}>
        <DialogContent className="glass-panel border-border sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 font-headline">
              <Info className="w-5 h-5 text-primary" /> Item Label & Barcode
            </DialogTitle>
            <DialogDescription>
              Technical identity for {viewingBarcodeItem?.name}
            </DialogDescription>
          </DialogHeader>
          
          <div className="flex flex-col items-center justify-center p-8 bg-white rounded-2xl my-4 shadow-inner ring-1 ring-black/5">
             <div className="text-black font-bold text-sm mb-1 text-center uppercase tracking-tight w-full truncate px-4">{viewingBarcodeItem?.name}</div>
             <div className="text-black font-medium text-xs mb-4">Rs. {viewingBarcodeItem?.price.toLocaleString()}</div>
             <div className="bg-white p-2">
                <svg id="barcode-svg" className="max-w-full"></svg>
             </div>
             <p className="text-[9px] text-zinc-400 mt-4 font-bold tracking-widest uppercase">NanoFix Mobile Solution</p>
          </div>

          <div className="bg-secondary/30 p-4 rounded-xl space-y-2 mb-4 border border-border/50">
            <div className="flex justify-between text-xs">
              <span className="text-muted-foreground">Internal SKU:</span>
              <span className="font-bold">{viewingBarcodeItem?.id}</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-muted-foreground">Stock Level:</span>
              <span className={`font-bold ${viewingBarcodeItem?.stock && viewingBarcodeItem.stock < 10 ? 'text-destructive' : 'text-accent'}`}>{viewingBarcodeItem?.stock} Units</span>
            </div>
          </div>

          <DialogFooter className="flex flex-col sm:flex-row gap-3">
            <Button variant="outline" onClick={() => setIsBarcodeViewOpen(false)} className="flex-1 rounded-xl">Close</Button>
            <Button onClick={handlePrintBarcode} className="flex-1 gap-2 rounded-xl shadow-lg shadow-primary/20">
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
            <p className="text-sm font-medium text-destructive">Low Stock Alerts</p>
            <AlertCircle className="w-4 h-4 text-destructive" />
          </div>
          <p className="text-2xl font-headline font-bold text-destructive">
            {inventory.filter(i => i.stock < 10 && i.stock > 0).length}
          </p>
        </div>
        <div className="bg-accent/5 border border-accent/20 rounded-2xl p-6">
          <div className="flex justify-between items-start mb-2">
            <p className="text-sm font-medium text-accent">Inventory Value</p>
            <TrendingDown className="w-4 h-4 text-accent rotate-180" />
          </div>
          <p className="text-2xl font-headline font-bold text-accent">
            Rs. {(inventory.reduce((acc, curr) => acc + (curr.price * curr.stock), 0)).toLocaleString()}
          </p>
        </div>
      </div>

      <div className="glass-panel rounded-2xl overflow-hidden border-none shadow-xl">
        <div className="p-6 border-b border-border flex flex-col md:flex-row gap-4 justify-between items-center bg-card/30">
          <div className="relative w-full md:w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              placeholder="Search by name, SKU or barcode..." 
              className="pl-10 bg-secondary/50 border-border rounded-xl"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex gap-2 w-full md:w-auto">
            <Button variant="outline" size="sm" className="gap-2 rounded-lg">
              <Filter className="w-3.5 h-3.5" /> Filters
            </Button>
            <Button variant="outline" size="sm" className="gap-2 rounded-lg">
              <ArrowUpDown className="w-3.5 h-3.5" /> Sort
            </Button>
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-secondary/20">
              <TableRow className="border-border hover:bg-transparent">
                <TableHead className="font-bold">Item Detail</TableHead>
                <TableHead className="font-bold">Category</TableHead>
                <TableHead className="font-bold text-right">Price</TableHead>
                <TableHead className="font-bold text-center">Stock Level</TableHead>
                <TableHead className="font-bold">Status</TableHead>
                <TableHead className="w-[50px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredInventory.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-12 text-muted-foreground italic">
                    No items in inventory. Add products to begin.
                  </TableCell>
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
                      <span className="font-bold text-sm group-hover:text-primary transition-colors">{item.name}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold">{item.id}</span>
                        {item.barcode && (
                          <div className="text-[10px] text-accent flex items-center gap-1 font-bold">
                            <Barcode className="w-3 h-3" /> {item.barcode}
                          </div>
                        )}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell onClick={(e) => e.stopPropagation()}>
                    <Badge variant="outline" className="rounded-md font-medium text-xs border-white/10">{item.category}</Badge>
                  </TableCell>
                  <TableCell className="text-right font-headline font-bold" onClick={(e) => e.stopPropagation()}>
                    Rs. {item.price.toLocaleString()}
                  </TableCell>
                  <TableCell className="text-center" onClick={(e) => e.stopPropagation()}>
                    <div className="flex flex-col items-center gap-1">
                       <span className={`text-sm font-bold ${item.stock < 10 ? 'text-destructive' : 'text-foreground'}`}>
                        {item.stock}
                      </span>
                      <div className="w-16 h-1 bg-secondary rounded-full overflow-hidden">
                        <div 
                          className={`h-full ${item.stock < 10 ? 'bg-destructive' : 'bg-primary'}`} 
                          style={{ width: `${Math.min((item.stock/50)*100, 100)}%` }} 
                        />
                      </div>
                    </div>
                  </TableCell>
                  <TableCell onClick={(e) => e.stopPropagation()}>
                    <Badge className={`status-badge border-none ${
                      item.status === 'In Stock' ? 'bg-accent/20 text-accent' : 
                      item.status === 'Low Stock' ? 'bg-primary/20 text-primary' : 
                      'bg-destructive/20 text-destructive'
                    }`}>
                      {item.status}
                    </Badge>
                  </TableCell>
                  <TableCell onClick={(e) => e.stopPropagation()}>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full">
                          <MoreVertical className="w-4 h-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="glass-panel border-border w-44">
                        <DropdownMenuItem className="gap-2 cursor-pointer" onClick={() => {
                          setViewingBarcodeItem(item)
                          setIsBarcodeViewOpen(true)
                        }}>
                          <Eye className="w-3.5 h-3.5" /> View Label
                        </DropdownMenuItem>
                        <DropdownMenuItem className="gap-2 cursor-pointer" onClick={() => handleOpenEditDialog(item)}>
                          <Edit2 className="w-3.5 h-3.5" /> Edit Details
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
        
        <div className="p-4 border-t border-border flex justify-between items-center text-xs text-muted-foreground bg-card/10">
          <p>Showing {filteredInventory.length} of {inventory.length} items</p>
          <div className="flex gap-2">
            <Button variant="ghost" size="sm" disabled className="h-8 rounded-lg">Previous</Button>
            <Button variant="ghost" size="sm" className="h-8 rounded-lg">Next</Button>
          </div>
        </div>
      </div>
    </div>
  )
}

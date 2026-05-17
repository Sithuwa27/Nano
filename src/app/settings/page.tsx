"use client"

import { useState, useEffect } from "react"
import { 
  Settings as SettingsIcon, 
  MessageSquare, 
  Save, 
  RotateCcw,
  Smartphone,
  Globe,
  Bell,
  ShieldCheck
} from "lucide-react"
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle,
  CardFooter
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { useToast } from "@/hooks/use-toast"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"

const DEFAULT_FOOTER = "_Thank you for your business!_\n_For support, contact our station #01._\n_PDF Receipt available upon request._"

export default function SettingsPage() {
  const { toast } = useToast()
  const [whatsappFooter, setWhatsappFooter] = useState("")
  const [isMounted, setIsMounted] = useState(false)

  useEffect(() => {
    const savedSettings = localStorage.getItem("nanofix_settings")
    if (savedSettings) {
      const parsed = JSON.parse(savedSettings)
      setWhatsappFooter(parsed.whatsappFooter || "")
    }
    setIsMounted(true)
  }, [])

  const handleSaveSettings = () => {
    const settings = {
      whatsappFooter: whatsappFooter.trim()
    }
    localStorage.setItem("nanofix_settings", JSON.stringify(settings))
    toast({
      title: "Settings Saved",
      description: "WhatsApp invoice configuration has been updated.",
    })
  }

  const handleReset = () => {
    setWhatsappFooter("")
    localStorage.removeItem("nanofix_settings")
    toast({
      title: "Settings Reset",
      description: "Footer has been reverted to factory defaults.",
    })
  }

  if (!isMounted) return null

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex items-center gap-3">
        <div className="bg-primary p-3 rounded-2xl">
          <SettingsIcon className="w-8 h-8 text-primary-foreground" />
        </div>
        <div>
          <h2 className="text-3xl font-headline font-bold">System Settings</h2>
          <p className="text-muted-foreground">Configure global preferences and localized content</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="space-y-4">
           <nav className="space-y-1">
             <Button variant="secondary" className="w-full justify-start gap-3 rounded-xl bg-primary/10 text-primary hover:bg-primary/20">
               <MessageSquare className="w-4 h-4" /> WhatsApp Content
             </Button>
             <Button variant="ghost" className="w-full justify-start gap-3 rounded-xl text-muted-foreground opacity-50 cursor-not-allowed">
               <Globe className="w-4 h-4" /> Localization
             </Button>
             <Button variant="ghost" className="w-full justify-start gap-3 rounded-xl text-muted-foreground opacity-50 cursor-not-allowed">
               <Bell className="w-4 h-4" /> Notifications
             </Button>
             <Button variant="ghost" className="w-full justify-start gap-3 rounded-xl text-muted-foreground opacity-50 cursor-not-allowed">
               <ShieldCheck className="w-4 h-4" /> Security
             </Button>
           </nav>
        </div>

        <div className="md:col-span-2 space-y-6">
          <Card className="glass-panel border-none shadow-xl">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="font-headline">Invoice Customization</CardTitle>
                <Badge variant="outline" className="border-accent text-accent">Active Configuration</Badge>
              </div>
              <CardDescription>Personalize the message customers receive via WhatsApp POS.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-3">
                <Label className="text-xs font-bold uppercase tracking-widest text-muted-foreground">WhatsApp Receipt Footer Message</Label>
                <Textarea 
                  placeholder={DEFAULT_FOOTER}
                  className="min-h-[150px] bg-secondary/30 border-border rounded-xl resize-none italic font-medium"
                  value={whatsappFooter}
                  onChange={(e) => setWhatsappFooter(e.target.value)}
                />
                <p className="text-[10px] text-muted-foreground">
                  * Use underscores (_) for italics, asterisks (*) for bold. This appears at the bottom of every shared invoice.
                </p>
              </div>

              <Separator />

              <div className="bg-accent/5 border border-accent/20 p-4 rounded-xl">
                <div className="flex items-start gap-3">
                  <Smartphone className="w-5 h-5 text-accent shrink-0 mt-1" />
                  <div>
                    <h4 className="text-sm font-bold text-accent">Live Preview Hook</h4>
                    <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                      {whatsappFooter || DEFAULT_FOOTER}
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
            <CardFooter className="flex gap-3">
              <Button onClick={handleSaveSettings} className="flex-1 gap-2 rounded-xl h-12 shadow-lg shadow-primary/20">
                <Save className="w-4 h-4" /> Save Changes
              </Button>
              <Button variant="outline" onClick={handleReset} className="gap-2 rounded-xl h-12 border-border">
                <RotateCcw className="w-4 h-4" /> Reset Default
              </Button>
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  )
}

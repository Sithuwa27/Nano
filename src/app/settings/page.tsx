
'use client';

import { useState, useEffect } from "react"
import { 
  Settings as SettingsIcon, 
  MessageSquare, 
  Save, 
  RotateCcw,
  Smartphone,
  Globe,
  Bell,
  ShieldCheck,
  User,
  Lock,
  Eye,
  EyeOff,
  KeyRound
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
import { Input } from "@/components/ui/input"
import { useToast } from "@/hooks/use-toast"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

const DEFAULT_FOOTER = "_Thank you for your business!_\n_For support, contact our station #01._\n_PDF Receipt available upon request._"

export default function SettingsPage() {
  const { toast } = useToast()
  const [activeTab, setActiveTab] = useState<"whatsapp" | "security">("whatsapp")
  
  // WhatsApp State
  const [whatsappFooter, setWhatsappFooter] = useState("")
  
  // Security State
  const [newUsername, setNewUsername] = useState("")
  const [newPassword, setNewPassword] = useState("")
  const [recoveryPin, setRecoveryPin] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  
  const [isMounted, setIsMounted] = useState(false)

  useEffect(() => {
    const savedSettings = localStorage.getItem("nanofix_settings")
    if (savedSettings) {
      const parsed = JSON.parse(savedSettings)
      setWhatsappFooter(parsed.whatsappFooter || "")
    }

    const savedUsername = localStorage.getItem("nanofix_custom_username") || "admin"
    const savedPassword = localStorage.getItem("nanofix_custom_password") || "123"
    const savedPin = localStorage.getItem("nanofix_recovery_pin") || "0000"
    
    setNewUsername(savedUsername)
    setNewPassword(savedPassword)
    setRecoveryPin(savedPin)
    
    setIsMounted(true)
  }, [])

  const handleSaveWhatsapp = () => {
    const savedSettings = localStorage.getItem("nanofix_settings")
    const parsed = savedSettings ? JSON.parse(savedSettings) : {}
    const settings = {
      ...parsed,
      whatsappFooter: whatsappFooter.trim()
    }
    localStorage.setItem("nanofix_settings", JSON.stringify(settings))
    toast({
      title: "Settings Saved",
      description: "WhatsApp invoice configuration has been updated.",
    })
  }

  const handleSaveSecurity = () => {
    if (!newUsername || !newPassword) {
      toast({
        title: "Validation Error",
        description: "Username and Password cannot be empty.",
        variant: "destructive"
      })
      return
    }
    
    if (recoveryPin.length !== 4) {
      toast({
        title: "PIN Error",
        description: "Recovery PIN must be exactly 4 digits.",
        variant: "destructive"
      })
      return
    }

    localStorage.setItem("nanofix_custom_username", newUsername)
    localStorage.setItem("nanofix_custom_password", newPassword)
    localStorage.setItem("nanofix_recovery_pin", recoveryPin)
    
    toast({
      title: "Security Updated",
      description: "Terminal credentials and Recovery PIN updated.",
    })
  }

  const handleResetFooter = () => {
    setWhatsappFooter("")
    const savedSettings = localStorage.getItem("nanofix_settings")
    if (savedSettings) {
      const parsed = JSON.parse(savedSettings)
      delete parsed.whatsappFooter
      localStorage.setItem("nanofix_settings", JSON.stringify(parsed))
    }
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
             <Button 
               variant="ghost" 
               onClick={() => setActiveTab("whatsapp")}
               className={cn(
                 "w-full justify-start gap-3 rounded-xl transition-all",
                 activeTab === "whatsapp" ? "bg-primary/10 text-primary hover:bg-primary/20" : "text-muted-foreground"
               )}
             >
               <MessageSquare className="w-4 h-4" /> WhatsApp Content
             </Button>
             <Button 
               variant="ghost" 
               onClick={() => setActiveTab("security")}
               className={cn(
                 "w-full justify-start gap-3 rounded-xl transition-all",
                 activeTab === "security" ? "bg-primary/10 text-primary hover:bg-primary/20" : "text-muted-foreground"
               )}
             >
               <ShieldCheck className="w-4 h-4" /> Account Security
             </Button>
             <Button variant="ghost" className="w-full justify-start gap-3 rounded-xl text-muted-foreground opacity-30 cursor-not-allowed">
               <Globe className="w-4 h-4" /> Localization
             </Button>
             <Button variant="ghost" className="w-full justify-start gap-3 rounded-xl text-muted-foreground opacity-30 cursor-not-allowed">
               <Bell className="w-4 h-4" /> Notifications
             </Button>
           </nav>
        </div>

        <div className="md:col-span-2 space-y-6">
          {activeTab === "whatsapp" ? (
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
                      <div className="text-xs text-muted-foreground mt-1 leading-relaxed whitespace-pre-wrap italic">
                        {whatsappFooter || DEFAULT_FOOTER}
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
              <CardFooter className="flex gap-3">
                <Button onClick={handleSaveWhatsapp} className="flex-1 gap-2 rounded-xl h-12 shadow-lg shadow-primary/20">
                  <Save className="w-4 h-4" /> Save Changes
                </Button>
                <Button variant="outline" onClick={handleResetFooter} className="gap-2 rounded-xl h-12 border-border">
                  <RotateCcw className="w-4 h-4" /> Reset Default
                </Button>
              </CardFooter>
            </Card>
          ) : (
            <Card className="glass-panel border-none shadow-xl animate-in fade-in slide-in-from-right-4">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="font-headline">Account Security</CardTitle>
                  <Badge variant="outline" className="border-primary text-primary">Terminal Access</Badge>
                </div>
                <CardDescription>Update your terminal login credentials and recovery settings.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Terminal Username</Label>
                    <div className="relative">
                      <User className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                      <Input 
                        placeholder="New Username" 
                        className="pl-10 h-12 bg-secondary/30 border-border rounded-xl"
                        value={newUsername}
                        onChange={(e) => setNewUsername(e.target.value)}
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Terminal Password</Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                      <Input 
                        type={showPassword ? "text" : "password"}
                        placeholder="New Password" 
                        className="pl-10 pr-10 h-12 bg-secondary/30 border-border rounded-xl"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-3 text-muted-foreground hover:text-foreground"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                </div>

                <Separator />

                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label className="text-xs font-bold uppercase tracking-widest text-primary flex items-center gap-2">
                      <KeyRound className="w-3 h-3" /> Secret Recovery PIN (4 Digits)
                    </Label>
                    <div className="relative">
                      <ShieldCheck className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                      <Input 
                        type="password"
                        maxLength={4}
                        placeholder="0000" 
                        className="pl-10 h-12 bg-secondary/30 border-primary/20 rounded-xl font-headline tracking-[0.5em]"
                        value={recoveryPin}
                        onChange={(e) => setRecoveryPin(e.target.value.replace(/\D/g, ''))}
                      />
                    </div>
                    <p className="text-[10px] text-muted-foreground">
                      * This PIN is used to reset your password if you forget it. Keep it secret!
                    </p>
                  </div>
                </div>

                <Separator />

                <div className="bg-primary/5 border border-primary/20 p-4 rounded-xl flex items-start gap-3">
                  <ShieldCheck className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    Changing these credentials will affect all future logins on this device. Make sure to remember them or keep your recovery PIN safe.
                  </p>
                </div>
              </CardContent>
              <CardFooter>
                <Button onClick={handleSaveSecurity} className="w-full gap-2 rounded-xl h-12 shadow-lg shadow-primary/20">
                  <Save className="w-4 h-4" /> Save Credentials & PIN
                </Button>
              </CardFooter>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}

"use client"

import { useState } from "react"
import { 
  Smartphone, 
  Cpu, 
  Wrench, 
  DollarSign, 
  Info, 
  Loader2, 
  Zap,
  CheckCircle2,
  ArrowRight,
  Banknote
} from "lucide-react"
import { generateRepairEstimate, type GenerateRepairEstimateOutput } from "@/ai/flows/generate-repair-estimate"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardFooter, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { useToast } from "@/hooks/use-toast"
import { Separator } from "@/components/ui/separator"

export default function RepairAIPage() {
  const { toast } = useToast()
  const [deviceModel, setDeviceModel] = useState("")
  const [issueDescription, setIssueDescription] = useState("")
  const [isGenerating, setIsGenerating] = useState(false)
  const [estimate, setEstimate] = useState<GenerateRepairEstimateOutput | null>(null)

  const handleGenerate = async () => {
    if (!deviceModel || !issueDescription) {
      toast({
        title: "Incomplete Details",
        description: "Please provide both device model and issue description.",
        variant: "destructive",
      })
      return
    }

    setIsGenerating(true)
    try {
      const result = await generateRepairEstimate({ deviceModel, issueDescription })
      setEstimate(result)
      toast({
        title: "Estimate Generated",
        description: "The AI has analyzed the repair costs in LKR.",
      })
    } catch (error) {
      toast({
        title: "Generation Failed",
        description: "Could not retrieve estimate. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsGenerating(false)
    }
  }

  const clearEstimate = () => {
    setEstimate(null)
    setDeviceModel("")
    setIssueDescription("")
  }

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex items-center gap-3">
        <div className="bg-primary p-3 rounded-2xl">
          <Zap className="w-8 h-8 text-primary-foreground" />
        </div>
        <div>
          <h2 className="text-3xl font-headline font-bold">AI Repair Pricing Tool</h2>
          <p className="text-muted-foreground">Intelligent diagnostics & cost estimation (LKR)</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        {/* Input Form */}
        <Card className="glass-panel border-none shadow-xl">
          <CardHeader>
            <CardTitle className="font-headline">Repair Details</CardTitle>
            <CardDescription>Enter device info to get a precision estimate</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="device-model" className="text-xs uppercase tracking-widest font-bold">Device Model</Label>
              <div className="relative">
                <Smartphone className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                <Input 
                  id="device-model" 
                  placeholder="e.g. iPhone 14 Pro, Samsung S23" 
                  className="pl-10 bg-secondary/50 border-border h-12 rounded-xl"
                  value={deviceModel}
                  onChange={(e) => setDeviceModel(e.target.value)}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="issue" className="text-xs uppercase tracking-widest font-bold">Issue Description</Label>
              <Textarea 
                id="issue" 
                placeholder="Describe the problem in detail (e.g. cracked screen, water damage, battery draining fast...)" 
                className="bg-secondary/50 border-border min-h-[150px] rounded-xl resize-none"
                value={issueDescription}
                onChange={(e) => setIssueDescription(e.target.value)}
              />
            </div>
          </CardContent>
          <CardFooter className="pt-2">
            <Button 
              className="w-full h-14 text-lg font-headline font-bold rounded-xl shadow-lg shadow-primary/20 hover:shadow-primary/40 transition-all gap-2"
              onClick={handleGenerate}
              disabled={isGenerating}
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" /> Analyzing Technical Specs...
                </>
              ) : (
                <>
                  <Cpu className="w-5 h-5" /> Generate Intelligent Estimate
                </>
              )}
            </Button>
          </CardFooter>
        </Card>

        {/* Results / Empty State */}
        <div className="space-y-6">
          {!estimate && !isGenerating ? (
            <div className="flex flex-col items-center justify-center p-12 text-center rounded-3xl border-2 border-dashed border-border bg-card/20 min-h-[500px]">
              <div className="bg-secondary p-4 rounded-full mb-6">
                <Info className="w-12 h-12 text-muted-foreground opacity-50" />
              </div>
              <h3 className="text-xl font-headline font-bold mb-2">Ready to Analyze</h3>
              <p className="text-muted-foreground max-w-xs">
                Provide repair details on the left to see part costs, labor hours, and a reasoning breakdown.
              </p>
            </div>
          ) : isGenerating ? (
             <div className="flex flex-col items-center justify-center p-12 text-center rounded-3xl border-2 border-border bg-card/40 min-h-[500px] animate-pulse">
                <div className="relative mb-8">
                  <div className="w-24 h-24 rounded-full border-4 border-primary border-t-transparent animate-spin" />
                  <Smartphone className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 text-primary" />
                </div>
                <h3 className="text-xl font-headline font-bold mb-2">Technician Brain Online</h3>
                <p className="text-muted-foreground">Scouring part databases and labor averages...</p>
             </div>
          ) : (
            <Card className="glass-panel border-primary/20 shadow-2xl animate-in zoom-in-95 duration-500 overflow-hidden">
              <div className="bg-primary/10 px-6 py-4 flex justify-between items-center border-b border-primary/10">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-primary" />
                  <span className="font-headline font-bold text-primary">Technical Estimate Ready</span>
                </div>
                <Button variant="ghost" size="sm" onClick={clearEstimate} className="text-xs hover:bg-destructive/10 hover:text-destructive">RESET</Button>
              </div>
              <CardContent className="p-0">
                <div className="grid grid-cols-3 divide-x divide-border">
                  <div className="p-6 text-center">
                    <p className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold mb-1">Labor</p>
                    <div className="text-xl font-headline font-bold">Rs. {estimate?.estimatedLaborCost.toLocaleString()}</div>
                  </div>
                  <div className="p-6 text-center">
                    <p className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold mb-1">Parts</p>
                    <div className="text-xl font-headline font-bold">Rs. {estimate?.estimatedPartCost.toLocaleString()}</div>
                  </div>
                  <div className="p-6 text-center bg-accent/10">
                    <p className="text-[10px] uppercase tracking-widest text-accent font-bold mb-1">Total</p>
                    <div className="text-xl font-headline font-bold text-accent">Rs. {estimate?.totalEstimate.toLocaleString()}</div>
                  </div>
                </div>
                
                <Separator />
                
                <div className="p-6 space-y-4">
                  <div>
                    <h4 className="text-xs uppercase tracking-widest font-bold text-primary mb-3 flex items-center gap-2">
                      <Wrench className="w-3 h-3" /> Technical Reasoning
                    </h4>
                    <p className="text-sm leading-relaxed text-muted-foreground bg-secondary/30 p-4 rounded-xl italic">
                      "{estimate?.reasoning}"
                    </p>
                  </div>
                  
                  <div className="bg-secondary/50 rounded-xl p-4 flex items-center justify-between">
                    <div>
                      <p className="font-bold text-sm">Convert to Work Order?</p>
                      <p className="text-xs text-muted-foreground">Add this to POS for checkout</p>
                    </div>
                    <Button size="sm" className="rounded-lg gap-1">
                      Add to Sale <ArrowRight className="w-3 h-3" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
          
          <div className="bg-accent/5 border border-accent/20 rounded-2xl p-6 flex gap-4">
            <div className="bg-accent/20 p-2 rounded-lg shrink-0 h-fit">
              <Info className="w-5 h-5 text-accent" />
            </div>
            <div className="space-y-1">
              <h4 className="font-bold text-sm">Transparency Disclaimer</h4>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Estimates are generated based on average Sri Lankan market pricing (LKR) and technical difficulty. Final price may vary upon physical inspection.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

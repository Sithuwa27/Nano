
"use client"

import { useState, useEffect } from "react"
import { 
  Smartphone, 
  Cpu, 
  Wrench, 
  Info, 
  Loader2, 
  Zap,
  CheckCircle2,
  ArrowRight,
  Plus,
  Clock,
  MoreVertical,
  Trash2,
  Search,
  User,
  Phone,
  MessageSquare,
  Share2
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogFooter, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger 
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

interface RepairJob {
  id: string
  customerName: string
  customerPhone: string
  deviceModel: string
  issue: string
  status: 'Pending' | 'In-Progress' | 'Completed'
  createdAt: string
}

export default function RepairCenterPage() {
  const { toast } = useToast()
  const [isMounted, setIsMounted] = useState(false)
  
  // AI Estimation State
  const [deviceModel, setDeviceModel] = useState("")
  const [issueDescription, setIssueDescription] = useState("")
  const [isGenerating, setIsGenerating] = useState(false)
  const [estimate, setEstimate] = useState<GenerateRepairEstimateOutput | null>(null)

  // Job Tracker State
  const [jobs, setJobs] = useState<RepairJob[]>([])
  const [isJobDialogOpen, setIsJobDialogOpen] = useState(false)
  const [newJob, setNewJob] = useState<Partial<RepairJob>>({
    customerName: "",
    customerPhone: "",
    deviceModel: "",
    issue: "",
    status: "Pending"
  })

  // Load from LocalStorage
  useEffect(() => {
    const savedJobs = localStorage.getItem("nanofix_repairs")
    if (savedJobs) {
      setJobs(JSON.parse(savedJobs))
    }
    setIsMounted(true)
  }, [])

  // Sync to LocalStorage
  useEffect(() => {
    if (isMounted) {
      localStorage.setItem("nanofix_repairs", JSON.stringify(jobs))
    }
  }, [jobs, isMounted])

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
        description: "The AI has analyzed the repair costs in Rs.",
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

  const handleAddJob = () => {
    if (!newJob.customerName || !newJob.deviceModel || !newJob.issue || !newJob.customerPhone) {
      toast({
        title: "Missing Information",
        description: "Please fill in all customer and device details.",
        variant: "destructive"
      })
      return
    }

    const jobId = `R-${Math.floor(1000 + Math.random() * 9000)}`
    const jobToAdd: RepairJob = {
      id: jobId,
      customerName: newJob.customerName!,
      customerPhone: newJob.customerPhone!,
      deviceModel: newJob.deviceModel!,
      issue: newJob.issue!,
      status: (newJob.status as any) || 'Pending',
      createdAt: new Date().toISOString()
    }

    setJobs([jobToAdd, ...jobs])
    setNewJob({ customerName: "", customerPhone: "", deviceModel: "", issue: "", status: "Pending" })
    setIsJobDialogOpen(false)
    toast({
      title: "Repair Job Logged",
      description: `Job ${jobId} has been added to the tracker.`,
    })
  }

  const handleSendStatusWhatsApp = (job: RepairJob) => {
    if (!job.customerPhone) {
      toast({
        title: "Missing Number",
        description: "No phone number found for this customer.",
        variant: "destructive"
      })
      return
    }

    // Formatting Phone Number (0 -> 94)
    let formattedPhone = job.customerPhone.replace(/\D/g, '')
    if (formattedPhone.startsWith('0')) {
      formattedPhone = '94' + formattedPhone.substring(1)
    }

    const shopName = "NanoFix Mobile Solution"
    const tcClause = "කරුණාකර දුරකථනය සාදා නිමවා දැනුම් දී මාසයක් ඇතුලත රැගෙන යන්න. ඉන් පසු සිදුවන කිසිදු හානියකට හෝ නැතිවීමකට ආයතනය වගකියනු නොලැබේ. / Please collect your device within 1 month after notification. We are not responsible for devices left over 30 days."
    
    const message = `*${shopName} - REPAIR UPDATE*\n` +
      `-------------------------------------------\n` +
      `*Job ID:* ${job.id}\n` +
      `*Device:* ${job.deviceModel}\n` +
      `*Status:* IN-PROGRESS 🛠️\n` +
      `-------------------------------------------\n` +
      `Hello ${job.customerName}, your device repair is currently in progress. We will notify you once it's completed.\n` +
      `-------------------------------------------\n` +
      `*Terms & Conditions:*\n` +
      `_${tcClause}_`

    const encodedMessage = encodeURIComponent(message)
    const whatsappUrl = `https://wa.me/${formattedPhone}?text=${encodedMessage}`
    window.open(whatsappUrl, '_blank')
    
    toast({
      title: "Status Shared",
      description: "WhatsApp message has been triggered.",
    })
  }

  const updateJobStatus = (id: string, newStatus: RepairJob['status']) => {
    setJobs(jobs.map(j => j.id === id ? { ...j, status: newStatus } : j))
    toast({
      title: "Status Updated",
      description: `Job ${id} is now ${newStatus}.`,
    })
  }

  const deleteJob = (id: string) => {
    setJobs(jobs.filter(j => j.id !== id))
    toast({
      title: "Job Removed",
      description: `Repair record ${id} has been deleted.`,
    })
  }

  if (!isMounted) return null

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="bg-primary p-3 rounded-2xl">
            <Wrench className="w-8 h-8 text-primary-foreground" />
          </div>
          <div>
            <h2 className="text-3xl font-headline font-bold">Repair Management Center</h2>
            <p className="text-muted-foreground">AI Diagnostics & Real-time Job Tracking</p>
          </div>
        </div>
        
        <Dialog open={isJobDialogOpen} onOpenChange={setIsJobDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2 rounded-xl h-12 px-6 shadow-lg shadow-primary/20">
              <Plus className="w-4 h-4" /> New Repair Job
            </Button>
          </DialogTrigger>
          <DialogContent className="glass-panel border-border sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle className="font-headline">Add Repair Job</DialogTitle>
              <DialogDescription>Enter customer and device information to track the repair.</DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label>Customer Name</Label>
                <div className="relative">
                  <User className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                  <Input 
                    placeholder="e.g. Kamal Perera" 
                    className="pl-10 bg-secondary/30 border-border"
                    value={newJob.customerName}
                    onChange={(e) => setNewJob({...newJob, customerName: e.target.value})}
                  />
                </div>
              </div>
              <div className="grid gap-2">
                <Label>WhatsApp Number</Label>
                <div className="relative">
                  <Phone className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                  <Input 
                    placeholder="e.g. 0771234567" 
                    className="pl-10 bg-secondary/30 border-border"
                    value={newJob.customerPhone}
                    onChange={(e) => setNewJob({...newJob, customerPhone: e.target.value})}
                  />
                </div>
              </div>
              <div className="grid gap-2">
                <Label>Phone Model</Label>
                <div className="relative">
                  <Smartphone className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                  <Input 
                    placeholder="e.g. iPhone 13 Pro" 
                    className="pl-10 bg-secondary/30 border-border"
                    value={newJob.deviceModel}
                    onChange={(e) => setNewJob({...newJob, deviceModel: e.target.value})}
                  />
                </div>
              </div>
              <div className="grid gap-2">
                <Label>Fault / Issue</Label>
                <Textarea 
                  placeholder="Describe the issue in detail..." 
                  className="bg-secondary/30 border-border resize-none h-24"
                  value={newJob.issue}
                  onChange={(e) => setNewJob({...newJob, issue: e.target.value})}
                />
              </div>
              <div className="grid gap-2">
                <Label>Current Status</Label>
                <Select 
                  value={newJob.status} 
                  onValueChange={(v) => setNewJob({...newJob, status: v as any})}
                >
                  <SelectTrigger className="bg-secondary/30 border-border">
                    <SelectValue placeholder="Select Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Pending">Pending</SelectItem>
                    <SelectItem value="In-Progress">In-Progress</SelectItem>
                    <SelectItem value="Completed">Completed</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button onClick={handleAddJob} className="w-full">Register Job Order</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <Tabs defaultValue="tracker" className="w-full">
        <TabsList className="bg-secondary/30 border border-border p-1 rounded-2xl h-14 w-full md:w-fit mb-8">
          <TabsTrigger value="tracker" className="rounded-xl px-8 h-full data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-lg">
            Job Tracker
          </TabsTrigger>
          <TabsTrigger value="ai" className="rounded-xl px-8 h-full data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-lg">
            AI Estimation
          </TabsTrigger>
        </TabsList>

        <TabsContent value="tracker" className="animate-in fade-in slide-in-from-left-4">
          <div className="grid grid-cols-1 gap-6">
            {jobs.length === 0 ? (
              <Card className="glass-panel border-dashed border-2 flex flex-col items-center justify-center p-24 text-center">
                <div className="bg-secondary/50 p-4 rounded-full mb-6">
                  <Clock className="w-12 h-12 text-muted-foreground opacity-50" />
                </div>
                <h3 className="text-xl font-headline font-bold">No Repairs Logged</h3>
                <p className="text-muted-foreground max-w-sm mt-2">
                  Use the "New Repair Job" button to start tracking customer repairs and real-time statuses.
                </p>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {jobs.map((job) => (
                  <Card key={job.id} className="glass-panel border-none shadow-xl hover:shadow-2xl transition-all group">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                      <div className="flex flex-col">
                        <Badge variant="outline" className="w-fit text-[10px] font-bold uppercase mb-2 bg-secondary/50 border-white/5">
                          {job.id}
                        </Badge>
                        <CardTitle className="text-lg font-headline">{job.deviceModel}</CardTitle>
                      </div>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full">
                            <MoreVertical className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="glass-panel border-border">
                          <DropdownMenuItem onClick={() => updateJobStatus(job.id, 'Pending')} className="gap-2">
                            <div className="w-2 h-2 rounded-full bg-muted" /> Mark Pending
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => updateJobStatus(job.id, 'In-Progress')} className="gap-2">
                            <div className="w-2 h-2 rounded-full bg-primary" /> Mark In-Progress
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => updateJobStatus(job.id, 'Completed')} className="gap-2">
                            <div className="w-2 h-2 rounded-full bg-accent" /> Mark Completed
                          </DropdownMenuItem>
                          <Separator className="my-1" />
                          <DropdownMenuItem onClick={() => deleteJob(job.id)} className="gap-2 text-destructive focus:text-destructive">
                            <Trash2 className="w-3.5 h-3.5" /> Delete Job
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <User className="w-4 h-4" />
                          <span className="font-medium text-foreground">{job.customerName}</span>
                        </div>
                        <div className="flex items-center gap-2 text-[10px] text-muted-foreground ml-6">
                           <Phone className="w-3 h-3" /> {job.customerPhone}
                        </div>
                      </div>
                      <div className="bg-secondary/30 p-3 rounded-xl min-h-[60px]">
                        <p className="text-[10px] text-muted-foreground mb-1 font-bold uppercase tracking-widest">Fault Details</p>
                        <p className="text-sm line-clamp-2 italic">"{job.issue}"</p>
                      </div>
                      
                      {job.status === 'In-Progress' && (
                         <Button 
                            className="w-full h-9 text-xs gap-2 bg-[#25D366] hover:bg-[#128C7E] text-white rounded-lg border-none"
                            onClick={() => handleSendStatusWhatsApp(job)}
                          >
                            <MessageSquare className="w-3.5 h-3.5" /> Send In-Progress via WhatsApp
                          </Button>
                      )}

                      <div className="flex justify-between items-center pt-2">
                        <Badge className={`status-badge border-none ${
                          job.status === 'Completed' ? 'bg-accent/20 text-accent' : 
                          job.status === 'In-Progress' ? 'bg-primary/20 text-primary' : 
                          'bg-muted/50 text-muted-foreground'
                        }`}>
                          {job.status}
                        </Badge>
                        <div className="flex items-center gap-1 text-[10px] text-muted-foreground">
                          <Clock className="w-3 h-3" />
                          {new Date(job.createdAt).toLocaleDateString()}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="ai" className="animate-in fade-in slide-in-from-right-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
            <Card className="glass-panel border-none shadow-xl">
              <CardHeader>
                <CardTitle className="font-headline">AI Estimation Tool</CardTitle>
                <CardDescription>Get a professional LKR estimate based on current market trends</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label className="text-xs uppercase tracking-widest font-bold">Device Model</Label>
                  <div className="relative">
                    <Smartphone className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                    <Input 
                      placeholder="e.g. iPhone 14 Pro, Samsung S23" 
                      className="pl-10 bg-secondary/50 border-border h-12 rounded-xl"
                      value={deviceModel}
                      onChange={(e) => setDeviceModel(e.target.value)}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="text-xs uppercase tracking-widest font-bold">Problem Description</Label>
                  <Textarea 
                    placeholder="e.g. Broken back glass and no touch response..." 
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
                      <Loader2 className="w-5 h-5 animate-spin" /> Analyzing Repair Complexity...
                    </>
                  ) : (
                    <>
                      <Cpu className="w-5 h-5" /> Calculate AI Estimate
                    </>
                  )}
                </Button>
              </CardFooter>
            </Card>

            <div className="space-y-6">
              {!estimate && !isGenerating ? (
                <div className="flex flex-col items-center justify-center p-12 text-center rounded-3xl border-2 border-dashed border-border bg-card/20 min-h-[450px]">
                  <div className="bg-secondary p-4 rounded-full mb-6">
                    <Info className="w-12 h-12 text-muted-foreground opacity-50" />
                  </div>
                  <h3 className="text-xl font-headline font-bold mb-2">Technical Analysis Ready</h3>
                  <p className="text-muted-foreground max-w-xs">
                    Input the device fault on the left to get a breakdown of labor and part costs in LKR.
                  </p>
                </div>
              ) : isGenerating ? (
                 <div className="flex flex-col items-center justify-center p-12 text-center rounded-3xl border-2 border-border bg-card/40 min-h-[450px] animate-pulse">
                    <div className="relative mb-8">
                      <div className="w-24 h-24 rounded-full border-4 border-primary border-t-transparent animate-spin" />
                      <Smartphone className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 text-primary" />
                    </div>
                    <h3 className="text-xl font-headline font-bold mb-2">AI Diagnostics</h3>
                    <p className="text-muted-foreground">Reviewing standard repair complexity rates...</p>
                 </div>
              ) : (
                <Card className="glass-panel border-primary/20 shadow-2xl animate-in zoom-in-95 duration-500 overflow-hidden">
                  <div className="bg-primary/10 px-6 py-4 flex justify-between items-center border-b border-primary/10">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-5 h-5 text-primary" />
                      <span className="font-headline font-bold text-primary">Technical Quote Prepared</span>
                    </div>
                    <Button variant="ghost" size="sm" onClick={() => setEstimate(null)} className="text-xs hover:bg-destructive/10 hover:text-destructive">RESET</Button>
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
                        <p className="text-[10px] uppercase tracking-widest text-accent font-bold mb-1">Total Due</p>
                        <div className="text-xl font-headline font-bold text-accent">Rs. {estimate?.totalEstimate.toLocaleString()}</div>
                      </div>
                    </div>
                    
                    <Separator />
                    
                    <div className="p-6 space-y-4">
                      <div>
                        <h4 className="text-xs uppercase tracking-widest font-bold text-primary mb-3 flex items-center gap-2">
                          <Wrench className="w-3 h-3" /> Technical Breakdown
                        </h4>
                        <p className="text-sm leading-relaxed text-muted-foreground bg-secondary/30 p-4 rounded-xl italic">
                          "{estimate?.reasoning}"
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}

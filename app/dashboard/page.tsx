"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import DocumentUpload from "@/components/document-upload"
import ProcessingResults from "@/components/processing-results"

interface User {
  id: string
  name: string
  email: string
  role: string
}

export default function DashboardPage() {
  const router = useRouter()
  const [user, setUser] = useState<User | null>(null)
  const [activeTab, setActiveTab] = useState("upload")
  const [processingHistory, setProcessingHistory] = useState<any[]>([])

  useEffect(() => {
    const userData = localStorage.getItem("user")
    if (!userData) {
      router.push("/login")
      return
    }
    setUser(JSON.parse(userData))
    loadProcessingHistory()
  }, [router])

  const loadProcessingHistory = () => {
    try {
      const history = localStorage.getItem("processingHistory")
      if (history) {
        setProcessingHistory(JSON.parse(history))
      }
    } catch (error) {
      console.error("Error loading history:", error)
    }
  }

  const handleLogout = () => {
    localStorage.removeItem("user")
    router.push("/")
  }

  const handleProcessingComplete = (result: any) => {
    const updatedHistory = [result, ...processingHistory]
    setProcessingHistory(updatedHistory)
    localStorage.setItem("processingHistory", JSON.stringify(updatedHistory))
    setActiveTab("results")
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border/50 bg-card/50 backdrop-blur sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">DocMask AI</h1>
            <p className="text-sm text-muted-foreground">Welcome, {user.name}</p>
          </div>
          <Button
            variant="outline"
            onClick={handleLogout}
            className="border-border hover:bg-secondary/50 bg-transparent"
          >
            Logout
          </Button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full max-w-md grid-cols-2 bg-card/50 border border-border/50">
            <TabsTrigger value="upload">Upload Document</TabsTrigger>
            <TabsTrigger value="results">Results ({processingHistory.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="upload" className="space-y-6 mt-6">
            <Card className="border-border/50 bg-card/50 backdrop-blur">
              <CardHeader>
                <CardTitle>Upload Document</CardTitle>
                <CardDescription>Upload an Indian identity document for masking or extraction</CardDescription>
              </CardHeader>
              <CardContent>
                <DocumentUpload onProcessingComplete={handleProcessingComplete} />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="results" className="space-y-6 mt-6">
            {processingHistory.length === 0 ? (
              <Card className="border-border/50 bg-card/50 backdrop-blur">
                <CardContent className="pt-6">
                  <p className="text-center text-muted-foreground">
                    No processing history yet. Upload a document to get started.
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {processingHistory.map((result, index) => (
                  <ProcessingResults key={index} result={result} />
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}

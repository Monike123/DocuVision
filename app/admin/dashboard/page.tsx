"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import AdminStats from "@/components/admin-stats"
import AdminDataTable from "@/components/admin-data-table"

interface User {
  id: string
  name: string
  email: string
  role: string
}

export default function AdminDashboardPage() {
  const router = useRouter()
  const [user, setUser] = useState<User | null>(null)
  const [allResults, setAllResults] = useState<any[]>([])
  const [allUsers, setAllUsers] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const userData = localStorage.getItem("user")
    if (!userData) {
      router.push("/admin/login")
      return
    }

    const parsedUser = JSON.parse(userData)
    if (parsedUser.role !== "admin") {
      router.push("/dashboard")
      return
    }

    setUser(parsedUser)
    loadData()
  }, [router])

  const loadData = async () => {
    try {
      // Fetch all processing results
      const resultsResponse = await fetch("/api/admin/results")
      if (resultsResponse.ok) {
        const results = await resultsResponse.json()
        setAllResults(results)
      }

      // Fetch all users
      const usersResponse = await fetch("/api/admin/users")
      if (usersResponse.ok) {
        const users = await usersResponse.json()
        setAllUsers(users)
      }
    } catch (error) {
      console.error("Error loading data:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleLogout = () => {
    localStorage.removeItem("user")
    router.push("/")
  }

  const handleDownloadAllData = () => {
    const csv = convertToCSV(allResults)
    const blob = new Blob([csv], { type: "text/csv" })
    const link = document.createElement("a")
    link.href = URL.createObjectURL(blob)
    link.download = `all-results-${Date.now()}.csv`
    link.click()
  }

  const convertToCSV = (data: any[]) => {
    if (data.length === 0) return "No data"

    const headers = ["ID", "File Name", "Document Type", "Operation", "Timestamp"]
    const rows = data.map((item) => [item.id, item.fileName, item.documentType, item.operation, item.timestamp])

    return [headers, ...rows].map((row) => row.join(",")).join("\n")
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (!user) {
    return null
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border/50 bg-card/50 backdrop-blur sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">DocMask AI - Admin</h1>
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
        <AdminStats results={allResults} users={allUsers} />

        <Tabs defaultValue="results" className="w-full mt-8">
          <TabsList className="grid w-full max-w-md grid-cols-2 bg-card/50 border border-border/50">
            <TabsTrigger value="results">Processing Results</TabsTrigger>
            <TabsTrigger value="users">Users</TabsTrigger>
          </TabsList>

          <TabsContent value="results" className="space-y-6 mt-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-foreground">All Processing Results</h2>
                <p className="text-sm text-muted-foreground">Total: {allResults.length} documents processed</p>
              </div>
              <Button
                onClick={handleDownloadAllData}
                className="bg-primary hover:bg-primary/90 text-primary-foreground"
              >
                Download All Data (CSV)
              </Button>
            </div>

            {allResults.length === 0 ? (
              <Card className="border-border/50 bg-card/50 backdrop-blur">
                <CardContent className="pt-6">
                  <p className="text-center text-muted-foreground">No processing results yet.</p>
                </CardContent>
              </Card>
            ) : (
              <AdminDataTable data={allResults} type="results" />
            )}
          </TabsContent>

          <TabsContent value="users" className="space-y-6 mt-6">
            <div>
              <h2 className="text-xl font-bold text-foreground">Registered Users</h2>
              <p className="text-sm text-muted-foreground">Total: {allUsers.length} users</p>
            </div>

            {allUsers.length === 0 ? (
              <Card className="border-border/50 bg-card/50 backdrop-blur">
                <CardContent className="pt-6">
                  <p className="text-center text-muted-foreground">No users registered yet.</p>
                </CardContent>
              </Card>
            ) : (
              <AdminDataTable data={allUsers} type="users" />
            )}
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}

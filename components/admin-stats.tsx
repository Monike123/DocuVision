"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

interface AdminStatsProps {
  results: any[]
  users: any[]
}

export default function AdminStats({ results, users }: AdminStatsProps) {
  const maskCount = results.filter((r) => r.operation === "mask").length
  const extractCount = results.filter((r) => r.operation === "extract").length
  const aadhaarCount = results.filter((r) => r.documentType === "aadhaar").length
  const panCount = results.filter((r) => r.documentType === "pan").length
  const dlCount = results.filter((r) => r.documentType === "driving_license").length

  const stats = [
    { label: "Total Documents", value: results.length, color: "bg-primary/10 text-primary" },
    { label: "Masked", value: maskCount, color: "bg-accent/10 text-accent" },
    { label: "Extracted", value: extractCount, color: "bg-secondary/10 text-secondary" },
    { label: "Total Users", value: users.length, color: "bg-muted/10 text-muted-foreground" },
  ]

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map((stat, index) => (
        <Card key={index} className="border-border/50 bg-card/50 backdrop-blur">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">{stat.label}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className={`text-3xl font-bold ${stat.color}`}>{stat.value}</div>
          </CardContent>
        </Card>
      ))}

      <Card className="border-border/50 bg-card/50 backdrop-blur md:col-span-2 lg:col-span-4">
        <CardHeader>
          <CardTitle className="text-sm">Document Type Breakdown</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center">
              <p className="text-2xl font-bold text-primary">{aadhaarCount}</p>
              <p className="text-xs text-muted-foreground">Aadhaar Cards</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-accent">{panCount}</p>
              <p className="text-xs text-muted-foreground">PAN Cards</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-secondary">{dlCount}</p>
              <p className="text-xs text-muted-foreground">Driving Licenses</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

"use client"

import { Card, CardContent } from "@/components/ui/card"

interface AdminDataTableProps {
  data: any[]
  type: "results" | "users"
}

export default function AdminDataTable({ data, type }: AdminDataTableProps) {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString()
  }

  if (type === "results") {
    return (
      <Card className="border-border/50 bg-card/50 backdrop-blur overflow-hidden">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-border/50 bg-secondary/20">
                <tr>
                  <th className="px-4 py-3 text-left font-semibold text-foreground">File Name</th>
                  <th className="px-4 py-3 text-left font-semibold text-foreground">Document Type</th>
                  <th className="px-4 py-3 text-left font-semibold text-foreground">Operation</th>
                  <th className="px-4 py-3 text-left font-semibold text-foreground">Timestamp</th>
                </tr>
              </thead>
              <tbody>
                {data.map((result, index) => (
                  <tr key={index} className="border-b border-border/30 hover:bg-secondary/10 transition-colors">
                    <td className="px-4 py-3 text-foreground">{result.fileName}</td>
                    <td className="px-4 py-3 text-muted-foreground capitalize">
                      {result.documentType.replace("_", " ")}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2 py-1 rounded text-xs font-medium ${
                          result.operation === "mask" ? "bg-primary/20 text-primary" : "bg-accent/20 text-accent"
                        }`}
                      >
                        {result.operation}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground text-xs">{formatDate(result.timestamp)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="border-border/50 bg-card/50 backdrop-blur overflow-hidden">
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-border/50 bg-secondary/20">
              <tr>
                <th className="px-4 py-3 text-left font-semibold text-foreground">Name</th>
                <th className="px-4 py-3 text-left font-semibold text-foreground">Email</th>
                <th className="px-4 py-3 text-left font-semibold text-foreground">Role</th>
                <th className="px-4 py-3 text-left font-semibold text-foreground">Joined</th>
              </tr>
            </thead>
            <tbody>
              {data.map((user, index) => (
                <tr key={index} className="border-b border-border/30 hover:bg-secondary/10 transition-colors">
                  <td className="px-4 py-3 text-foreground">{user.name}</td>
                  <td className="px-4 py-3 text-muted-foreground">{user.email}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`px-2 py-1 rounded text-xs font-medium ${
                        user.role === "admin" ? "bg-destructive/20 text-destructive" : "bg-primary/20 text-primary"
                      }`}
                    >
                      {user.role}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground text-xs">{formatDate(user.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  )
}

"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

interface ProcessingResultsProps {
  result: any
}

export default function ProcessingResults({ result }: ProcessingResultsProps) {
  const [expanded, setExpanded] = useState(false)

  const handleDownloadImage = () => {
    if (result.processedImage) {
      const link = document.createElement("a")
      link.href = result.processedImage
      link.download = `${result.operation}-${result.id}.png`
      link.click()
    }
  }

  const handleDownloadCSV = () => {
    if (result.extractedData) {
      const csv = convertToCSV(result.extractedData)
      const blob = new Blob([csv], { type: "text/csv" })
      const link = document.createElement("a")
      link.href = URL.createObjectURL(blob)
      link.download = `extracted-data-${result.id}.csv`
      link.click()
    }
  }

  const convertToCSV = (data: any) => {
    const headers = Object.keys(data)
    const values = Object.values(data)
    return `${headers.join(",")}\n${values.join(",")}`
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString()
  }

  return (
    <Card className="border-border/50 bg-card/50 backdrop-blur">
      <CardHeader
        className="cursor-pointer hover:bg-secondary/20 transition-colors"
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-lg">{result.fileName}</CardTitle>
            <CardDescription>
              {result.operation === "mask" ? "Masked" : "Extracted"} from {result.documentType.replace("_", " ")} •{" "}
              {formatDate(result.timestamp)}
            </CardDescription>
          </div>
          <div className="text-2xl">{expanded ? "−" : "+"}</div>
        </div>
      </CardHeader>

      {expanded && (
        <CardContent className="space-y-6">
          <Tabs defaultValue={result.operation === "mask" ? "image" : "data"} className="w-full">
            <TabsList className="grid w-full max-w-md grid-cols-2 bg-secondary/20 border border-border/50">
              {result.processedImage && <TabsTrigger value="image">Image</TabsTrigger>}
              {result.extractedData && <TabsTrigger value="data">Extracted Data</TabsTrigger>}
            </TabsList>

            {result.processedImage && (
              <TabsContent value="image" className="space-y-4 mt-4">
                <div className="bg-secondary/20 rounded-lg p-4 flex items-center justify-center min-h-64">
                  <img
                    src={result.processedImage || "/placeholder.svg"}
                    alt="Processed"
                    className="max-h-96 rounded-lg"
                  />
                </div>
                <Button
                  onClick={handleDownloadImage}
                  className="w-full bg-primary hover:bg-primary/90 text-primary-foreground"
                >
                  Download {result.operation === "mask" ? "Masked" : "Processed"} Image
                </Button>
              </TabsContent>
            )}

            {result.extractedData && (
              <TabsContent value="data" className="space-y-4 mt-4">
                <div className="bg-secondary/20 rounded-lg p-4 space-y-3 max-h-96 overflow-y-auto">
                  {Object.entries(result.extractedData).map(([key, value]) => (
                    <div key={key} className="flex justify-between items-start border-b border-border/30 pb-2">
                      <span className="text-sm font-medium text-muted-foreground capitalize">
                        {key.replace(/_/g, " ")}:
                      </span>
                      <span className="text-sm text-foreground font-semibold">{String(value)}</span>
                    </div>
                  ))}
                </div>
                <Button
                  onClick={handleDownloadCSV}
                  className="w-full bg-primary hover:bg-primary/90 text-primary-foreground"
                >
                  Download as CSV
                </Button>
              </TabsContent>
            )}
          </Tabs>
        </CardContent>
      )}
    </Card>
  )
}

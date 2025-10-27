"use client"

interface DownloadManagerProps {
  resultId: number
  fileName: string
  operation: "mask" | "extract"
  extractedData?: any
  processedImage?: string
}

export default function DownloadManager({
  resultId,
  fileName,
  operation,
  extractedData,
  processedImage,
}: DownloadManagerProps) {
  const handleDownloadImage = async () => {
    try {
      const response = await fetch(`/api/download/image?id=${resultId}&operation=${operation}`)
      if (!response.ok) throw new Error("Download failed")

      const blob = await response.blob()
      const url = URL.createObjectURL(blob)
      const link = document.createElement("a")
      link.href = url
      link.download = `${operation}-${resultId}.png`
      link.click()
      URL.revokeObjectURL(url)
    } catch (error) {
      console.error("Download error:", error)
    }
  }

  const handleDownloadCSV = async () => {
    try {
      const response = await fetch("/api/download/csv", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          data: extractedData,
          fileName: `extracted-data-${resultId}`,
        }),
      })

      if (!response.ok) throw new Error("Download failed")

      const blob = await response.blob()
      const url = URL.createObjectURL(blob)
      const link = document.createElement("a")
      link.href = url
      link.download = `extracted-data-${resultId}.csv`
      link.click()
      URL.revokeObjectURL(url)
    } catch (error) {
      console.error("Download error:", error)
    }
  }

  const handleDownloadAllResults = async () => {
    try {
      const response = await fetch("/api/download/all-results")
      if (!response.ok) throw new Error("Download failed")

      const blob = await response.blob()
      const url = URL.createObjectURL(blob)
      const link = document.createElement("a")
      link.href = url
      link.download = `all-results-${Date.now()}.csv`
      link.click()
      URL.revokeObjectURL(url)
    } catch (error) {
      console.error("Download error:", error)
    }
  }

  return {
    handleDownloadImage,
    handleDownloadCSV,
    handleDownloadAllResults,
  }
}

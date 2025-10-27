"use client"

import type React from "react"

import { useState, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

interface DocumentUploadProps {
  onProcessingComplete: (result: any) => void
}

export default function DocumentUpload({ onProcessingComplete }: DocumentUploadProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string>("")
  const [documentType, setDocumentType] = useState<"aadhaar" | "pan" | "driving_license">("aadhaar")
  const [operation, setOperation] = useState<"mask" | "extract">("mask")
  const [isProcessing, setIsProcessing] = useState(false)
  const [error, setError] = useState("")
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith("image/")) {
      setError("Please select an image file")
      return
    }

    if (file.size > 10 * 1024 * 1024) {
      setError("File size must be less than 10MB")
      return
    }

    setSelectedFile(file)
    setError("")

    const reader = new FileReader()
    reader.onload = (e) => {
      setPreview(e.target?.result as string)
    }
    reader.readAsDataURL(file)
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()

    const file = e.dataTransfer.files?.[0]
    if (file) {
      const input = fileInputRef.current
      if (input) {
        const dataTransfer = new DataTransfer()
        dataTransfer.items.add(file)
        input.files = dataTransfer.files
        handleFileSelect({ target: input } as any)
      }
    }
  }

  const handleProcess = async () => {
    if (!selectedFile) {
      setError("Please select a file")
      return
    }

    setIsProcessing(true)
    setError("")

    try {
      const formData = new FormData()
      formData.append("file", selectedFile)
      formData.append("documentType", documentType)
      formData.append("operation", operation)

      const response = await fetch("/api/process", {
        method: "POST",
        body: formData,
      })

      const data = await response.json()

      if (!response.ok) {
        setError(data.message || "Processing failed")
        return
      }

      const result = {
        id: Date.now(),
        fileName: selectedFile.name,
        documentType,
        operation,
        timestamp: new Date().toISOString(),
        ...data,
      }

      onProcessingComplete(result)
      setSelectedFile(null)
      setPreview("")
      if (fileInputRef.current) {
        fileInputRef.current.value = ""
      }
    } catch (err) {
      setError("An error occurred during processing")
      console.error(err)
    } finally {
      setIsProcessing(false)
    }
  }

  return (
    <div className="space-y-6">
      <Tabs value={operation} onValueChange={(v) => setOperation(v as "mask" | "extract")} className="w-full">
        <TabsList className="grid w-full max-w-md grid-cols-2 bg-secondary/20 border border-border/50">
          <TabsTrigger value="mask">Mask Document</TabsTrigger>
          <TabsTrigger value="extract">Extract Data</TabsTrigger>
        </TabsList>

        <TabsContent value="mask" className="space-y-4 mt-4">
          <p className="text-sm text-muted-foreground">
            Mask sensitive information in your document. The system will detect and blur sensitive data.
          </p>
        </TabsContent>

        <TabsContent value="extract" className="space-y-4 mt-4">
          <p className="text-sm text-muted-foreground">
            Extract structured data from your document. The system will identify and extract key information.
          </p>
        </TabsContent>
      </Tabs>

      <div className="space-y-3">
        <Label>Document Type</Label>
        <div className="grid grid-cols-3 gap-3">
          {[
            { value: "aadhaar", label: "Aadhaar Card" },
            { value: "pan", label: "PAN Card" },
            { value: "driving_license", label: "Driving License" },
          ].map((type) => (
            <button
              key={type.value}
              onClick={() => setDocumentType(type.value as any)}
              className={`p-3 rounded-lg border-2 transition-all ${
                documentType === type.value
                  ? "border-primary bg-primary/10"
                  : "border-border/50 bg-card/50 hover:border-border"
              }`}
            >
              <p className="text-sm font-medium">{type.label}</p>
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        <Label>Upload Image</Label>
        <div
          onDragOver={handleDragOver}
          onDrop={handleDrop}
          className="border-2 border-dashed border-border/50 rounded-lg p-8 text-center hover:border-primary/50 transition-colors cursor-pointer"
          onClick={() => fileInputRef.current?.click()}
        >
          <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileSelect} className="hidden" />

          {preview ? (
            <div className="space-y-3">
              <img src={preview || "/placeholder.svg"} alt="Preview" className="max-h-64 mx-auto rounded-lg" />
              <p className="text-sm text-muted-foreground">{selectedFile?.name}</p>
            </div>
          ) : (
            <div className="space-y-2">
              <p className="text-foreground font-medium">Drag and drop your document here</p>
              <p className="text-sm text-muted-foreground">or click to browse</p>
              <p className="text-xs text-muted-foreground">Supported formats: JPG, PNG, PDF (max 10MB)</p>
            </div>
          )}
        </div>
      </div>

      {error && (
        <div className="p-3 bg-destructive/10 border border-destructive/30 rounded-lg text-destructive text-sm">
          {error}
        </div>
      )}

      <Button
        onClick={handleProcess}
        disabled={!selectedFile || isProcessing}
        className="w-full bg-primary hover:bg-primary/90 text-primary-foreground"
      >
        {isProcessing ? "Processing..." : `${operation === "mask" ? "Mask" : "Extract"} Document`}
      </Button>
    </div>
  )
}

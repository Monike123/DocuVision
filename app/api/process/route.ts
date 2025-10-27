import { type NextRequest, NextResponse } from "next/server"
import fs from "fs"
import path from "path"
import { callHFSpaceAPI } from "@/lib/hf-api"

const RESULTS_DIR = path.join(process.cwd(), "data", "results")

function ensureResultsDir() {
  if (!fs.existsSync(RESULTS_DIR)) {
    fs.mkdirSync(RESULTS_DIR, { recursive: true })
  }
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get("file") as File
    const documentType = formData.get("documentType") as string
    const operation = formData.get("operation") as string

    if (!file || !documentType || !operation) {
      return NextResponse.json({ message: "Missing required fields" }, { status: 400 })
    }

    ensureResultsDir()

    // Convert file to buffer
    const buffer = await file.arrayBuffer()
    const imageBuffer = Buffer.from(buffer)

    const apiResult = await callHFSpaceAPI(
      documentType as "aadhaar" | "pan" | "driving_license",
      imageBuffer,
      operation as "mask" | "extract",
    )

    if (!apiResult.success) {
      return NextResponse.json({ message: apiResult.error || "Processing failed" }, { status: 500 })
    }

    const resultId = Date.now()
    const resultData: any = {
      id: resultId,
      fileName: file.name,
      documentType,
      operation,
      timestamp: new Date().toISOString(),
      predictions: apiResult.predictions || [],
      extracted_data: apiResult.extracted_data || {},
    }

    // Save result to file
    const resultsFile = path.join(RESULTS_DIR, "results.json")
    let allResults: any[] = []

    if (fs.existsSync(resultsFile)) {
      allResults = JSON.parse(fs.readFileSync(resultsFile, "utf-8"))
    }

    allResults.push(resultData)
    fs.writeFileSync(resultsFile, JSON.stringify(allResults, null, 2))

    return NextResponse.json(resultData)
  } catch (error) {
    console.error("[v0] Processing error:", error)
    return NextResponse.json({ message: "Processing failed" }, { status: 500 })
  }
}

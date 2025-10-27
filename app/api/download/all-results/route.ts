import { type NextRequest, NextResponse } from "next/server"
import fs from "fs"
import path from "path"

export async function GET(request: NextRequest) {
  try {
    const RESULTS_FILE = path.join(process.cwd(), "data", "results", "results.json")

    if (!fs.existsSync(RESULTS_FILE)) {
      return new NextResponse("", {
        headers: {
          "Content-Type": "text/csv",
          "Content-Disposition": `attachment; filename="all-results.csv"`,
        },
      })
    }

    const results = JSON.parse(fs.readFileSync(RESULTS_FILE, "utf-8"))
    const csv = convertResultsToCSV(results)

    return new NextResponse(csv, {
      headers: {
        "Content-Type": "text/csv",
        "Content-Disposition": `attachment; filename="all-results-${Date.now()}.csv"`,
      },
    })
  } catch (error) {
    return NextResponse.json({ message: "Download failed" }, { status: 500 })
  }
}

function convertResultsToCSV(results: any[]): string {
  if (results.length === 0) return "No data"

  const headers = ["ID", "File Name", "Document Type", "Operation", "Timestamp"]
  const rows = results.map((item) => [item.id, `"${item.fileName}"`, item.documentType, item.operation, item.timestamp])

  return [headers.join(","), ...rows.map((row) => row.join(","))].join("\n")
}

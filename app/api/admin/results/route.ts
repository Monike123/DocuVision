import { type NextRequest, NextResponse } from "next/server"
import fs from "fs"
import path from "path"

const RESULTS_FILE = path.join(process.cwd(), "data", "results", "results.json")

export async function GET(request: NextRequest) {
  try {
    if (!fs.existsSync(RESULTS_FILE)) {
      return NextResponse.json([])
    }

    const results = JSON.parse(fs.readFileSync(RESULTS_FILE, "utf-8"))
    return NextResponse.json(results)
  } catch (error) {
    return NextResponse.json([], { status: 500 })
  }
}

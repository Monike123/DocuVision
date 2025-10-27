import { type NextRequest, NextResponse } from "next/server"
import fs from "fs"
import path from "path"

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const resultId = searchParams.get("id")
    const operation = searchParams.get("operation")

    if (!resultId || !operation) {
      return NextResponse.json({ message: "Missing parameters" }, { status: 400 })
    }

    const RESULTS_DIR = path.join(process.cwd(), "data", "results")
    const imagePath = path.join(RESULTS_DIR, `${operation}-${resultId}.png`)

    if (!fs.existsSync(imagePath)) {
      return NextResponse.json({ message: "Image not found" }, { status: 404 })
    }

    const imageBuffer = fs.readFileSync(imagePath)

    return new NextResponse(imageBuffer, {
      headers: {
        "Content-Type": "image/png",
        "Content-Disposition": `attachment; filename="${operation}-${resultId}.png"`,
      },
    })
  } catch (error) {
    return NextResponse.json({ message: "Download failed" }, { status: 500 })
  }
}

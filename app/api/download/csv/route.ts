import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const { data, fileName } = await request.json()

    if (!data || !fileName) {
      return NextResponse.json({ message: "Missing parameters" }, { status: 400 })
    }

    // Convert data to CSV format
    const csv = convertToCSV(data)

    return new NextResponse(csv, {
      headers: {
        "Content-Type": "text/csv",
        "Content-Disposition": `attachment; filename="${fileName}.csv"`,
      },
    })
  } catch (error) {
    return NextResponse.json({ message: "Download failed" }, { status: 500 })
  }
}

function convertToCSV(data: any): string {
  if (Array.isArray(data)) {
    if (data.length === 0) return ""

    const headers = Object.keys(data[0])
    const rows = data.map((item) => headers.map((header) => `"${item[header] || ""}"`).join(","))

    return [headers.join(","), ...rows].join("\n")
  } else {
    const headers = Object.keys(data)
    const values = headers.map((header) => `"${data[header] || ""}"`)
    return `${headers.join(",")}\n${values.join(",")}`
  }
}

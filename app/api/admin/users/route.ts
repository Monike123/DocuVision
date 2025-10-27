import { type NextRequest, NextResponse } from "next/server"
import fs from "fs"
import path from "path"

const USERS_FILE = path.join(process.cwd(), "data", "users.json")

export async function GET(request: NextRequest) {
  try {
    if (!fs.existsSync(USERS_FILE)) {
      return NextResponse.json([])
    }

    const users = JSON.parse(fs.readFileSync(USERS_FILE, "utf-8"))
    // Remove passwords from response
    const safeUsers = users.map((user: any) => {
      const { password, ...safeUser } = user
      return safeUser
    })
    return NextResponse.json(safeUsers)
  } catch (error) {
    return NextResponse.json([], { status: 500 })
  }
}

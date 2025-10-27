import { type NextRequest, NextResponse } from "next/server"
import fs from "fs"
import path from "path"

const USERS_FILE = path.join(process.cwd(), "data", "users.json")

function ensureDataDir() {
  const dataDir = path.join(process.cwd(), "data")
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true })
  }
}

function getUsers() {
  ensureDataDir()
  if (!fs.existsSync(USERS_FILE)) {
    // Create default admin user
    const defaultUsers = [
      {
        id: "admin-001",
        name: "Admin User",
        email: "admin@docmask.ai",
        password: "admin123", // In production, use hashed passwords
        role: "admin",
        createdAt: new Date().toISOString(),
      },
    ]
    fs.writeFileSync(USERS_FILE, JSON.stringify(defaultUsers, null, 2))
    return defaultUsers
  }
  return JSON.parse(fs.readFileSync(USERS_FILE, "utf-8"))
}

export async function POST(request: NextRequest) {
  try {
    const { email, password, role } = await request.json()

    if (!email || !password) {
      return NextResponse.json({ message: "Email and password are required" }, { status: 400 })
    }

    const users = getUsers()
    const user = users.find((u: any) => u.email === email && u.password === password && u.role === role)

    if (!user) {
      return NextResponse.json({ message: "Invalid credentials" }, { status: 401 })
    }

    const { password: _, ...userWithoutPassword } = user
    return NextResponse.json({
      user: userWithoutPassword,
      message: "Login successful",
    })
  } catch (error) {
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}

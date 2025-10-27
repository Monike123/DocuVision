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
    return []
  }
  return JSON.parse(fs.readFileSync(USERS_FILE, "utf-8"))
}

function saveUsers(users: any[]) {
  ensureDataDir()
  fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2))
}

export async function POST(request: NextRequest) {
  try {
    const { name, email, password, role } = await request.json()

    if (!name || !email || !password) {
      return NextResponse.json({ message: "Name, email, and password are required" }, { status: 400 })
    }

    const users = getUsers()
    const existingUser = users.find((u: any) => u.email === email)

    if (existingUser) {
      return NextResponse.json({ message: "Email already registered" }, { status: 400 })
    }

    const newUser = {
      id: `user-${Date.now()}`,
      name,
      email,
      password, // In production, hash this!
      role: role || "user",
      createdAt: new Date().toISOString(),
    }

    users.push(newUser)
    saveUsers(users)

    const { password: _, ...userWithoutPassword } = newUser
    return NextResponse.json({
      user: userWithoutPassword,
      message: "Account created successfully",
    })
  } catch (error) {
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}

const HF_SPACE_URL = process.env.HF_SPACE_URL || "https://huggingface.co/spaces/Monike123/Document_API_End_points"

const API_KEYS = {
  aadhaar: process.env.HF_AADHAAR_API_KEY || "",
  pan: process.env.HF_PAN_API_KEY || "",
  driving_license: process.env.HF_DRIVING_LICENSE_API_KEY || "",
}

export async function callHFSpaceAPI(
  documentType: "aadhaar" | "pan" | "driving_license",
  imageBuffer: Buffer,
  operation: "mask" | "extract",
): Promise<{
  success: boolean
  predictions?: any[]
  extracted_data?: Record<string, any>
  error?: string
}> {
  try {
    const apiKey = API_KEYS[documentType]
    if (!apiKey) {
      throw new Error(`API key not configured for ${documentType}`)
    }

    const formData = new FormData()
    const blob = new Blob([imageBuffer], { type: "image/jpeg" })
    formData.append("image", blob, "document.jpg")
    formData.append("operation", operation)

    const response = await fetch(`${HF_SPACE_URL}/predict/${documentType}`, {
      method: "POST",
      headers: {
        "x-api-key": apiKey,
      },
      body: formData,
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      throw new Error(errorData.error || `HF Space API error: ${response.status}`)
    }

    const data = await response.json()
    return {
      success: true,
      predictions: data.predictions || [],
      extracted_data: data.extracted_data || {},
    }
  } catch (error) {
    console.error("[v0] HF Space API error:", error)
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
    }
  }
}

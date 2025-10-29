import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const audioFile = formData.get("file") as File

    if (!audioFile) {
      return NextResponse.json({ error: "No audio file provided" }, { status: 400 })
    }

    console.log("[v0] Transcribing audio file:", audioFile.name, "Size:", audioFile.size)

    const whisperFormData = new FormData()
    whisperFormData.append("file", audioFile)

    const whisperServiceUrl = process.env.WHISPER_SERVICE_URL || "http://localhost:5000"
    
    console.log("[v0] Sending request to local Whisper service...")

    const response = await fetch(`${whisperServiceUrl}/transcribe`, {
      method: "POST",
      body: whisperFormData,
    })

    console.log("[v0] Whisper service response status:", response.status)

    if (!response.ok) {
      let errorMessage = "Unknown error"
      try {
        const errorData = await response.json()
        errorMessage = errorData.error || errorMessage
        console.error("[v0] Whisper service error:", errorData)
      } catch (parseError) {
        const text = await response.text()
        errorMessage = text || errorMessage
        console.error("[v0] Whisper service error (raw):", text)
      }
      return NextResponse.json(
        { error: `Transcription failed: ${errorMessage}` },
        { status: response.status },
      )
    }

    const data = await response.json()
    console.log("[v0] Transcription successful:", data.text)

    if (!data.text || data.text.trim() === "") {
      return NextResponse.json(
        { error: "No speech detected in the audio" },
        { status: 400 },
      )
    }

    return NextResponse.json({ text: data.text })
  } catch (error) {
    console.error("[v0] Transcription error:", error)
    return NextResponse.json(
      { error: `Server error: ${error instanceof Error ? error.message : "Unknown error"}` },
      { status: 500 },
    )
  }
}

import { NextResponse } from "next/server"

export async function GET() {
  const apiKey = process.env.OPENAI_API_KEY

  if (!apiKey) {
    return NextResponse.json(
      {
        status: "ERROR",
        message: "OPENAI_API_KEY environment variable is not set",
        hint: "Make sure you have OPENAI_API_KEY in your .env.local file (without NEXT_PUBLIC_ prefix)",
      },
      { status: 500 },
    )
  }

  // Test if the API key is valid
  try {
    const response = await fetch("https://api.openai.com/v1/models", {
      headers: {
        Authorization: `Bearer ${apiKey}`,
      },
    })

    if (response.ok) {
      return NextResponse.json({
        status: "SUCCESS",
        message: "API key is valid and working!",
        keyPrefix: apiKey.substring(0, 10) + "...",
      })
    } else {
      const error = await response.json()
      return NextResponse.json(
        {
          status: "ERROR",
          message: "API key is invalid or expired",
          details: error,
        },
        { status: 401 },
      )
    }
  } catch (error) {
    return NextResponse.json(
      {
        status: "ERROR",
        message: "Failed to test API key",
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    )
  }
}
